#!/usr/bin/env node

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SCHEMA_DIR = join(SCRIPT_DIR, 'schemas');
const ASSET_DIR = resolve(SCRIPT_DIR, '..', 'assets');

const USAGE = [
  'SpecDev internal state helper',
  '',
  'Usage:',
  '  state-helper.mjs init [project-root]',
  '  state-helper.mjs allocate <project-root> <requirement|task|design|api|change|knowledge>',
  '  state-helper.mjs fingerprint <path> [path...]',
  '  state-helper.mjs validate <project|requirement|task|resource|context|design-contract|visual-baselines|visual-evidence|hooks> <json-file>',
  '  state-helper.mjs set-context <project-root> <requirement-id|-> <task-id|->',
  '',
  'This helper is an internal implementation detail. Users interact with the specdev skill in natural language.',
].join('\n');

function fail(message) {
  throw new Error(message);
}

function now() {
  return new Date().toISOString();
}

function readJson(path) {
  let content;
  try {
    content = readFileSync(path, 'utf8');
  } catch (error) {
    fail('cannot read ' + path + ': ' + error.message);
  }

  try {
    return JSON.parse(content);
  } catch (error) {
    fail('invalid JSON in ' + path + ': ' + error.message);
  }
}

function atomicWriteJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  const temporaryPath = path + '.tmp-' + randomUUID();
  writeFileSync(temporaryPath, JSON.stringify(value, null, 2) + '\n', {
    encoding: 'utf8',
    mode: 0o600,
  });
  renameSync(temporaryPath, path);
}

function typeMatches(value, type) {
  if (type === 'null') return value === null;
  if (type === 'array') return Array.isArray(value);
  if (type === 'object')
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  if (type === 'integer') return Number.isInteger(value);
  return typeof value === type;
}

function resolveLocalReference(rootSchema, reference) {
  if (!reference.startsWith('#/')) fail('unsupported schema reference: ' + reference);
  return reference
    .slice(2)
    .split('/')
    .map((part) => part.replaceAll('~1', '/').replaceAll('~0', '~'))
    .reduce((current, part) => {
      if (!current || !Object.prototype.hasOwnProperty.call(current, part)) {
        fail('unresolved schema reference: ' + reference);
      }
      return current[part];
    }, rootSchema);
}

function validateNode(value, schema, path, errors, rootSchema) {
  if (schema.$ref) {
    validateNode(value, resolveLocalReference(rootSchema, schema.$ref), path, errors, rootSchema);
    return;
  }

  if (schema.const !== undefined && value !== schema.const) {
    errors.push(path + ' must equal ' + JSON.stringify(schema.const));
    return;
  }

  if (schema.enum && !schema.enum.some((item) => Object.is(item, value))) {
    errors.push(
      path + ' must be one of ' + schema.enum.map((item) => JSON.stringify(item)).join(', '),
    );
    return;
  }

  if (schema.type) {
    const acceptedTypes = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!acceptedTypes.some((type) => typeMatches(value, type))) {
      errors.push(path + ' must have type ' + acceptedTypes.join(' or '));
      return;
    }
  }

  if (typeof value === 'string' && schema.pattern && !new RegExp(schema.pattern).test(value)) {
    errors.push(path + ' does not match ' + schema.pattern);
  }

  if (typeof value === 'number' && schema.minimum !== undefined && value < schema.minimum) {
    errors.push(path + ' must be >= ' + schema.minimum);
  }

  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      errors.push(path + ' must contain at least ' + schema.minItems + ' item(s)');
    }
    if (schema.items) {
      value.forEach((item, index) =>
        validateNode(item, schema.items, path + '[' + index + ']', errors, rootSchema),
      );
    }
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const properties = schema.properties || {};
    if (schema.minProperties !== undefined && Object.keys(value).length < schema.minProperties) {
      errors.push(path + ' must contain at least ' + schema.minProperties + ' field(s)');
    }
    for (const field of schema.required || []) {
      if (!Object.prototype.hasOwnProperty.call(value, field)) {
        errors.push(path + '.' + field + ' is required');
      }
    }
    if (schema.additionalProperties === false) {
      for (const field of Object.keys(value)) {
        if (!Object.prototype.hasOwnProperty.call(properties, field)) {
          errors.push(path + '.' + field + ' is not allowed');
        }
      }
    }
    for (const [field, childSchema] of Object.entries(properties)) {
      if (Object.prototype.hasOwnProperty.call(value, field)) {
        validateNode(value[field], childSchema, path + '.' + field, errors, rootSchema);
      }
    }
  }
}

function validateValue(value, schemaName) {
  const schemaPath = join(SCHEMA_DIR, schemaName + '.schema.json');
  if (!existsSync(schemaPath)) fail('unknown schema: ' + schemaName);
  const schema = readJson(schemaPath);
  const errors = [];
  validateNode(value, schema, '$', errors, schema);
  if (errors.length > 0) {
    fail('schema validation failed:\n- ' + errors.join('\n- '));
  }
}

function workspacePath(projectRoot) {
  return join(resolve(projectRoot), '.specdev');
}

function validateWorkspace(projectRoot) {
  const workspace = workspacePath(projectRoot);
  if (!existsSync(workspace)) fail('workspace is not initialized: ' + workspace);
  const workspaceStat = lstatSync(workspace);
  if (!workspaceStat.isDirectory() || workspaceStat.isSymbolicLink()) {
    fail('workspace needs repair; .specdev must be a real project-local directory');
  }
  const requiredFiles = ['.gitignore', 'manifest.json', 'PROJECT.md'];

  for (const relativePath of requiredFiles) {
    const fullPath = join(workspace, relativePath);
    if (!existsSync(fullPath)) fail('workspace needs repair; missing ' + relativePath);
    const stat = lstatSync(fullPath);
    if (!stat.isFile() || stat.isSymbolicLink()) {
      fail('workspace needs repair; expected a regular file at ' + relativePath);
    }
  }
  const manifest = readJson(join(workspace, 'manifest.json'));
  validateValue(manifest, 'project');
  const contextPath = join(workspace, '.local', 'context.json');
  if (existsSync(contextPath)) validateValue(readJson(contextPath), 'context');
  return { workspace, manifest };
}

function initialize(projectRootArgument) {
  const projectRoot = resolve(projectRootArgument || process.cwd());
  if (!existsSync(projectRoot) || !lstatSync(projectRoot).isDirectory()) {
    fail('project root is not a directory: ' + projectRoot);
  }

  const workspace = workspacePath(projectRoot);
  if (existsSync(workspace)) {
    const existing = validateWorkspace(projectRoot);
    process.stdout.write(
      JSON.stringify(
        {
          result: 'already_initialized',
          project_root: projectRoot,
          workspace: existing.workspace,
          project_id: existing.manifest.project_id,
        },
        null,
        2,
      ) + '\n',
    );
    return;
  }

  const timestamp = now();
  const staging = join(projectRoot, '.specdev.init-' + randomUUID());

  try {
    mkdirSync(staging, { recursive: true });

    const manifest = {
      schema_version: 1,
      entity_type: 'project',
      entity_revision: 1,
      project_id: 'PROJECT-' + randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase(),
      state: 'initialized',
      blockers: [],
      next_action: 'capture_requirement_or_task',
      next_ids: {
        requirement: 1,
        task: 1,
        design: 1,
        api: 1,
        change: 1,
        knowledge: 1,
      },
      created_at: timestamp,
      initialized_at: timestamp,
      updated_at: timestamp,
    };
    validateValue(manifest, 'project');
    atomicWriteJson(join(staging, 'manifest.json'), manifest);

    const projectTemplate = readFileSync(join(ASSET_DIR, 'PROJECT.template.md'), 'utf8');
    writeFileSync(join(staging, 'PROJECT.md'), projectTemplate, { encoding: 'utf8', mode: 0o600 });
    const gitignoreTemplate = readFileSync(join(ASSET_DIR, 'specdev.gitignore'), 'utf8');
    writeFileSync(join(staging, '.gitignore'), gitignoreTemplate, {
      encoding: 'utf8',
      mode: 0o600,
    });
    renameSync(staging, workspace);
  } catch (error) {
    if (existsSync(staging)) rmSync(staging, { recursive: true, force: true });
    throw error;
  }

  const initialized = validateWorkspace(projectRoot);
  process.stdout.write(
    JSON.stringify(
      {
        result: 'initialized',
        project_root: projectRoot,
        workspace: initialized.workspace,
        project_id: initialized.manifest.project_id,
      },
      null,
      2,
    ) + '\n',
  );
}

const ID_PREFIXES = {
  requirement: 'REQ',
  task: 'TASK',
  design: 'DESIGN',
  api: 'API',
  change: 'CHANGE',
  knowledge: 'KNOWLEDGE',
};

function allocate(projectRoot, kind) {
  const prefix = ID_PREFIXES[kind];
  if (!prefix) fail('unsupported allocation kind: ' + String(kind));
  const { workspace } = validateWorkspace(projectRoot);
  const lockPath = join(workspace, '.manifest.lock');
  try {
    mkdirSync(lockPath);
  } catch {
    fail('ID allocation is already in progress; retry after the current writer finishes');
  }

  try {
    const manifestPath = join(workspace, 'manifest.json');
    const manifest = readJson(manifestPath);
    const nextId = manifest.next_ids?.[kind];
    if (!Number.isInteger(nextId) || nextId < 1) {
      fail('workspace manifest needs repair; invalid next ID for ' + kind);
    }
    manifest.next_ids[kind] = nextId + 1;
    manifest.entity_revision += 1;
    manifest.updated_at = now();
    validateValue(manifest, 'project');
    atomicWriteJson(manifestPath, manifest);
    process.stdout.write(prefix + '-' + String(nextId).padStart(3, '0') + '\n');
  } finally {
    rmSync(lockPath, { recursive: true, force: true });
  }
}

function updateFingerprint(hash, absolutePath, logicalPath) {
  const stat = lstatSync(absolutePath);
  if (stat.isSymbolicLink()) {
    hash.update('L\0' + logicalPath + '\0' + readlinkSync(absolutePath) + '\0');
    return;
  }
  if (stat.isDirectory()) {
    hash.update('D\0' + logicalPath + '\0');
    for (const entry of readdirSync(absolutePath).sort()) {
      updateFingerprint(hash, join(absolutePath, entry), logicalPath + '/' + entry);
    }
    return;
  }
  if (stat.isFile()) {
    hash.update('F\0' + logicalPath + '\0');
    hash.update(readFileSync(absolutePath));
    hash.update('\0');
    return;
  }
  fail('unsupported filesystem entry: ' + absolutePath);
}

function fingerprint(paths) {
  if (paths.length === 0) fail('fingerprint requires at least one path');
  const hash = createHash('sha256');
  paths.forEach((path, index) => {
    const absolutePath = resolve(path);
    if (!existsSync(absolutePath)) fail('cannot fingerprint missing path: ' + absolutePath);
    updateFingerprint(hash, absolutePath, String(index) + ':' + basename(absolutePath));
  });
  process.stdout.write('sha256:' + hash.digest('hex') + '\n');
}

function validateFile(schemaName, jsonPath) {
  const value = readJson(resolve(jsonPath));
  validateValue(value, schemaName);
  process.stdout.write('valid ' + schemaName + ' ' + resolve(jsonPath) + '\n');
}

function parseContextId(value, pattern, label) {
  if (value === '-') return null;
  if (!pattern.test(value)) fail('invalid ' + label + ': ' + value);
  return value;
}

function setContext(projectRoot, requirementArgument, taskArgument) {
  const { workspace } = validateWorkspace(projectRoot);
  const requirementId = parseContextId(requirementArgument, /^REQ-\d{3,}$/, 'requirement ID');
  const taskId = parseContextId(taskArgument, /^TASK-\d{3,}$/, 'task ID');
  const contextPath = join(workspace, '.local', 'context.json');
  const context = existsSync(contextPath)
    ? readJson(contextPath)
    : {
        schema_version: 1,
        active_requirement_id: null,
        active_task_id: null,
        updated_at: now(),
      };
  context.active_requirement_id = requirementId;
  context.active_task_id = taskId;
  context.updated_at = now();
  atomicWriteJson(contextPath, context);
  process.stdout.write(JSON.stringify(context, null, 2) + '\n');
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === 'help' || command === '--help' || command === '-h') {
    process.stdout.write(USAGE + '\n');
    return;
  }

  if (command === 'init') return initialize(args[0]);
  if (command === 'allocate') return allocate(args[0], args[1]);
  if (command === 'fingerprint') return fingerprint(args);
  if (command === 'validate') return validateFile(args[0], args[1]);
  if (command === 'set-context') return setContext(args[0], args[1], args[2]);
  fail('unknown command: ' + command + '\n\n' + USAGE);
}

try {
  main();
} catch (error) {
  process.stderr.write('specdev-state: ' + error.message + '\n');
  process.exitCode = 1;
}

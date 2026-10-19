#!/usr/bin/env node

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  renameSync,
  rmdirSync,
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
  '  state-helper.mjs resolve-task <project-root> <task-id>',
  '  state-helper.mjs migrate-task-layout <project-root> <slug-map-json> [--dry-run]',
  '  state-helper.mjs fingerprint <path> [path...]',
  '  state-helper.mjs validate <project|requirement|task|resource|context|design-contract|visual-baselines|visual-evidence|hooks> <json-file>',
  '  state-helper.mjs set-context <project-root> <requirement-id|-> <task-id|->',
  '',
  'This helper is an internal implementation detail. Users interact with the specdev skill in natural language.',
].join('\n');

const TASK_ID_PATTERN = /^TASK-\d{3,}$/;
const TASK_DIRECTORY_PATTERN = /^(TASK-\d{3,})-([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const LEGACY_TASK_DIRECTORY_PATTERN = /^(TASK-\d{3,})(?:-[a-z0-9]+(?:-[a-z0-9]+)*)?$/;
const REQUIREMENT_DIRECTORY_PATTERN = /^(REQ-\d{3,})-/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TEXT_REFERENCE_FILE_PATTERN = /\.(?:md|json|ya?ml|txt|sh|dart|toml|xml|csv)$/i;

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

function atomicWriteText(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  const temporaryPath = path + '.tmp-' + randomUUID();
  writeFileSync(temporaryPath, value, { encoding: 'utf8', mode: 0o600 });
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
  if (manifest.schema_version === 1) {
    fail('workspace uses legacy schema v1; run the explicit task-layout migration');
  }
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
      schema_version: 2,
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

function assertRealDirectory(path, label) {
  if (!existsSync(path)) fail(label + ' is missing: ' + path);
  const stat = lstatSync(path);
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    fail(label + ' must be a real directory: ' + path);
  }
}

function assertRegularFile(path, label) {
  if (!existsSync(path)) fail(label + ' is missing: ' + path);
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.isSymbolicLink()) {
    fail(label + ' must be a regular file: ' + path);
  }
}

function requirementDirectories(workspace) {
  const requirementsPath = join(workspace, 'requirements');
  if (!existsSync(requirementsPath)) return new Map();
  assertRealDirectory(requirementsPath, 'requirements directory');
  const result = new Map();

  for (const entry of readdirSync(requirementsPath)) {
    const match = REQUIREMENT_DIRECTORY_PATTERN.exec(entry);
    if (!match) continue;
    const fullPath = join(requirementsPath, entry);
    assertRealDirectory(fullPath, 'requirement directory');
    if (result.has(match[1])) fail('duplicate requirement directory for ' + match[1]);
    result.set(match[1], fullPath);
  }
  return result;
}

function currentTaskCandidates(workspace, taskId) {
  const candidates = [];
  const standalonePath = join(workspace, 'tasks');
  if (existsSync(standalonePath)) {
    assertRealDirectory(standalonePath, 'standalone task directory');
    for (const entry of readdirSync(standalonePath)) {
      const match = TASK_DIRECTORY_PATTERN.exec(entry);
      if (!match) {
        if (entry === taskId || entry.startsWith(taskId + '-')) {
          fail('task directory does not follow the schema-v2 naming contract: ' + entry);
        }
        continue;
      }
      if (match[1] !== taskId) continue;
      const path = join(standalonePath, entry);
      assertRealDirectory(path, 'task directory');
      candidates.push({ path, originKind: 'standalone', requirementId: null });
    }
  }

  for (const [requirementId, requirementPath] of requirementDirectories(workspace)) {
    const tasksPath = join(requirementPath, 'tasks');
    if (!existsSync(tasksPath)) continue;
    assertRealDirectory(tasksPath, 'requirement task directory');
    for (const entry of readdirSync(tasksPath)) {
      const match = TASK_DIRECTORY_PATTERN.exec(entry);
      if (!match) {
        if (entry === taskId || entry.startsWith(taskId + '-')) {
          fail('task directory does not follow the schema-v2 naming contract: ' + entry);
        }
        continue;
      }
      if (match[1] !== taskId) continue;
      const path = join(tasksPath, entry);
      assertRealDirectory(path, 'task directory');
      candidates.push({ path, originKind: 'requirement', requirementId });
    }
  }
  return candidates;
}

function validateResolvedTask(candidate, taskId) {
  const statusPath = join(candidate.path, 'status.json');
  assertRegularFile(statusPath, 'task status');
  const status = readJson(statusPath);
  validateValue(status, 'task');
  if (status.task_id !== taskId) {
    fail('task directory/status identity mismatch for ' + taskId);
  }
  if (status.origin?.kind !== candidate.originKind) {
    fail('task origin does not match its canonical store for ' + taskId);
  }
  if (
    candidate.originKind === 'requirement' &&
    status.origin.requirement_id !== candidate.requirementId
  ) {
    fail('task requirement origin does not match its parent directory for ' + taskId);
  }
  return status;
}

function resolveTaskRecord(workspace, taskId) {
  if (!TASK_ID_PATTERN.test(taskId)) fail('invalid task ID: ' + String(taskId));
  const candidates = currentTaskCandidates(workspace, taskId);
  if (candidates.length === 0) fail('task not found: ' + taskId);
  if (candidates.length > 1) fail('duplicate task ID across canonical stores: ' + taskId);
  const candidate = candidates[0];
  const status = validateResolvedTask(candidate, taskId);
  return {
    task_id: taskId,
    path: candidate.path,
    origin_kind: candidate.originKind,
    requirement_id: candidate.requirementId,
    title: status.title,
    workflow_state: status.workflow_state,
  };
}

function resolveTask(projectRoot, taskId) {
  const { workspace } = validateWorkspace(projectRoot);
  process.stdout.write(JSON.stringify(resolveTaskRecord(workspace, taskId), null, 2) + '\n');
}

function validateLegacyWorkspace(projectRoot) {
  const workspace = workspacePath(projectRoot);
  assertRealDirectory(workspace, 'legacy workspace');
  for (const relativePath of ['.gitignore', 'manifest.json', 'PROJECT.md']) {
    assertRegularFile(join(workspace, relativePath), 'legacy workspace file');
  }
  const manifest = readJson(join(workspace, 'manifest.json'));
  validateValue(manifest, 'project-v1');
  const contextPath = join(workspace, '.local', 'context.json');
  if (existsSync(contextPath)) validateValue(readJson(contextPath), 'context');
  return { workspace, manifest };
}

function readTaskSlugMap(path, taskIds) {
  const value = readJson(resolve(path));
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail('task slug map must be a JSON object');
  }
  const expected = new Set(taskIds);
  for (const taskId of Object.keys(value)) {
    if (!expected.has(taskId)) fail('task slug map contains unknown task: ' + taskId);
  }
  for (const taskId of taskIds) {
    const slug = value[taskId];
    if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) {
      fail('invalid task slug for ' + taskId + ': ' + String(slug));
    }
    const tokenCount = slug.split('-').length;
    if (slug.length > 64 || tokenCount < 2 || tokenCount > 8) {
      fail('task slug must contain 2-8 tokens and at most 64 characters: ' + taskId);
    }
  }
  return value;
}

function collectRegularFiles(root, result = []) {
  for (const entry of readdirSync(root)) {
    const path = join(root, entry);
    const stat = lstatSync(path);
    if (stat.isSymbolicLink()) fail('workspace migration refuses symlink: ' + path);
    if (stat.isDirectory()) collectRegularFiles(path, result);
    else if (stat.isFile()) result.push(path);
  }
  return result;
}

function escapeRegularExpression(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildReferenceRewrites(workspace, migrations) {
  const rewrites = [];
  for (const path of collectRegularFiles(workspace)) {
    if (!TEXT_REFERENCE_FILE_PATTERN.test(path)) continue;
    const buffer = readFileSync(path);
    if (buffer.includes(0)) continue;
    const original = buffer.toString('utf8');
    if (!Buffer.from(original, 'utf8').equals(buffer)) continue;
    let updated = original;
    let replacementCount = 0;
    for (const migration of migrations) {
      const pattern = new RegExp(
        '(?:\\.specdev/tasks/|(?<![A-Za-z0-9_./-])tasks/)' +
          escapeRegularExpression(migration.taskId) +
          '(?![0-9])',
        'g',
      );
      updated = updated.replace(pattern, () => {
        replacementCount += 1;
        return '.specdev/' + migration.destinationRelative;
      });
    }
    if (updated !== original) rewrites.push({ path, original, updated, replacementCount });
  }
  return rewrites;
}

function translateMovedPath(path, moves) {
  for (const move of moves) {
    if (path === move.source) return move.destination;
    if (path.startsWith(move.source + '/')) {
      return move.destination + path.slice(move.source.length);
    }
  }
  return path;
}

function buildTaskLayoutMigration(projectRoot, slugMapPath) {
  const { workspace, manifest } = validateLegacyWorkspace(projectRoot);
  const tasksPath = join(workspace, 'tasks');
  assertRealDirectory(tasksPath, 'legacy task directory');
  const requirements = requirementDirectories(workspace);

  for (const requirementPath of requirements.values()) {
    if (existsSync(join(requirementPath, 'tasks'))) {
      fail('workspace appears partially migrated; requirement task directory already exists');
    }
  }

  const taskEntries = [];
  for (const entry of readdirSync(tasksPath).sort()) {
    const match = LEGACY_TASK_DIRECTORY_PATTERN.exec(entry);
    if (!match) {
      if (entry.startsWith('TASK-')) fail('invalid legacy task directory name: ' + entry);
      continue;
    }
    const path = join(tasksPath, entry);
    assertRealDirectory(path, 'legacy task directory');
    const statusPath = join(path, 'status.json');
    assertRegularFile(statusPath, 'task status');
    const status = readJson(statusPath);
    validateValue(status, 'task');
    if (status.task_id !== match[1]) fail('legacy task directory/status identity mismatch: ' + entry);
    taskEntries.push({ taskId: match[1], source: path, sourceName: entry, status });
  }
  if (taskEntries.length === 0) fail('legacy workspace contains no formal tasks');
  if (new Set(taskEntries.map((entry) => entry.taskId)).size !== taskEntries.length) {
    fail('legacy workspace contains duplicate task IDs');
  }

  const slugMap = readTaskSlugMap(slugMapPath, taskEntries.map((entry) => entry.taskId));
  const migrations = taskEntries.map((entry) => {
    const directoryName = entry.taskId + '-' + slugMap[entry.taskId];
    let destination;
    let destinationRelative;
    if (entry.status.origin?.kind === 'standalone') {
      destination = join(tasksPath, directoryName);
      destinationRelative = 'tasks/' + directoryName;
    } else if (entry.status.origin?.kind === 'requirement') {
      const requirementId = entry.status.origin.requirement_id;
      const requirementPath = requirements.get(requirementId);
      if (!requirementPath) fail('missing parent requirement for ' + entry.taskId + ': ' + requirementId);
      destination = join(requirementPath, 'tasks', directoryName);
      destinationRelative =
        'requirements/' + basename(requirementPath) + '/tasks/' + directoryName;
    } else {
      fail('unsupported task origin for ' + entry.taskId);
    }
    if (destination !== entry.source && existsSync(destination)) {
      fail('task migration destination already exists: ' + destination);
    }
    return { ...entry, destination, destinationRelative };
  });

  if (new Set(migrations.map((item) => item.destination)).size !== migrations.length) {
    fail('task migration contains duplicate destinations');
  }
  const rewrites = buildReferenceRewrites(workspace, migrations);
  return { workspace, manifest, migrations, rewrites };
}

function migrationSummary(plan, result) {
  const requirementCounts = {};
  let standaloneCount = 0;
  for (const migration of plan.migrations) {
    if (migration.status.origin.kind === 'standalone') standaloneCount += 1;
    else {
      const requirementId = migration.status.origin.requirement_id;
      requirementCounts[requirementId] = (requirementCounts[requirementId] || 0) + 1;
    }
  }
  return {
    result,
    from_schema_version: 1,
    to_schema_version: 2,
    task_count: plan.migrations.length,
    standalone_count: standaloneCount,
    requirement_counts: requirementCounts,
    rewritten_file_count: plan.rewrites.length,
    rewritten_reference_count: plan.rewrites.reduce(
      (total, rewrite) => total + rewrite.replacementCount,
      0,
    ),
    moves: plan.migrations.map((migration) => ({
      task_id: migration.taskId,
      from: migration.source,
      to: migration.destination,
    })),
  };
}

function migrateTaskLayout(projectRoot, slugMapPath, dryRun) {
  const plan = buildTaskLayoutMigration(projectRoot, slugMapPath);
  if (dryRun) {
    process.stdout.write(JSON.stringify(migrationSummary(plan, 'dry_run'), null, 2) + '\n');
    return;
  }

  const lockPath = join(plan.workspace, '.manifest.lock');
  try {
    mkdirSync(lockPath);
  } catch {
    fail('workspace manifest operation is already in progress; retry later');
  }

  const performedMoves = [];
  const performedRewrites = [];
  const createdParents = new Set();
  const manifestPath = join(plan.workspace, 'manifest.json');
  const originalManifest = readFileSync(manifestPath, 'utf8');
  try {
    for (const migration of plan.migrations) {
      if (migration.source === migration.destination) continue;
      const parent = dirname(migration.destination);
      if (!existsSync(parent)) {
        mkdirSync(parent, { recursive: true });
        createdParents.add(parent);
      }
      renameSync(migration.source, migration.destination);
      performedMoves.push({ source: migration.source, destination: migration.destination });
    }

    for (const rewrite of plan.rewrites) {
      const currentPath = translateMovedPath(rewrite.path, performedMoves);
      atomicWriteText(currentPath, rewrite.updated);
      performedRewrites.push({ path: currentPath, original: rewrite.original });
    }

    const manifest = JSON.parse(originalManifest);
    manifest.schema_version = 2;
    manifest.entity_revision += 1;
    manifest.updated_at = now();
    validateValue(manifest, 'project');
    atomicWriteJson(manifestPath, manifest);

    validateWorkspace(projectRoot);
    for (const migration of plan.migrations) {
      resolveTaskRecord(plan.workspace, migration.taskId);
    }
  } catch (error) {
    const rollbackErrors = [];
    for (const rewrite of performedRewrites.reverse()) {
      try {
        if (existsSync(rewrite.path)) atomicWriteText(rewrite.path, rewrite.original);
      } catch (rollbackFailure) {
        rollbackErrors.push(rollbackFailure.message);
      }
    }
    for (const move of performedMoves.reverse()) {
      try {
        if (existsSync(move.destination)) renameSync(move.destination, move.source);
      } catch (rollbackFailure) {
        rollbackErrors.push(rollbackFailure.message);
      }
    }
    try {
      atomicWriteText(manifestPath, originalManifest);
    } catch (rollbackFailure) {
      rollbackErrors.push(rollbackFailure.message);
    }
    for (const parent of [...createdParents].sort((a, b) => b.length - a.length)) {
      try {
        if (existsSync(parent) && readdirSync(parent).length === 0) rmdirSync(parent);
      } catch (rollbackFailure) {
        rollbackErrors.push(rollbackFailure.message);
      }
    }
    if (rollbackErrors.length > 0) {
      fail('task layout migration failed and rollback was incomplete: ' + rollbackErrors.join('; '));
    }
    fail('task layout migration failed and was rolled back: ' + error.message);
  } finally {
    rmSync(lockPath, { recursive: true, force: true });
  }

  process.stdout.write(JSON.stringify(migrationSummary(plan, 'migrated'), null, 2) + '\n');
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
  if (command === 'resolve-task') return resolveTask(args[0], args[1]);
  if (command === 'migrate-task-layout') {
    if (args[2] && args[2] !== '--dry-run') fail('unsupported migration option: ' + args[2]);
    return migrateTaskLayout(args[0], args[1], args[2] === '--dry-run');
  }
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

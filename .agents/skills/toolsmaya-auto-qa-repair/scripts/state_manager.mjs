#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/qa-config.json'), 'utf8'));

export function getGitHeadSha(rootDir = process.cwd()) {
  try {
    return execSync('git rev-parse --short HEAD', { cwd: rootDir, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

export function loadState(rootDir = process.cwd()) {
  const statePath = path.join(rootDir, config.stateFile);
  if (!fs.existsSync(statePath)) {
    return {
      schemaVersion: 1,
      lastRunAt: null,
      lastCommitSha: null,
      tools: {}
    };
  }
  return JSON.parse(fs.readFileSync(statePath, 'utf8'));
}

export function saveStateAtomic(state, rootDir = process.cwd()) {
  const statePath = path.join(rootDir, config.stateFile);
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  const tmpPath = `${statePath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, statePath);
}

export function selectEligibleTools(tools, state, mode = 'incremental', targetSlug = null) {
  if (targetSlug) {
    return tools.filter(t => t.slug === targetSlug || String(t.id) === targetSlug);
  }
  if (mode === 'all') {
    return tools;
  }

  return tools.filter(tool => {
    const prev = state.tools?.[tool.slug];
    if (mode === 'new') {
      return !prev;
    }
    if (mode === 'retry-failed') {
      return prev && (prev.status === 'FAIL' || prev.status === 'BLOCKED');
    }
    if (mode === 'changed') {
      return prev && (
        prev.sourceFingerprint !== tool.sourceFingerprint ||
        prev.dependencyFingerprint !== tool.dependencyFingerprint
      );
    }
    // Default incremental: test new, changed, dependency-affected, or previously failed
    if (!prev) return true;
    if (prev.status !== 'PASS') return true;
    if (prev.sourceFingerprint !== tool.sourceFingerprint) return true;
    if (prev.dependencyFingerprint !== tool.dependencyFingerprint) return true;
    return false;
  });
}

import type { Fields, ScanFile } from "../../src/domain.ts";
import fs from 'node:fs';
import path from 'node:path';
import { sensitiveRelativePath, isSensitiveSource } from './scan-safety.mts';
export function collectWorkspace({roots, rootLabels, output, settingsPath, companionOutput, isExcluded, isWithin}: { roots: string[]; rootLabels: Fields; output: string; settingsPath: string; companionOutput?: string|null; isExcluded: (name:string,relative:string)=>boolean; isWithin: (root:string,absolute:string)=>boolean }) {
const ignoredFiles = new Set([output, settingsPath, companionOutput]);
const files: ScanFile[] = [];
const directories: ScanFile[] = [];
const inaccessiblePaths: Fields[] = [];
const excludedPaths: string[] = [];
const excludedPathDetails: Fields[] = [];
function excludeSensitive(relative: string) {
  if (!excludedPaths.includes(relative)) excludedPaths.push(relative);
  if (!excludedPathDetails.some(item => item.path === relative)) excludedPathDetails.push({ path: relative, code: 'SENSITIVE_PATH' });
}
const repositoryRoots = new Set<string>();
function walk(dir: string, workspaceRoot: string) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }).sort((left, right) => left.name.localeCompare(right.name, 'en')); }
  catch (cause) { const error: NodeJS.ErrnoException = cause instanceof Error ? cause : new Error(String(cause));
    inaccessiblePaths.push({ path: path.relative(workspaceRoot, dir).replaceAll('\\', '/') || '.', code: error.code || 'READ_ERROR' });
    return;
  }
  const localDirectory = path.relative(workspaceRoot, dir).replaceAll('\\', '/') || '.';
  directories.push({ absolute: dir, localRelative: localDirectory, relative: roots.length > 1 ? rootLabels.get(workspaceRoot) + (localDirectory === '.' ? '' : '/' + localDirectory) : localDirectory, workspaceRoot });
  for (const item of entries) {
    const absolute = path.join(dir, item.name);
    const localRelative = path.relative(workspaceRoot, absolute).replaceAll('\\', '/');
    if (item.name.toLowerCase() === '.git') repositoryRoots.add(dir);
    if (sensitiveRelativePath(localRelative)) {
      excludeSensitive(roots.length > 1 ? rootLabels.get(workspaceRoot) + '/' + localRelative : localRelative);
      continue;
    }
    if (isExcluded(item.name, localRelative)) {
      excludedPaths.push(roots.length > 1 ? rootLabels.get(workspaceRoot) + '/' + localRelative : localRelative);
      continue;
    }
    const rootLabel = rootLabels.get(workspaceRoot);
    const relative = roots.length > 1 ? `${rootLabel}/${localRelative}` : localRelative;
    if (item.isDirectory()) walk(absolute, workspaceRoot);
    if (item.isFile() && !ignoredFiles.has(path.resolve(absolute))) files.push({ absolute, relative, localRelative, workspaceRoot, isSymbolicLink: false, linkTarget: null });
    if (item.isSymbolicLink()) {
      try {
        const resolvedAbsolute = fs.realpathSync(absolute);
        const targetOwner = roots.find(folder => isWithin(folder, resolvedAbsolute));
        const targetStats = fs.statSync(resolvedAbsolute);
        if (!targetOwner) {
          inaccessiblePaths.push({ path: localRelative, code: 'SYMLINK_TARGET_OUTSIDE_AUTHORIZED_SCOPE' });
        } else if (isSensitiveSource({ localRelative, linkTarget: resolvedAbsolute }, roots)) {
          excludeSensitive(relative);
        } else if (targetStats.isFile() && !ignoredFiles.has(path.resolve(resolvedAbsolute))) {
          files.push({ absolute, resolvedAbsolute, relative, localRelative, workspaceRoot, isSymbolicLink: true, linkTarget: resolvedAbsolute });
        } else if (targetStats.isDirectory()) {
          inaccessiblePaths.push({ path: localRelative, code: 'SYMLINK_DIRECTORY_NOT_TRAVERSED' });
        }
      } catch (cause) { const error: NodeJS.ErrnoException = cause instanceof Error ? cause : new Error(String(cause));
        inaccessiblePaths.push({ path: localRelative, code: error.code || 'SYMLINK_RESOLUTION_ERROR' });
      }
    }
  }
}
for (const workspaceRoot of roots) walk(workspaceRoot, workspaceRoot);
files.sort((left, right) => left.relative.localeCompare(right.relative, 'en'));

return {files,directories,inaccessiblePaths,excludedPaths,excludedPathDetails,repositoryRoots,excludeSensitive};
}

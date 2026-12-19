import type { Fields, SnapshotData } from "../../src/domain.ts";
import crypto from 'node:crypto';
import { stableJson } from '../../src/evaluator/snapshot.ts';
export { stableJson };
export const digest = (value: string) => crypto.createHash('sha256').update(value).digest('hex');
export function snapshotId(snapshot: Fields) { const { id, ...materials } = snapshot; return digest(stableJson(materials)); }
export function verifySnapshot(snapshot: SnapshotData) {
  const errors = [];
  for (const file of snapshot.files || []) if (digest(file.content) !== file.sha256) errors.push('Snapshot integrity mismatch: ' + file.path);
  if (snapshot.id !== snapshotId(snapshot)) errors.push('Snapshot ID does not match materials, scope and profiles');
  return errors;
}

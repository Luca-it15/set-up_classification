import { describeWorkspace } from './lib/describe-workspace.mts';
try { describeWorkspace(); } catch(cause) { const error = cause instanceof Error ? cause : new Error(String(cause));  console.error(error.message); process.exitCode=1; }

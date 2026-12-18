import { describeWorkspace } from './lib/describe-workspace.mts';
try { describeWorkspace(); } catch(error) { console.error(error.message); process.exitCode=1; }

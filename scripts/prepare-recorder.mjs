// Compatibility entry point for commands published before the TypeScript migration.
import { fileURLToPath } from 'node:url';

process.argv[1] = fileURLToPath(new URL('./prepare-recorder.mts', import.meta.url));
await import('./prepare-recorder.mts');

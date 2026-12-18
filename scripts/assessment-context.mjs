// Compatibility entry point for commands published before the TypeScript migration.
import { fileURLToPath } from 'node:url';

process.argv[1] = fileURLToPath(new URL('./assessment-context.mts', import.meta.url));
await import('./assessment-context.mts');

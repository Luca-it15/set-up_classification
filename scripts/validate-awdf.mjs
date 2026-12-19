// Compatibility entry point for commands published before the TypeScript migration.
import { fileURLToPath } from 'node:url';

process.argv[1] = fileURLToPath(new URL('./validate-awdf.mts', import.meta.url));
await import('./validate-awdf.mts');

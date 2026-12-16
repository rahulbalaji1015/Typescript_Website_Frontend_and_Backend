import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ES modules have no __dirname, so we rebuild it
const currentDir = path.dirname(fileURLToPath(import.meta.url));

// DATA_DIR can be overridden by an env var. Later, Playwright tests will use
// a separate data folder so they never touch your real data.
export const DATA_DIR = process.env.DATA_DIR ?? path.resolve(currentDir, '../../data');
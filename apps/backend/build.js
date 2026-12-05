import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'));

// Find workspace root by walking up until we find the root package.json
let currentDir = __dirname;
let rootPkgPath = '';
while (currentDir !== '/' && currentDir !== '') {
    const maybePath = path.join(currentDir, 'package.json');
    if (fs.existsSync(maybePath)) {
        const tempPkg = JSON.parse(fs.readFileSync(maybePath, 'utf8'));
        if (tempPkg.workspaces) {
            rootPkgPath = maybePath;
            break;
        }
    }
    currentDir = path.dirname(currentDir);
}

if (!rootPkgPath) {
    console.warn("Could not find root package.json");
}

const rootPkg = rootPkgPath ? JSON.parse(fs.readFileSync(rootPkgPath, 'utf8')) : {};

const externals = [
  ...Object.keys(pkg.dependencies || {}),
  ...Object.keys(pkg.devDependencies || {}),
  ...Object.keys(rootPkg.dependencies || {})
].filter(name => !name.startsWith('@psychology-crm/'));

// Also add native modules explicitly just in case
externals.push('pg-native', 'bcrypt');

esbuild.build({
  entryPoints: [path.resolve(__dirname, 'server.ts')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  sourcemap: true,
  outfile: path.resolve(__dirname, 'dist/server.cjs'),
  external: externals,
}).catch(() => process.exit(1));

import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');
const distDir = path.join(rootDir, 'dist');

async function build() {
  const majorNode = Number.parseInt(process.versions.node.split('.')[0], 10);
  if (majorNode < 26) {
    console.warn(`Warning: building with Node.js ${process.version}; Node.js 26.x is recommended.`);
  }

  await rm(distDir, { recursive: true, force: true });
  await mkdir(distDir, { recursive: true });

  await cp(path.join(srcDir, 'server.js'), path.join(distDir, 'server.js'));
  await cp(path.join(srcDir, 'public'), path.join(distDir, 'public'), { recursive: true });

  const buildMeta = {
    name: 'ping-pong',
    nodeVersion: process.version,
    builtAt: new Date().toISOString(),
  };

  await writeFile(
    path.join(distDir, 'build-meta.json'),
    `${JSON.stringify(buildMeta, null, 2)}\n`,
    'utf8',
  );

  console.log(`Built dist/ using Node.js ${process.version}`);
}

build().catch((error) => {
  console.error('Build failed:', error);
  process.exitCode = 1;
});

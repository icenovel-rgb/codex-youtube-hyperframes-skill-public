#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const key = argv[i];
    if (!key.startsWith('--')) throw new Error(`Unexpected argument: ${key}`);
    const value = argv[++i];
    if (value == null) throw new Error(`Missing value for ${key}`);
    args[key.slice(2)] = value;
  }
  for (const required of ['project', 'source', 'scene', 'name']) {
    if (!args[required]) throw new Error(`Missing --${required}`);
  }
  return args;
}

function safeName(value) {
  return String(value).replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
}

function main() {
  const args = parseArgs(process.argv);
  const project = path.resolve(args.project);
  const source = path.resolve(args.source);
  const scene = String(args.scene).padStart(3, '0');
  if (!fs.existsSync(source)) throw new Error(`Source not found: ${source}`);
  const ext = path.extname(source) || '.png';
  const sceneDir = path.join(project, 'assets', 'images', 'generated', `scene-${scene}`);
  fs.mkdirSync(sceneDir, { recursive: true });
  const destName = `${scene}-${safeName(args.name)}${ext}`;
  const dest = path.join(sceneDir, destName);
  fs.copyFileSync(source, dest);

  const manifestPath = path.join(project, 'assets', 'asset_manifest.json');
  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    : { assets: [] };
  manifest.assets.push({
    scene,
    type: args.type || 'image',
    role: args.role || '',
    source,
    file: path.relative(project, dest).replace(/\\/g, '/'),
    prompt_summary: args.prompt || '',
    status: args.status || 'generated',
    created_at: new Date().toISOString()
  });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(dest);
}

main();
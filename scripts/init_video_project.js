#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

function slugify(value) {
  return String(value || 'youtube-video')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}._-]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'youtube-video';
}

function parseArgs(argv) {
  const args = { format: 'portrait', duration: '15' };
  for (let i = 2; i < argv.length; i++) {
    const key = argv[i];
    if (!key.startsWith('--')) throw new Error(`Unexpected argument: ${key}`);
    const value = argv[++i];
    if (value == null) throw new Error(`Missing value for ${key}`);
    args[key.slice(2)] = value;
  }
  if (!args.root) throw new Error('Missing --root');
  if (!args.name) throw new Error('Missing --name');
  const duration = Number(args.duration);
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Invalid --duration: ${args.duration} (expected a positive number of seconds)`);
  }
  return args;
}

function mkdirp(p) {
  fs.mkdirSync(p, { recursive: true });
}

function main() {
  const args = parseArgs(process.argv);
  const root = path.resolve(args.root);
  const projectName = slugify(args.name);
  const projectDir = path.join(root, projectName);
  const dirs = [
    '.',
    'brief',
    'research',
    'scenario',
    'assets',
    'assets/images',
    'assets/images/generated',
    'assets/images/source',
    'assets/images/approved',
    'assets/audio',
    'assets/audio/narration',
    'assets/audio/bgm',
    'assets/audio/mix',
    'hyperframes',
    'snapshots',
    'renders',
    'exports',
    'logs'
  ];
  dirs.forEach(d => mkdirp(path.join(projectDir, d)));

  const state = {
    project_name: projectName,
    created_at: new Date().toISOString(),
    format: args.format,
    duration_seconds: Number(args.duration),
    phase: 'initialized',
    mode: args.mode || 'gated',
    gates: {
      style_brief_ready: false,
      synopsis_selected: false,
      scenario_approved: false,
      image_prompts_approved: false,
      images_ready: false,
      narration_ready: false,
      music_ready: false,
      final_rendered: false
    }
  };
  fs.writeFileSync(path.join(projectDir, 'project_state.json'), JSON.stringify(state, null, 2), 'utf8');
  fs.writeFileSync(path.join(projectDir, 'assets', 'asset_manifest.json'), JSON.stringify({ assets: [] }, null, 2), 'utf8');
  fs.writeFileSync(path.join(projectDir, 'brief', 'style_brief.md'), `# Style Brief\n\nimage_style:\ncaption_policy:\ncaption_position:\ncaption_size:\nmax_chars_per_line:\nanimation_intensity:\nnotes:\n`, 'utf8');
  fs.writeFileSync(path.join(projectDir, 'README.txt'), `Project: ${projectName}\nAll generated work for this video stays in this folder.\n`, 'utf8');
  console.log(projectDir);
}

main();

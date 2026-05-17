#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

function usage() {
  console.log(`Usage: node comfy_ace_step_bgm.js --prompt "..." [options]

Options:
  --workflow <path>   API workflow JSON. Defaults to ../assets/audio_ace_step_1_5_split.json
  --server <url>      ComfyUI base URL. Falls back to the COMFYUI_SERVER env var
  --prompt <text>     Music prompt/tags for TextEncodeAceStepAudio1.5
  --lyrics <text>     Lyrics. Defaults to empty string for instrumental BGM
  --duration <sec>    Duration in seconds. Defaults to 30
  --bpm <num>         BPM. Defaults to 90
  --seed <num>        Seed. Defaults to current timestamp mod 1000000000
  --keyscale <key>    Musical key. Defaults to E minor
  --language <code>   Language. Defaults to en
  --prefix <prefix>   SaveAudioMP3 filename_prefix. Defaults to audio/youtube_bgm
  --dry-run           Print patched workflow instead of submitting
`);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') {
      args.dryRun = true;
      continue;
    }
    if (a === '--help' || a === '-h') {
      args.help = true;
      continue;
    }
    if (!a.startsWith('--')) throw new Error(`Unexpected argument: ${a}`);
    const key = a.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const val = argv[++i];
    if (val == null) throw new Error(`Missing value for ${a}`);
    args[key] = val;
  }
  return args;
}

function patchWorkflow(workflow, args) {
  const duration = Number(args.duration || 30);
  const bpm = Number(args.bpm || 90);
  const seed = Number(args.seed || (Date.now() % 1000000000));
  const prompt = args.prompt;
  if (!prompt) throw new Error('Missing --prompt');

  const textNode = workflow['94'];
  const latentNode = workflow['98'];
  const saveNode = workflow['107'];
  const samplerNode = workflow['3'];
  if (!textNode || textNode.class_type !== 'TextEncodeAceStepAudio1.5') throw new Error('Expected node 94 TextEncodeAceStepAudio1.5');
  if (!latentNode || latentNode.class_type !== 'EmptyAceStep1.5LatentAudio') throw new Error('Expected node 98 EmptyAceStep1.5LatentAudio');
  if (!saveNode || saveNode.class_type !== 'SaveAudioMP3') throw new Error('Expected node 107 SaveAudioMP3');

  textNode.inputs.tags = prompt;
  textNode.inputs.lyrics = args.lyrics || '';
  textNode.inputs.seed = seed;
  textNode.inputs.bpm = bpm;
  textNode.inputs.duration = duration;
  textNode.inputs.language = args.language || 'en';
  textNode.inputs.keyscale = args.keyscale || 'E minor';
  latentNode.inputs.seconds = duration;
  saveNode.inputs.filename_prefix = args.prefix || 'audio/youtube_bgm';
  if (samplerNode && samplerNode.inputs) samplerNode.inputs.seed = seed;
  return workflow;
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function submit(server, workflow) {
  const res = await fetch(`${server.replace(/\/$/, '')}/prompt`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prompt: workflow })
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`POST /prompt failed ${res.status}: ${body}`);
  return JSON.parse(body);
}

async function getHistory(server, promptId) {
  const res = await fetch(`${server.replace(/\/$/, '')}/history/${promptId}`);
  const body = await res.text();
  if (!res.ok) throw new Error(`GET /history failed ${res.status}: ${body}`);
  return JSON.parse(body);
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help) return usage();
  const workflowPath = args.workflow || path.join(__dirname, '..', 'assets', 'audio_ace_step_1_5_split.json');
  const workflow = JSON.parse(fs.readFileSync(workflowPath, 'utf8'));
  patchWorkflow(workflow, args);

  if (args.dryRun) {
    console.log(JSON.stringify(workflow, null, 2));
    return;
  }

  const server = args.server || process.env.COMFYUI_SERVER;
  if (!server) throw new Error('Provide --server <url> or set the COMFYUI_SERVER environment variable');
  const queued = await submit(server, workflow);
  const promptId = queued.prompt_id;
  if (!promptId) throw new Error(`No prompt_id returned: ${JSON.stringify(queued)}`);
  console.error(`Queued ${promptId}`);

  for (let i = 0; i < 240; i++) {
    const history = await getHistory(server, promptId);
    if (history[promptId]) {
      console.log(JSON.stringify(history[promptId].outputs || {}, null, 2));
      return;
    }
    await sleep(2500);
  }
  throw new Error(`Timed out waiting for ${promptId}`);
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});

#!/usr/bin/env node
const fs = require('fs');

function parseArgs(argv) {
  const args = { maxChars: 220, language: 'ko', voice: 'F1', style: 'neutral', pace: 'normal' };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help') {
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

function usage() {
  console.log(`Usage: node split_narration_for_tts.js --input narration.txt --output narration_segments.json [options]

Options:
  --max-chars <n>   Maximum characters per segment. Default: 220
  --language <code> Language code. Default: ko
  --voice <name>    Voice style. Default: F1
  --style <name>    Speaking style. Default: neutral
  --pace <name>     Pace note. Default: normal
`);
}

function splitSentences(text) {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  return (normalized.match(/[^.!?。！？]+[.!?。！？]?/gu) || [])
    .map(s => s.trim())
    .filter(Boolean);
}

function chunk(sentences, maxChars) {
  const out = [];
  let current = '';
  for (const sentence of sentences) {
    if (!current) {
      current = sentence;
      continue;
    }
    if ((current + ' ' + sentence).length <= maxChars) {
      current += ' ' + sentence;
    } else {
      out.push(current);
      current = sentence;
    }
  }
  if (current) out.push(current);
  return out;
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help) return usage();
  if (!args.input || !args.output) throw new Error('Missing --input or --output');
  const maxChars = Number(args.maxChars);
  if (!Number.isFinite(maxChars) || maxChars < 40) throw new Error('--max-chars must be a number >= 40');

  const text = fs.readFileSync(args.input, 'utf8');
  const chunks = chunk(splitSentences(text), maxChars);
  const segments = chunks.map((text, index) => ({
    segment_id: String(index + 1).padStart(3, '0'),
    scene_timestamp: '',
    text,
    language: args.language,
    voice: args.voice,
    style: args.style,
    pace: args.pace,
    output_file: `assets/audio/narration/seg_${String(index + 1).padStart(3, '0')}.wav`
  }));
  fs.writeFileSync(args.output, JSON.stringify({ segments }, null, 2), 'utf8');
  console.error(`Wrote ${segments.length} segments to ${args.output}`);
}

main();

# YouTube Hyperframes Generator

A Codex skill that runs a gated, phase-by-phase pipeline for producing
YouTube-ready videos (Shorts or long-form) inside an isolated project folder.

## Pipeline

| Phase | What happens | Gate |
|-------|--------------|------|
| 0 | Project folder + environment setup | — |
| 1 | Targeting, research, 3 synopsis options | User picks one |
| 2 | Detailed scenario | User approves |
| 3 | Image asset generation, organized per scene | Prompt table + manifest review |
| 4 | Supertonic 2 narration + ACE-Step / ComfyUI BGM | Audio files exist |
| 5 | Hyperframes build, snapshot QA, render, verify | Final MP4 reported |

Each phase pauses for user choice or approval unless full automation is requested.

## Layout

```
SKILL.md                     skill entry point and required sequence
agents/openai.yaml           agent metadata
references/                  per-phase workflow guides
scripts/                     project init, asset registration, narration,
                             BGM, and TTS environment helpers
assets/                      bundled ComfyUI ACE-Step workflow JSON
```

## Scripts

- `init_video_project.js` — create an isolated project folder with the
  canonical folder contract
- `register_asset.js` — copy a generated image into the project and update
  `asset_manifest.json`
- `split_narration_for_tts.js` — segment narration text for TTS
- `supertonic_narration.py` — synthesize narration with local Supertonic 2
- `check_supertonic_env.ps1` / `setup_supertonic_env.ps1` — project-local TTS
  environment
- `comfy_ace_step_bgm.js` — patch and submit the bundled ACE-Step 1.5
  ComfyUI workflow

## Configuration

The skill is environment-agnostic. A few values must be set for your own
machine before use:

| Placeholder | Meaning | How to set |
|-------------|---------|------------|
| `<SKILL_DIR>` | Absolute path where this skill is installed | Replace in command examples with the real install path |
| `<CODEX_IMAGE_OUTPUT_DIR>` | Folder where the image tool writes generated PNGs | Replace with your Codex image output directory |
| `<COMFYUI_SERVER_URL>` | Base URL of your ComfyUI server (optional) | Pass `--server` to `comfy_ace_step_bgm.js`, or set the `COMFYUI_SERVER` env var |

The PowerShell TTS scripts auto-detect Python 3.11 at
`%LOCALAPPDATA%\Programs\Python\Python311\python.exe`; pass `-PythonPath` to
override.

The ComfyUI ACE-Step BGM path is optional. Without a ComfyUI server you can use
local ACE-Step 1.5, a manual user-provided music file, or a silent video.

## Requirements

- Node.js (project/asset scripts)
- Python 3.11 + [Supertonic 2](https://huggingface.co/Supertone/supertonic-2)
  (local narration TTS)
- `ffmpeg` / `ffprobe` (audio mixing and final verification)
- Hyperframes CLI (composition and rendering)
- Optional: a ComfyUI server with ACE-Step 1.5 nodes, or local ACE-Step 1.5,
  for background music

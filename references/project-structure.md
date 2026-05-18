# Project Structure

Use this reference during phase 0 and phase 3.

## Rule

The skill is global, but each video job must be isolated in a new project folder under the user-selected root. Never use the workspace root as a dumping ground for generated images, audio, screenshots, or renders.

Project folders are output folders, not dependency folders. Do not install reusable tools, Python virtual environments, model caches, npm packages, ACE-Step, ComfyUI, or other generators inside a video project unless the user explicitly asks for a fully portable one-off project. Use the skill's shared `.tool-env/` folder or another approved shared tool folder instead.

## Initialization

Create the project with:

```powershell
node <SKILL_DIR>\scripts\init_video_project.js --root "<root-folder>" --name "<video-name>" --format portrait --duration 15
```

The command prints the project path. Treat that path as the working directory for the rest of the job.

If a project already contains accidental tool installs such as `.venv-supertonic`, `node_modules`, `_local_ai`, `ACE-Step-1.5`, or model cache folders, do not delete them automatically. Report them as cleanup candidates and use the shared tool environment for new work.

## Folder Contract

```text
brief/                         user brief and inputs
research/                      research notes and sources
scenario/                      synopsis, approved scenario, narration text
assets/asset_manifest.json     source of truth for image/audio assets
assets/images/source/          user-provided or brand images
assets/images/generated/       raw generated images, grouped by scene
assets/images/generated/scene-001/
assets/images/approved/        selected final images for Hyperframes
assets/audio/narration/        TTS segment WAVs and narration mix
assets/audio/bgm/              generated music
assets/audio/mix/              final mixed audio
hyperframes/                   optional compositions/components
snapshots/                     visual QA frames
renders/                       silent and intermediate renders
exports/                       final publishable MP4s
logs/                          command outputs, API response JSON
```

## Image Registration

After each image generation, copy the generated file into the project with:

```powershell
node <SKILL_DIR>\scripts\register_asset.js --project "<project>" --source "<generated_png>" --scene 1 --name hook-bank-call --role hook --prompt "short prompt summary"
```

For long-form videos, use chapter-scene numbering:

```text
scene-001 intro hook
scene-002 chapter 1 proof
scene-003 chapter 1 example
scene-010 chapter 2 transition
```

Pause after each chapter batch and show `assets/asset_manifest.json` before generating the next batch.


## Storyboard Vs Final Assets

Store concept storyboard sheets, if any, under:

```text
assets/images/source/storyboards/
```

Final Hyperframes compositions should reference only individual approved scene images:

```text
assets/images/approved/scene-001-*.png
assets/images/approved/scene-002-*.png
```

Do not split a storyboard sheet into final scene images unless the user explicitly requests a rough smoke test. If a storyboard is used for a smoke test, label the render as rough and do not present it as final quality.

## Approved Assets

Only use images from `assets/images/approved/` in the final Hyperframes composition. If an image is accepted, copy it from the generated scene folder to approved with a stable filename:

```text
assets/images/approved/scene-001-hook-bank-call.png
```

Keep the generated original; do not delete source generations unless the user asks.

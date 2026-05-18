---
name: youtube-hyperframes-generator
description: Sequentially generate YouTube-ready videos in an isolated project folder using research, 3-option synopsis selection, scenario approval, organized image asset generation, Supertonic 2 narration, ACE-Step/ComfyUI/local music generation, Hyperframes rendering, and final audio/video verification. Use when Codex needs to produce Shorts or long-form YouTube videos from a target audience, topic, product, trend, script, brand, or source material, especially when each phase must pause for user choice or approval.
---

# YouTube Hyperframes Generator

Use this skill as a gated production pipeline. It is global, but every video job must run inside a new project folder under a user-specified root folder. Do not scatter generated assets in the workspace root.

Default stance: preserve momentum, but never skip creative gates unless the user explicitly asks for full automation. Project folders are for video outputs only. Do not install reusable tools, Python virtual environments, model caches, npm packages, ACE-Step, ComfyUI, or other generators inside each video project unless the user explicitly asks for a fully portable one-off project.

Use one of these modes:

- **Gated mode**: Default. Pause after synopsis options, detailed scenario, image prompt table, each long-form image batch, and before final render if required audio is missing.
- **Automation mode**: Use only when the user clearly asks to proceed end-to-end. Make conservative choices, record decisions in the project files, and still stop for missing credentials, paid services, installation approval, or unclear legal/brand constraints.
- **Repair mode**: Use when continuing or fixing an existing project. Read `project_state.json`, `assets/asset_manifest.json`, recent `logs/`, and the latest Hyperframes files before creating anything new.

## Phase 0. Project And Environment Setup

Before research or generation, establish the project root and operating mode.

- If the user provides a root folder, create a new project folder inside it.
- If the user does not provide one, ask for the root folder or use the current working directory only when the user has already implied it.
- Initialize the folder with `scripts/init_video_project.js`.
- Treat the initialized project as an output workspace, not a dependency/install location.

Example:

```powershell
node <SKILL_DIR>\scripts\init_video_project.js --root "D:\Videos\YouTube" --name "bank-warning-test" --format portrait --duration 15
```

Then work only inside that project folder for video artifacts. Store the chosen brief and assumptions in `brief/brief.md`, store visual/caption/motion decisions in `brief/style_brief.md`, and update `project_state.json` as phases complete. Use these canonical folders:

```text
brief/
research/
scenario/
assets/images/source/
assets/images/generated/scene-001/
assets/images/approved/
assets/audio/narration/
assets/audio/bgm/
assets/audio/mix/
hyperframes/
snapshots/
renders/
exports/
logs/
```

Check TTS before phase 4, not at the end. Read `references/narration-tts-workflow.md`. If the shared Supertonic tool environment or `supertonic` is missing, use the setup path there and ask for install/network approval before changing the environment. Do not create `.venv-supertonic` inside the video project.

Check music generation before phase 4. Prefer, in order: shared local ACE-Step 1.5 server/CLI, ComfyUI ACE-Step 1.5 API, then manual audio file. Read `references/audio-workflow.md` and `references/local-music-workflow.md`. Do not clone or install ACE-Step inside the video project.

Shared tool default:

```text
<SKILL_DIR>\.tool-env\
```

Before installing anything, check whether a reusable tool environment already exists there or in another user-approved shared tool folder. If a project contains accidental installs such as `.venv-supertonic`, `node_modules`, `_local_ai`, `ACE-Step-1.5`, or model cache folders, do not delete them automatically; report them as cleanup candidates and use the shared environment for new work.

## Required Sequence

### 1. Targeting And Research

Clarify or infer audience, format, duration, language, tone, channel style, topic, product, CTA, required assets, and whether the user wants gated or automated execution.

Also establish a production style brief before scenario writing. Ask concise questions when the answer is not already implied:

- Image generation style: realistic photo, cinematic documentary, premium product ad, editorial illustration, 3D render, anime/comic, minimalist graphic, or a user-provided reference style.
- Caption policy: full narration captions, condensed key captions only, no captions, or mixed with only hooks/keywords emphasized.
- Caption layout: bottom safe-area, center emphasis, top label, split title/body, karaoke word/phrase highlight, or platform-native subtitle look.
- Caption scale: large, medium, small; choose larger text for senior audiences, mobile-first Shorts, or dense Korean copy.
- Animation intensity: high, medium, low, or static/minimal. High means frequent kinetic text/camera moves; medium means controlled scene transitions and subtle image motion; low means calm cuts, slow pushes, and minimal text movement.

Write the chosen defaults to `brief/style_brief.md`. If the user does not care, choose practical defaults for the audience and format, state them once, and continue.

If the user asks for market, trend, popularity, current YouTube formats, platform norms, or recent audience behavior, research current sources before proposing concepts. Summarize only actionable findings and save notes/sources under `research/`.

Then propose exactly 3 synopsis options. Each option must include working title, target viewer, emotional hook, core promise, structure, visual direction, caption approach, animation intensity, and why it may work.

Gate: Ask the user to choose one option before writing the full scenario. If automation mode is active, choose the strongest option yourself, state why briefly, and continue.

### 2. Detailed Scenario

After the user chooses one synopsis, write the detailed scenario and save it under `scenario/`.

For short-form videos, provide timestamped beat sheet, on-screen text, narration copy, subtitle/caption copy, visual intent, Hyperframes motion notes, image asset list, and audio mood brief.

For long-form videos, provide chapter outline, intro hook, full narration or detailed talking points, caption policy by section, B-roll/generated image plan, retention devices, and thumbnail/title ideas if useful.

The scenario must explicitly include:

- Image style rules that will carry across scenes.
- Caption density: full narration, summarized lines, keywords only, or none.
- Caption placement and safe-area constraints.
- Caption size class and max characters per line.
- Animation intensity and examples of allowed motion.

Gate: Ask the user to approve or revise the scenario. Do not generate images until approved unless automation mode is active.

### 3. Image Asset Generation

After scenario approval, generate or prepare images in scene order. If the project is being resumed, reconcile `assets/asset_manifest.json` with files on disk before generating more images.

Rules:

- Generate final video images as separate scene-level assets. Do not use one storyboard sheet cropped into scenes for a final video.
- Storyboards are optional concept previews only. They may be used to confirm direction, but must not be used in the final Hyperframes render unless the user explicitly asks for a rough pipeline test.
- Before generating final images, create a scene-by-scene image prompt table and ask for approval. Include scene number, timestamp, purpose, image style, prompt, negative constraints, target aspect ratio, continuity notes, and output filename.
- Use `assets/images/generated/scene-###/` for each scene or chapter beat.
- After every image generation call, inspect `<CODEX_IMAGE_OUTPUT_DIR>` for newly created files before retrying. Copy every selected image into the project with `scripts/register_asset.js`.
- Keep source/user-provided images in `assets/images/source/`.
- Move final selected images or copies to `assets/images/approved/` before Hyperframes composition.
- Maintain `assets/asset_manifest.json`; it is the source of truth for generated, approved, rejected, and final assets.
- If image generation returns a blank assistant message, inspect `<CODEX_IMAGE_OUTPUT_DIR>` before retrying; the image may have been saved successfully. Read `references/visual-asset-prompts.md` recovery notes.
- For long-form videos or anything over 30 seconds, generate images in small batches of 3-4 scenes, then pause for review before continuing.
- Compose Korean/English captions in HTML/CSS, not baked into images, unless the user explicitly wants poster art.
- Do not bake captions, subtitles, UI labels, or narration text into generated images unless the user explicitly asks for poster-style art.

Example asset registration:

```powershell
node <SKILL_DIR>\scripts\register_asset.js --project "<project>" --source "<generated_png>" --scene 1 --name bank-call --role hook --prompt "suspicious bank call"
```

Gate: After images are complete for the current batch, show the asset manifest and proceed to audio planning.

### 4. Narration And Background Music

Create narration audio first when the scenario has spoken narration. Prefer shared local Supertonic 2 TTS, and treat manual/user-provided narration as valid when the user supplies it.

Workflow:

1. Write `narration.txt` in the project folder using approved wording.
2. Run `scripts/split_narration_for_tts.js` to create `narration_segments.json`.
3. Run `scripts/check_supertonic_env.ps1` against the project root.
4. If the shared tool environment is missing, ask approval and run `scripts/setup_supertonic_env.ps1`.
5. Run `scripts/supertonic_narration.py` with the shared Supertonic venv.
6. Concatenate or time-align segment WAV files into `assets/audio/narration/narration.wav`.

Then create BGM. Prefer shared local ACE-Step 1.5 if installed, then ComfyUI ACE-Step, then manual user-provided music. Avoid vocals, famous-artist imitation, copyrighted melodies, or music that competes with narration. Save prompts, seeds, source paths, and final mix notes under `logs/` or `assets/audio/`.

Gate: Do not complete final video until required narration and/or BGM files exist, or the user explicitly asks for silent/no-narration output. If a tool is unavailable, report the exact blocker and offer the next viable audio path.

### 5. Hyperframes Build And Final Video

Build the Hyperframes composition inside the project folder and render. Prefer editing inside `hyperframes/` unless the initialized Hyperframes project uses a different local layout.

Rules:

- Use fixed stage dimensions for the selected format.
- Use a valid Hyperframes root with `data-composition-id`, `data-start`, `data-duration`, `data-width`, and `data-height`.
- Register a paused GSAP timeline in `window.__timelines` using the same composition ID.
- Give timeline-visible elements stable IDs when practical.
- Compose text in HTML/CSS, not inside images.
- Follow `brief/style_brief.md` for caption density, placement, size, and animation intensity.
- Save composition HTML as UTF-8 and preserve Korean/English captions as real text, not mojibake or console-decoded text.
- Capture snapshots at representative timestamps and inspect for blank frames, bad crops, overflow, low contrast, asset failures, broken Korean/English caption encoding, and any caption/text overlap.
- If any caption appears as mojibake in snapshots, stop before rendering, rewrite the affected composition HTML as valid UTF-8, simplify overlong captions if needed, and recapture snapshots.
- Render silent MP4 first, then use `ffmpeg` for narration+BGM mix unless Hyperframes handles the audio directly. Use ducking or conservative volume levels when narration and BGM overlap.
- Verify the final MP4 with `ffprobe`.

Before final response, report final MP4 path, key source files, generated audio files, and verification result.

## Approval Discipline

Stop at every gate and ask only for the specific choice or approval needed. Continue without asking only when the user already provided approval or explicitly requested full automation.

When pausing, include the current phase, exact decision needed, relevant file path or manifest summary, and next action after approval. Do not ask broad preference questions when a reasonable default is available.

## Reference Files

- `references/project-structure.md`: Use for project folder isolation and long-form asset organization.
- `references/research-and-synopsis.md`: Use for phase 1 research and 3-option synopsis format.
- `references/visual-asset-prompts.md`: Use for phase 3 image prompts and asset manifests.
- `references/narration-tts-workflow.md`: Use for Supertonic 2 checks, setup, segmentation, and speech mixing.
- `references/local-music-workflow.md`: Use for standalone/local ACE-Step 1.5 setup or API server guidance.
- `references/audio-workflow.md`: Use for ComfyUI ACE-Step BGM, manual music, and optional paid audio APIs.
- `references/hyperframes-workflow.md`: Use for Hyperframes build, snapshot, render, and verification.

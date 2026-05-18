# Local Music Workflow

Use this reference when the user wants background music without ComfyUI or paid cloud APIs.

## Preferred Standalone Option: ACE-Step 1.5

ACE-Step 1.5 is an open-source local music generation project. Its GitHub README documents Python 3.11-3.12 requirements, `uv` setup, Gradio launch via `uv run acestep`, and REST API launch via `uv run acestep-api`. It also notes local execution with low VRAM requirements and API server access at `localhost:8001`.

Use standalone ACE-Step 1.5 when:

- The user wants a portable/local music generator independent from ComfyUI.
- Network/install approval is available.
- The machine has enough disk/GPU/CPU capacity for model download and inference.

## Installation Strategy

Do not install automatically without approval. The repo and model downloads can be large.

Recommended isolated location in a shared tool folder outside any single video project:

```text
<SKILL_DIR>\.tool-env\ACE-Step-1.5
```

Expected official setup pattern:

```powershell
# Install uv if missing, then:
git clone https://github.com/ACE-Step/ACE-Step-1.5.git "<SKILL_DIR>\.tool-env\ACE-Step-1.5"
cd "<SKILL_DIR>\.tool-env\ACE-Step-1.5"
uv sync
uv run acestep-api
```

Use the local API server if available. Keep generated files in the video project:

```text
<project>\assets\audio\bgm\
<project>\logs\ace_step_response.json
```

## Fallback Order

1. Shared standalone ACE-Step 1.5 API/CLI outside the video project.
2. Existing ComfyUI ACE-Step 1.5 API with bundled workflow.
3. Manual user-provided BGM file.
4. Paid API only if explicitly requested and credentials/terms are available.

## Prompt Rules

For narration-backed YouTube videos, default to instrumental BGM:

```text
Instrumental background music for a YouTube video.
Mood: calm, trustworthy, warm, lightly tense.
Genre: soft cinematic ambient, light piano, subtle pads.
Tempo: 80-95 BPM.
Use case: background under narration, leave space for speech.
Avoid: vocals, copyrighted melody, famous-artist imitation, harsh drums, sudden drops, busy lead instruments.
```

## Source Notes

- ACE-Step 1.5 GitHub: https://github.com/ace-step/ACE-Step-1.5
- ACE-Step ComfyUI nodes: https://github.com/ace-step/ACE-Step-ComfyUI

# Narration TTS Workflow

Use this reference during phase 4 for narration generation.

## Environment Check First

Before generating narration, check the shared TTS tool environment. The video project folder is for outputs only; do not create `.venv-supertonic`, model caches, or package installs inside each project.

```powershell
powershell -ExecutionPolicy Bypass -File <SKILL_DIR>\scripts\check_supertonic_env.ps1 -ProjectRoot "<project>"
```

If `supertonic_import_ok` is false, ask the user for install/network approval, then run:

```powershell
powershell -ExecutionPolicy Bypass -File <SKILL_DIR>\scripts\setup_supertonic_env.ps1 -ProjectRoot "<project>"
```

This creates the shared default tool environment:

```text
<SKILL_DIR>\.tool-env\supertonic\.venv
```

Use `-ToolRoot "<shared-tool-folder>"` only when the user explicitly wants another reusable location. The setup script refuses a `ToolRoot` inside `ProjectRoot` to prevent duplicate installs across video projects.

Known setup lessons from testing:

- Windows may expose only the Microsoft Store `python.exe` stub; search for a real Python such as `%LOCALAPPDATA%\Programs\Python\Python311\python.exe` or install Python 3.11.
- `py` launcher may report no installed Pythons even after installation; use the full Python path when needed.
- The first `TTS(auto_download=True)` call downloads model files and needs network access.
- Supertonic's second return value is metadata, not a JSON-safe duration. Use WAV frame count or `ffprobe` for duration.
- Korean text can look broken in PowerShell output even when the UTF-8 file is valid. Prefer writing narration to UTF-8 files and verifying with Node/Python instead of trusting console display.
- Expected verified output is WAV, 44.1 kHz, mono PCM.

## Narration Preparation

Convert the approved scenario into `narration.txt` and then segment it:

```powershell
node <SKILL_DIR>\scripts\split_narration_for_tts.js --input narration.txt --output narration_segments.json --language ko --voice F1 --max-chars 220
```

Segment table fields:

```text
segment_id
scene_timestamp
text
language
voice
style
pace
output_file
```

Rules:

- Split narration into natural sentence-level segments.
- Keep each segment short enough for reliable TTS and timing edits.
- For Korean narration, use punctuation deliberately to control pauses.
- Preserve approved wording unless the user asks for polishing.

## Synthesis

Run synthesis with the shared tool venv:

```powershell
<SKILL_DIR>\.tool-env\supertonic\.venv\Scripts\python.exe <SKILL_DIR>\scripts\supertonic_narration.py --segments narration_segments.json
```

For a quick single-text smoke test:

```powershell
<SKILL_DIR>\.tool-env\supertonic\.venv\Scripts\python.exe <SKILL_DIR>\scripts\supertonic_narration.py --text "Test narration." --voice F1 --output assets\audio\narration\test.wav
```

After segment generation, concatenate or time-align segment WAV files into:

```text
assets/audio/narration/narration.wav
```

Do not fake generated narration. If TTS is unavailable and cannot be installed, ask the user to provide narration audio or approve a no-narration version.

## Mixing Guidance

Preferred final audio layout:

- Narration centered and clear.
- BGM lowered under narration, usually around 12-22 percent volume before tuning.
- Short fades at segment boundaries.
- No music peaks competing with speech.

Example mix:

```powershell
ffmpeg -i silent.mp4 -i assets\audio\narration\narration.wav -i assets\audio\bgm\bgm.mp3 -filter_complex "[2:a]volume=0.16[bgm];[1:a][bgm]amix=inputs=2:duration=longest:dropout_transition=1[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k exports\final.mp4
```

Always verify final streams with `ffprobe`.

## Source Notes

- Supertonic 2 Hugging Face model card: https://huggingface.co/Supertone/supertonic-2
- Supertone API TTS endpoint: https://docs.supertoneapi.com/en/api-reference/endpoints/text-to-speech

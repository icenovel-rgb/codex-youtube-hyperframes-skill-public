# Audio Workflow

Use this reference during phase 4.

Keep audio generators and dependency installs outside each video project. The project should contain only prompts, logs, generated audio, mixes, and final render inputs. Reuse shared tool environments where available.

## Preferred Free Automation: ComfyUI ACE-Step 1.5

If a ComfyUI server is available and contains ACE-Step 1.5 audio nodes, prefer this path for free/local background music automation.

Set `<COMFYUI_SERVER_URL>` to your own ComfyUI base URL. A compatible server
should look roughly like this:

```text
Base URL: <COMFYUI_SERVER_URL>
ComfyUI version: 0.16.0 or newer
Installed checkpoint match: ace_step_v1_3.5b.safetensors
Detected nodes: ACEStepGen, TextEncodeAceStepAudio1.5, EmptyAceStep1.5LatentAudio, SaveAudio, SaveAudioMP3, LoadAudio
```

Before using this path in a future session, re-check the server because nodes and models can change:

```powershell
Invoke-RestMethod -Uri '<COMFYUI_SERVER_URL>/system_stats' -Method Get
Invoke-RestMethod -Uri '<COMFYUI_SERVER_URL>/models/checkpoints' -Method Get
Invoke-RestMethod -Uri '<COMFYUI_SERVER_URL>/object_info/ACEStepGen' -Method Get
Invoke-RestMethod -Uri '<COMFYUI_SERVER_URL>/object_info/SaveAudioMP3' -Method Get
```


### Bundled Workflow And Helper

This skill bundles the user's working split workflow here:

```text
assets/audio_ace_step_1_5_split.json
```

Use this helper to patch and optionally submit it:

```powershell
node <SKILL_DIR>\scripts\comfy_ace_step_bgm.js --prompt "Instrumental warm YouTube background music, no vocals, no copyrighted melody" --duration 30 --bpm 90 --prefix audio/youtube_bgm
```

Use `--dry-run` first when changing the workflow or node IDs. The helper patches:

- Node `94`: `TextEncodeAceStepAudio1.5` prompt/tags, lyrics, seed, BPM, duration, language, keyscale.
- Node `98`: `EmptyAceStep1.5LatentAudio` seconds.
- Node `107`: `SaveAudioMP3` filename prefix.
- Node `3`: `KSampler` seed.
### ComfyUI API Pattern

ComfyUI workflows can be run through the server API. The important route is `POST /prompt`, which validates a prompt workflow and adds it to the execution queue. Use `GET /history/{prompt_id}` to retrieve outputs after completion. Use `/ws` only when live progress is needed.

Do not submit the normal UI workflow JSON if it fails validation. Export or save the workflow in API format from ComfyUI Dev Mode, then replace only the prompt, duration, BPM, seed, filename prefix, and other known input fields.

Recommended automation flow:

1. Create or load a working ACE-Step 1.5 workflow in ComfyUI.
2. Save it in API format as a reusable JSON workflow.
3. Patch the JSON fields for:
   - music prompt/tags
   - lyrics, usually empty for instrumental BGM
   - duration
   - BPM
   - language
   - seed
   - output filename prefix
4. Submit the patched workflow to `POST /prompt`.
5. Poll `GET /history/{prompt_id}` or listen on `/ws` until complete.
6. Download or locate the generated audio from ComfyUI output.
7. Use the generated audio file in the Hyperframes/ffmpeg final render.

### Prompt Defaults For YouTube BGM

For background music under narration, prefer instrumental prompts:

```text
Instrumental background music for a YouTube video.
Mood: calm, trustworthy, warm, lightly uplifting.
Genre: soft cinematic ambient, light acoustic, gentle piano and subtle pads.
Tempo: 80-95 BPM.
Structure: short clean intro, steady middle bed, soft resolved ending.
Use case: background under Korean narration, leave space for speech.
Avoid: vocals, copyrighted melody, famous-artist imitation, harsh drums, sudden drops, busy lead instruments.
```

For senior-targeted long-form content, keep the music quiet, warm, and steady. Avoid dense percussion, aggressive bass, and fast melodic movement.

## Manual Background Music Path

Use this path when ComfyUI audio generation is unavailable, the user wants to choose the music manually, or the user does not want to spend local GPU time.

Create a prompt the user can paste into a music-generation tool:

```text
Instrumental background music for a [duration] YouTube video.
Mood: [mood]
Genre: [genre]
Tempo: [BPM or energy]
Instrumentation: [instruments]
Structure: [intro/build/resolve]
Use case: background under narration, leave space for speech.
Avoid: vocals, copyrighted melody, famous-artist imitation, harsh transients, sudden loud drops.
Output: MP3 or WAV, [duration], clean ending or loopable tail.
```

Ask the user to provide the generated audio file path. Do not render the final video until the file exists, unless the user asks for a silent version.

## Optional Paid API Path

Only use a paid music API when:

- The user explicitly requests paid/API audio generation.
- A credential is available.
- The provider's usage terms fit the intended YouTube/commercial use.

As of May 17, 2026, ElevenLabs documents Eleven Music for background music and media soundtracks, with Music API access available for paid subscribers. Check current docs before implementation because pricing, access, and terms can change.

OpenAI audio APIs are useful for speech, voiceover, transcription, and realtime audio workflows, but do not treat them as a dedicated background music generator unless current official docs provide that capability.

Avoid unofficial music APIs unless the user accepts the legal and reliability risk. Do not imitate living artists, copyrighted melodies, or recognizable songs.

## Audio Integration

Normalize or mix audio after the silent render when needed:

```powershell
ffmpeg -i silent.mp4 -i bgm.mp3 -filter_complex "[1:a]volume=0.18[a]" -map 0:v -map "[a]" -c:v copy -shortest final.mp4
```

For narration plus BGM, duck the BGM under speech instead of using a constant loud music bed.

Always verify final streams with `ffprobe`.

## Source Notes

- ComfyUI server routes: https://docs.comfy.org/development/comfyui-server/comms_routes
- ComfyUI ACE-Step 1.5 guide: https://docs.comfy.org/ja/tutorials/audio/ace-step/ace-step-v1-5
- ElevenLabs Music documentation: https://elevenlabs.io/docs/eleven-creative/products/music
- OpenAI Audio API reference: https://platform.openai.com/docs/api-reference/audio

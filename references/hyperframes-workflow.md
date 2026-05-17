# Hyperframes Workflow

Use this reference during phase 5.

## Project Setup

If starting from scratch in the current workspace:

```powershell
npx.cmd hyperframes init <project-name> --example blank --skip-skills
```

Then work inside the project directory. Keep generated images, logos, audio, and screenshots under predictable folders:

```text
assets/
audio/
screenshots/
```

## Composition Pattern

Create a composition HTML file such as `index.html` or `index-en.html` with:

- A fixed stage matching the target aspect ratio.
- CSS custom properties for palette, safe-area margins, and timing constants.
- Asset references relative to the composition file.
- Text blocks with bounded width, explicit line-height, and no viewport-scaled font formulas.
- Animation driven by Hyperframes-compatible data attributes or deterministic JavaScript timing.

Short-form default structure:

```text
0.0-2.5s hook
2.5-6.0s problem or product reveal
6.0-10.0s proof/benefits
10.0-14.0s CTA/end card
```

Long-form default structure:

```text
intro hook
chapter sections
recap or proof moment
CTA or closing summary
```

## Snapshot QA

Capture multiple timestamps before rendering:

```powershell
npx.cmd hyperframes snapshot --composition index.html --at 1,5,8,11.5
```

For long-form videos, choose timestamps from each chapter or major visual transition.

Inspect screenshots manually. Fix these issues before rendering:

- Blank or partially loaded frames.
- Cropped subjects or logos.
- Text outside safe area.
- Low contrast captions.
- Timing that shows awkward in-between states.

## Render

Render standard YouTube preview output:

```powershell
npx.cmd hyperframes render --output silent.mp4 --fps 30 --quality standard
```

If rendering fails or the local browser is unstable, retry with one worker:

```powershell
npx.cmd hyperframes render --output silent.mp4 --fps 30 --quality standard --workers 1
```

## Add Audio

If Hyperframes did not include audio directly, mux audio with `ffmpeg`:

```powershell
ffmpeg -i silent.mp4 -i audio\bgm.mp3 -map 0:v -map 1:a -c:v copy -shortest final.mp4
```

Use filters for volume adjustment or ducking when narration exists.

## Video Verification

Use `ffprobe` to confirm duration, dimensions, codec, and audio/video streams:

```powershell
ffprobe -v error -show_entries format=duration -show_entries stream=index,codec_type,codec_name,width,height,duration -of default=noprint_wrappers=1 final.mp4
```

## Completion Checklist

- Composition file exists and references local assets correctly.
- Snapshot frames have been inspected and are not blank.
- MP4 was rendered.
- Final MP4 includes audio, unless silent output was requested.
- `ffprobe` confirms expected duration and stream metadata.
- Final response includes the MP4 path and important caveats.

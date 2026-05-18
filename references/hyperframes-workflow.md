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
- UTF-8 encoded Korean/English captions written as real HTML text. Do not copy text from a mojibake terminal view.
- Korean font family first, such as `"Noto Sans KR"`, plus only renderer-supported fallback fonts unless a local `@font-face` is provided.
- Animation driven by Hyperframes-compatible data attributes or deterministic JavaScript timing.

Follow `brief/style_brief.md` for caption and motion choices. If that file is missing, create a compact default before building:

```text
caption_policy:
caption_position:
caption_size:
max_chars_per_line:
animation_intensity:
image_style:
```

Caption policy guidance:

- Full narration captions: use for Shorts, accessibility, language learning, or when narration carries the story. Keep lines short and time them tightly.
- Condensed captions: use for calm explainers, senior audiences, premium product videos, or long-form content where full captions would clutter the screen.
- Keywords only: use for strong visual storytelling, ads, or cinematic videos.
- No captions: use only when the user asks or the visuals are self-explanatory and narration is not essential.

Caption layout guidance:

- Bottom safe-area is the default for Shorts and narration-heavy videos.
- Center emphasis is reserved for hooks, scene titles, and short punchlines.
- Top labels work for categories, steps, or chapter markers.
- Keep Korean lines especially short; avoid covering faces, products, logos, and CTA elements.

Animation intensity guidance:

- High: kinetic type, frequent scale/position changes, rapid transitions, layered parallax. Use for energetic Shorts and youth/trend content.
- Medium: subtle zooms, clean wipes, occasional emphasis text, controlled transitions. Use as the default.
- Low: slow pushes, fades, stable captions, minimal movement. Use for senior, medical, financial, trust-heavy, or long-form content.
- Static/minimal: almost no motion except simple cuts/fades. Use when clarity or legal/compliance readability matters most.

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
- Captions that are too large, too small, too dense, or inconsistent with the selected caption policy.
- Motion that is more intense or less readable than the selected animation intensity.
- Mojibake or broken Korean/English captions, including replacement glyphs, stray `?/div>`, or unreadable CJK-looking garbage.
- Timing that shows awkward in-between states.

If Korean captions are broken:

1. Stop before rendering the MP4.
2. Rewrite the composition HTML as a UTF-8 file, preserving the Hyperframes root attributes and timeline registration.
3. Replace corrupted caption markup with short, plain Korean strings directly in HTML.
4. Avoid relying on PowerShell console output to judge encoding; verify through Hyperframes snapshots.
5. Recapture the same representative timestamps and inspect the fixed frames before rendering.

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
- Korean/English captions are readable in snapshots and do not show mojibake.
- MP4 was rendered.
- Final MP4 includes audio, unless silent output was requested.
- `ffprobe` confirms expected duration and stream metadata.
- Final response includes the MP4 path and important caveats.

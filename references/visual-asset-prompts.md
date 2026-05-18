# Visual Asset Prompts

Use this reference during phase 3.

## Prompt Shape

Write prompts that specify:

- Subject and action.
- Camera angle and framing.
- Intended video role: hook, product reveal, proof, CTA, background, texture, cutout.
- Aspect ratio or transparent background need.
- Chosen image generation style from `brief/style_brief.md`.
- Lighting, material, and style.
- Text-free output unless the text must be part of the image.

Example:

```text
A premium close-up product hero image of [product], photographed on a clean studio set, strong rim light, realistic materials, space on the left for Korean title text, no text, no watermark, 16:9.
```

## Asset Manifest

Maintain a compact manifest after generation:

```text
filename:
scene/timestamp:
prompt summary:
aspect/crop:
status:
```

## Asset Types

Use full-bleed scene images for emotional hooks and backgrounds. Use transparent-background cutouts for products, mascots, ingredients, icons, or overlays. Use texture images sparingly for subtle motion layers.

## Consistency

For multi-scene videos, keep a consistent palette, lens style, and lighting direction across generated images. Reuse the same reference image or description language when continuity matters.

Carry the approved image style across every scene unless the scenario intentionally changes style for a transition or contrast moment. Avoid mixing photo-real, 3D, anime, and illustration styles in one video by accident.

## Editing Existing Images

When the user provides a product, logo, person, or brand asset, preserve identity. Use image editing only for requested background replacement, color/tone changes, cleanup, or creating derivative scenes.

## Practical Constraints

- Avoid baked-in captions in generated images; compose typography in HTML/CSS.
- Generate higher-resolution assets than the final stage when possible to support motion crops.
- Keep filenames descriptive: `hero-product.png`, `scene-proof-bg.png`, `cta-packshot.png`.
- Verify generated images are readable at the final video crop before animating them.


## Final Video Image Policy

Final videos must use individual scene images, not a cropped storyboard sheet.

Allowed storyboard use:

- Fast concept preview.
- Mood or continuity reference.
- Pipeline smoke test only when the user explicitly accepts rough quality.

Disallowed by default:

- Cropping a storyboard grid into final video scenes.
- Leaving panel numbers, grid borders, storyboard titles, or baked captions in the final video.
- Using low-resolution panel crops as final assets.

Before final image generation, prepare a prompt table:

```text
scene:
timestamp:
visual purpose:
image style:
prompt:
negative constraints:
aspect ratio:
continuity notes:
output filename:
```

Batch policy:

- Shorts under 30 seconds: generate all scene images if there are 4 or fewer; otherwise batch 3-4 at a time.
- Videos over 30 seconds: batch 3-4 scenes at a time and pause for review.
- Long-form videos: generate by chapter, then pause for review.

Quality checks per generated scene image:

- Correct aspect ratio and enough resolution for the final stage.
- No visible storyboard panel numbering or borders.
- No baked Korean captions unless explicitly requested.
- Main subject is not cropped awkwardly after Hyperframes framing.
- Visual continuity matches neighboring scenes.

## Image Generation Recovery

The image generation tool may return an empty assistant message even when the image was successfully saved. Treat this as a recoverable state, not as a failed generation.

After every image generation call:

1. Inspect the generated image directory:

```powershell
Get-ChildItem -Path "<CODEX_IMAGE_OUTPUT_DIR>" -Recurse -Filter "*.png" | Sort-Object LastWriteTime -Descending | Select-Object FullName,Length,LastWriteTime -First 5
```

2. Identify images created after the generation request timestamp.
3. View the latest candidate before using it when quality matters.
4. Copy/register the selected image into the active project with `scripts/register_asset.js`.
5. Update `assets/asset_manifest.json` and continue the pipeline.

Do not re-run image generation immediately just because the tool response is blank. First check the generated image folder to avoid duplicate images and wasted credits/time.

For long videos, generate by scene or chapter batch and register each selected image into:

```text
assets/images/generated/scene-###/
assets/images/approved/
```

If a generation is truly missing after folder inspection, retry once with a simpler prompt and log the failure in `logs/`.

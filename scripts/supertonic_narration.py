import argparse
import json
import os
import wave
from pathlib import Path

from supertonic import TTS


def parse_args():
    p = argparse.ArgumentParser(description="Synthesize narration segments with local Supertonic 2.")
    p.add_argument("--segments", help="Path to narration_segments.json")
    p.add_argument("--out-dir", default="assets/audio/narration", help="Output directory for WAV files")
    p.add_argument("--voice", default=None, help="Override voice style, e.g. F1 or M1")
    p.add_argument("--text", default=None, help="Synthesize one text string instead of a segments JSON")
    p.add_argument("--output", default=None, help="Output WAV for --text mode")
    return p.parse_args()


def wav_duration(path):
    with wave.open(str(path), "rb") as f:
        return f.getnframes() / float(f.getframerate())


def synthesize_one(tts, text, voice_name, output):
    style = tts.get_voice_style(voice_name=voice_name)
    wav, _metadata = tts.synthesize(text, voice_style=style)
    Path(output).parent.mkdir(parents=True, exist_ok=True)
    tts.save_audio(wav, str(output))
    return wav_duration(output)


def main():
    args = parse_args()
    if args.text is None and args.segments is None:
        raise SystemExit("Provide --text or --segments")

    tts = TTS(auto_download=True)

    if args.text is not None:
        output = args.output or "assets/audio/narration/test.wav"
        voice = args.voice or "F1"
        duration = synthesize_one(tts, args.text, voice, output)
        print(json.dumps({"output_file": output, "duration": duration}, ensure_ascii=False, indent=2))
        return

    with open(args.segments, "r", encoding="utf-8") as f:
        data = json.load(f)

    out_dir = Path(args.out_dir)
    results = []
    for segment in data.get("segments", []):
        voice = args.voice or segment.get("voice") or "F1"
        text = segment["text"]
        output_file = segment.get("output_file") or str(out_dir / f"seg_{segment['segment_id']}.wav")
        if not os.path.isabs(output_file):
            output_file = str(Path(output_file))
        duration = synthesize_one(tts, text, voice, output_file)
        segment["generated_file"] = output_file
        segment["generated_duration"] = duration
        results.append(segment)

    manifest = {"segments": results}
    manifest_path = out_dir / "narration_manifest.json"
    out_dir.mkdir(parents=True, exist_ok=True)
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(json.dumps({"manifest": str(manifest_path), "count": len(results)}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
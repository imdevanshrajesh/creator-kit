
#!/usr/bin/env python3

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path.home() / "MTM-Creator-Kit"


def get_ffprobe():
    executable = shutil.which("ffprobe")
    if not executable:
        raise FileNotFoundError(
            "FFprobe not found. Run scripts/mtm_tools.py."
        )
    return executable


def inspect_media(file_path):
    executable = get_ffprobe()

    command = [
        executable,
        "-v", "error",
        "-show_entries",
        "format=duration,format_name,size,bit_rate:"
        "stream=codec_type,codec_name,width,height,"
        "r_frame_rate,sample_rate,channels",
        "-of", "json",
        str(file_path),
    ]

    result = subprocess.run(
        command,
        capture_output=True,
        text=True,
        timeout=30,
        check=False,
    )

    if result.returncode != 0:
        raise ValueError(result.stderr.strip() or "FFprobe failed.")

    return json.loads(result.stdout)


def validate_media(file_path):
    if not file_path.is_file():
        raise FileNotFoundError(f"File not found: {file_path}")

    if file_path.stat().st_size == 0:
        raise ValueError("File is empty.")

    data = inspect_media(file_path)

    format_data = data.get("format", {})
    streams = data.get("streams", [])

    duration = float(format_data.get("duration", 0))
    size = int(format_data.get("size", 0))

    if duration <= 0:
        raise ValueError("Media duration is invalid.")

    if not streams:
        raise ValueError("No media streams detected.")

    video_streams = [
        stream for stream in streams
        if stream.get("codec_type") == "video"
    ]

    audio_streams = [
        stream for stream in streams
        if stream.get("codec_type") == "audio"
    ]

    print("\nMTM MEDIA REPORT")
    print("=" * 50)
    print(f"File: {file_path.name}")
    print(f"Size: {size / (1024 * 1024):.2f} MB")
    print(f"Duration: {duration:.2f} seconds")
    print(f"Format: {format_data.get('format_name', 'Unknown')}")

    for index, stream in enumerate(video_streams, start=1):
        print(f"\nVIDEO STREAM {index}")
        print(f"Codec: {stream.get('codec_name', 'Unknown')}")
        print(
            f"Resolution: {stream.get('width')}x"
            f"{stream.get('height')}"
        )
        print(f"Frame rate: {stream.get('r_frame_rate')}")

    for index, stream in enumerate(audio_streams, start=1):
        print(f"\nAUDIO STREAM {index}")
        print(f"Codec: {stream.get('codec_name', 'Unknown')}")
        print(f"Sample rate: {stream.get('sample_rate', 'Unknown')}")
        print(f"Channels: {stream.get('channels', 'Unknown')}")

    print("\n" + "=" * 50)

    print("Integrity: FFprobe successfully read the media streams.")
    print("Note: This is a metadata check, not a full decode test.")


def main():
    parser = argparse.ArgumentParser(
        description="Inspect MTM video and audio exports."
    )

    parser.add_argument(
        "file",
        help="Path to the media file.",
    )

    args = parser.parse_args()

    try:
        file_path = Path(args.file).expanduser().resolve()
        validate_media(file_path)

    except (
        FileNotFoundError,
        ValueError,
        json.JSONDecodeError,
        subprocess.TimeoutExpired,
    ) as error:
        print(f"ERROR: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()

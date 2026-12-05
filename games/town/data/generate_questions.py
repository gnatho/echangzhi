"""Generate pre-rendered question clips with Inworld TTS-2.

Set INWORLD_API_KEY to the Basic credential copied from the Inworld portal,
then run: python games/town/data/generate_questions.py

To pass a key without putting it in shell history, use --key-stdin and pipe
the key to this process. Use --force to regenerate existing clips.
"""

import base64
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path


PLACES = [
    ("train-station", "train station"),
    ("hospital", "hospital"),
    ("movie-theater", "movie theater"),
    ("playground", "playground"),
    ("cafe", "café"),
    ("store", "store"),
    ("bus-stop", "bus stop"),
    ("park", "park"),
    ("school", "school"),
    ("swimming-pool", "swimming pool"),
]

HERE = Path(__file__).resolve().parent
AUDIO_DIR = HERE / "audio"
API_KEY = os.environ.get("INWORLD_API_KEY")
FORCE = "--force" in sys.argv


def get_api_key():
    if "--key-stdin" in sys.argv:
        return sys.stdin.read().strip()
    return API_KEY


def synthesize(question, api_key):
    body = json.dumps({
        "text": question,
        "voiceId": "Nate",
        "modelId": "inworld-tts-2",
        "language": "en-US",
        "speakingRate": 0.9,
        "audioConfig": {
            "audioEncoding": "MP3",
            "sampleRateHertz": 22050,
        },
        "deliveryMode": "STABLE",
        "applyTextNormalization": "ON",
    }).encode("utf-8")
    request = urllib.request.Request(
        "https://api.inworld.ai/tts/v1/voice",
        data=body,
        headers={
            "Authorization": "Basic " + api_key,
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            result = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Inworld returned HTTP {error.code}: {detail}") from None
    except urllib.error.URLError as error:
        raise RuntimeError(f"Could not connect to Inworld: {error.reason}") from None

    audio = result.get("audioContent")
    if not audio:
        raise RuntimeError("Inworld response did not contain audioContent.")
    return base64.b64decode(audio, validate=True)


def main():
    api_key = get_api_key()
    if not api_key:
        sys.exit("Set INWORLD_API_KEY or pass the key through stdin with --key-stdin.")

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    manifest = []
    for place_id, name in PLACES:
        question = f"Does your town have a {name}?"
        output = AUDIO_DIR / f"{place_id}.mp3"
        if output.exists() and not FORCE:
            print(f"Keeping {output.name}")
        else:
            try:
                output.write_bytes(synthesize(question, api_key))
            except (RuntimeError, ValueError) as error:
                sys.exit(str(error))
            print(f"Generated {output.name}")
        manifest.append({
            "id": place_id,
            "place": name,
            "text": question,
            "audio": f"audio/{place_id}.mp3",
        })

    (HERE / "questions.json").write_text(
        json.dumps({
            "provider": "Inworld",
            "model": "inworld-tts-2",
            "voice": "Nate",
            "language": "en-US",
            "speakingRate": 0.9,
            "deliveryMode": "STABLE",
            "audioEncoding": "MP3",
            "sampleRateHertz": 22050,
            "questions": manifest,
        }, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {HERE / 'questions.json'}")


if __name__ == "__main__":
    main()

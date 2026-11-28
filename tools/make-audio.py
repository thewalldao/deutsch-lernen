"""Tạo file âm thanh tiếng Đức (MP3) cho mọi từ/câu trong app, chạy offline.

Cần: pip install piper-tts, ffmpeg, và một giọng Piper tiếng Đức, ví dụ:
  https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-de-thorsten-low.tar.gz

Dùng:
  node tools/audio-texts.js > texts.tsv
  python3 tools/make-audio.py texts.tsv path/to/de-thorsten-low.onnx audio/de [--force]
Chỉ tạo file còn thiếu, nên chạy lại sau khi thêm bài mới là đủ. --force: tạo lại tất cả.
"""
import subprocess
import sys
import unicodedata
import tempfile
import wave
from pathlib import Path

from piper import PiperVoice

tsv, model, out = sys.argv[1], sys.argv[2], Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
voice = PiperVoice.load(model)

# espeak trả "ç" (âm ch trong "ich") ở dạng tách rời "c" + dấu móc, mà giọng Piper không có
# dấu móc rời nên bỏ mất, "ich" thành "ick". Ghép lại thành ký tự liền (NFC) trước khi đọc.
_phonemize = voice.phonemize
def _phonemize_nfc(text):
    return [list(unicodedata.normalize("NFC", "".join(ph))) for ph in _phonemize(text)]
voice.phonemize = _phonemize_nfc

if "--force" in sys.argv:
    for f in out.glob("*.mp3"):
        f.unlink()
made = 0
for line in Path(tsv).read_text(encoding="utf-8").splitlines():
    fid, text = line.split("\t", 1)
    mp3 = out / f"{fid}.mp3"
    if mp3.exists():
        continue
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        with wave.open(tmp.name, "wb") as w:
            voice.synthesize_wav(text, w)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name,
             "-af", "silenceremove=start_periods=1:start_threshold=-50dB,apad=pad_dur=0.15",
             "-ac", "1", "-b:a", "48k", str(mp3)],
            check=True,
        )
    made += 1
print(f"Đã tạo {made} file trong {out}")

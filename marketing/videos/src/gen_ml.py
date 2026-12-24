"""
Speaks the Malayalam voiceover lines in a cloned voice with IndicF5 (ai4bharat/IndicF5).

  ~/.local/share/indicf5/venv/bin/python gen_ml.py ../voice/reference/narration.wav ../voice/reference/narration.txt ../voice/lines-ml.txt ../voice/ml [id ...]

The reference clip must be a voice you own or may use, and its text file must say exactly what the clip says.
The model is gated: accept its terms on its Hugging Face page and run `hf auth login` once before the first use.
"""
import sys, os
import numpy as np, soundfile as sf, torch
from transformers import AutoModel
import torchaudio

def _load(path, *args, **kwargs):  # recent torchaudio wants an extra decoder package; plain file reading is enough here
    data, sr = sf.read(str(path), dtype="float32", always_2d=True)
    return torch.from_numpy(data.T.copy()), sr
torchaudio.load = _load

ref_audio, ref_text_file, lines_file, out_dir, *only = sys.argv[1:]
ref_text = open(ref_text_file, encoding="utf-8").read().strip()
lines = [l.strip().split("|", 1) for l in open(lines_file, encoding="utf-8") if "|" in l]
os.makedirs(out_dir, exist_ok=True)

model = AutoModel.from_pretrained("ai4bharat/IndicF5", trust_remote_code=True)
device = "mps" if torch.backends.mps.is_available() else "cpu"
try:
    model = model.to(device)
except Exception as e:  # fall back to the processor if the graphics chip cannot run it
    print("using cpu:", e); device = "cpu"

for name, text in lines:
    if only and name not in only:
        continue
    audio = model(text, ref_audio_path=ref_audio, ref_text=ref_text)
    audio = np.asarray(audio)
    if audio.dtype == np.int16:
        audio = audio.astype(np.float32) / 32768.0
    sf.write(os.path.join(out_dir, name + ".raw.wav"), audio.astype(np.float32), 24000)
    print(name, round(len(audio) / 24000, 2), "s", flush=True)

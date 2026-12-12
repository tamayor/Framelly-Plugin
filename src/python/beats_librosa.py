"""Beat grid and drum hits of a WAV with librosa (github.com/librosa/librosa, ISC licence).

Run by src/main/media-analysis.js (findBeats, engine 'librosa') with the speech engine's Python:
    python beats_librosa.py <wav> <minBpm> <maxBpm>
Prints one JSON line: {tempoBpm, confidence, beats: [{t, strength}], onsets: [{t, strength}]}; times in seconds from
the start of the WAV, strength 0..1 (onset strength at that moment over the loudest hits). confidence is the pulse
clarity: the detrended onset envelope's autocorrelation at the beat period over its energy (the same measure the
ffmpeg engine gates on), so speech and free-time music come out low.
"""
import json
import sys

import numpy as np
import librosa
import scipy.stats

HOP = 512


def main():
    wav, min_bpm, max_bpm = sys.argv[1], float(sys.argv[2] or 60), float(sys.argv[3] or 200)
    y, sr = librosa.load(wav, sr=22050, mono=True)
    if len(y) < sr * 4:
        print(json.dumps({"tempoBpm": None, "confidence": 0, "beats": [], "onsets": [], "why": "too short to measure (needs 4 s or more)"}))
        return
    env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=HOP, aggregate=np.median)
    if not np.any(env > 0):
        print(json.dumps({"tempoBpm": None, "confidence": 0, "beats": [], "onsets": [], "why": "no onsets (silence?)"}))
        return
    fps = sr / HOP
    prior = scipy.stats.uniform(min_bpm, max(1.0, max_bpm - min_bpm))
    tempo = float(np.atleast_1d(librosa.feature.tempo(onset_envelope=env, sr=sr, hop_length=HOP, prior=prior))[0])
    _, beat_frames = librosa.beat.beat_track(onset_envelope=env, sr=sr, hop_length=HOP, bpm=tempo, tightness=100, units="frames")

    # pulse clarity at the beat period
    w = max(1, int(round(0.25 * fps)))
    trend = np.convolve(env, np.ones(2 * w + 1) / (2 * w + 1), mode="same")
    d = np.maximum(0.0, env - trend)
    e0 = float(np.dot(d, d))
    lag = int(round(fps * 60.0 / tempo)) if tempo > 0 else 0
    confidence = float(np.dot(d[:-lag], d[lag:]) / e0) if e0 > 0 and 0 < lag < len(d) else 0.0

    top = float(np.percentile(env, 99)) or 1.0
    strength = lambda f: round(min(1.0, float(env[min(len(env) - 1, int(f))]) / top), 3)
    times = librosa.frames_to_time(beat_frames, sr=sr, hop_length=HOP)
    beats = [{"t": round(float(t), 3), "strength": strength(f)} for t, f in zip(times, beat_frames)]
    on_frames = librosa.onset.onset_detect(onset_envelope=env, sr=sr, hop_length=HOP, backtrack=False, units="frames")
    on_times = librosa.frames_to_time(on_frames, sr=sr, hop_length=HOP)
    onsets = [{"t": round(float(t), 3), "strength": strength(f)} for t, f in zip(on_times, on_frames)]
    print(json.dumps({"tempoBpm": round(tempo, 1), "period": round(60.0 / tempo, 3) if tempo > 0 else None,
                      "confidence": round(min(1.0, max(0.0, confidence)), 3), "beats": beats, "onsets": onsets}))


if __name__ == "__main__":
    main()

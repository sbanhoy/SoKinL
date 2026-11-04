import math
import struct
import wave

sample_rate = 44100
duration = 15.0
num_samples = int(sample_rate * duration)
bpm = 132.0
beat_dur = 60.0 / bpm

# Funky upbeat groove in F Major / D Minor pentatonic (D, F, G, A, C, D)
bass_riff = [146.83, 146.83, 174.61, 196.00, 220.00, 196.00, 174.61, 130.81]
chord_freqs = [
    [293.66, 349.23, 440.00, 523.25], # Dm7
    [349.23, 440.00, 523.25, 659.25], # Fmaj7
    [392.00, 493.88, 587.33, 698.46], # G7
    [440.00, 523.25, 659.25, 783.99], # Am7
]

# Scene cut timestamps for SFX impacts (can pop, liquid pour, ice clink, stomp, slam)
cut_times = [0.0, 1.4, 2.2, 5.2, 8.2, 11.2, 11.7, 12.2, 12.8]

with wave.open("energetic_beat.wav", "w") as wav_file:
    wav_file.setnchannels(2)
    wav_file.setsampwidth(2)
    wav_file.setframerate(sample_rate)

    frames = bytearray()
    for i in range(num_samples):
        t = i / sample_rate
        beat_idx = int(t / beat_dur)
        beat_pos = (t % beat_dur) / beat_dur
        sixteenth_idx = int(t / (beat_dur / 4.0))
        sixteenth_pos = (t % (beat_dur / 4.0)) / (beat_dur / 4.0)

        #Intro (0 - 1.4s): Ticking clock & heartbeat build-up before "BẬT NẮP!"
        if t < 1.4:
            tick_env = math.exp(- (t % 0.35) * 45.0)
            tick = math.sin(2.0 * math.pi * 1200.0 * t) * tick_env * 0.45
            sub_drop = math.sin(2.0 * math.pi * (90.0 - t * 30.0) * t) * 0.4
            sig_l = tick + sub_drop
            sig_r = tick + sub_drop
        else:
            # Full Energetic Funk-Pop Groove after 1.4s ("BẬT NẮP!")
            # 1. Punchy Acoustic-Style Kick
            kick_freq = 150.0 * math.exp(-beat_pos * 32.0) + 52.0
            kick_env = math.exp(-beat_pos * 8.5)
            kick = math.sin(2.0 * math.pi * kick_freq * (t % beat_dur)) * kick_env * 0.58

            # 2. Crisp Snare / Clap on beats 2 and 4
            snare = 0.0
            if beat_idx % 2 == 1:
                snare_env = math.exp(-beat_pos * 18.0)
                noise = math.sin(i * 12.9898) * math.cos(i * 78.233) * math.sin(i * 43.123)
                snare_body = math.sin(2.0 * math.pi * 185.0 * (t % beat_dur)) * math.exp(-beat_pos * 25.0)
                snare = (noise * 0.7 + snare_body * 0.5) * snare_env * 0.42

            # 3. 16th-note Funk Hi-Hat
            hat_env = math.exp(-sixteenth_pos * 40.0)
            hat_amp = 0.16 if sixteenth_idx % 2 == 0 else 0.09
            hat = (math.sin(i * 91.7) * math.cos(i * 37.3)) * hat_env * hat_amp

            # 4. Slap Bass Groove
            eighth_idx = int(t / (beat_dur / 2.0))
            eighth_pos = (t % (beat_dur / 2.0)) / (beat_dur / 2.0)
            bfreq = bass_riff[eighth_idx % len(bass_riff)]
            b_env = math.exp(-eighth_pos * 4.5)
            bass = math.tanh(math.sin(2.0 * math.pi * bfreq * t) * 2.5 + 0.35 * math.sin(4.0 * math.pi * bfreq * t)) * b_env * 0.28

            # 5. Warm Brass / Rhodes Stabs on off-beats
            chord = chord_freqs[(beat_idx // 2) % len(chord_freqs)]
            stab_env = math.exp(-eighth_pos * 7.0) if (eighth_idx % 3 != 0) else 0.0
            stab_l = sum(math.sin(2.0 * math.pi * f * t) for f in chord) * 0.06 * stab_env
            stab_r = sum(math.sin(2.0 * math.pi * (f * 1.002) * t + 0.3) for f in chord) * 0.06 * stab_env

            sig_l = kick + snare + hat + bass + stab_l
            sig_r = kick + snare + hat + bass + stab_r

        # SFX Impacts on Scene Cuts (Can Pop at 1.4s, Ice Clinks at 5.2s, Stomps at 11.2s+)
        sfx = 0.0
        for ct_time in cut_times:
            dt = t - ct_time
            if 0.0 <= dt < 0.25:
                # Crisp pop / transient impact
                pop_freq = 480.0 * math.exp(-dt * 22.0) + 80.0
                sfx += math.sin(2.0 * math.pi * pop_freq * dt) * math.exp(-dt * 14.0) * 0.45

        # Ice clink & stir shimmer in Scene 3 (5.2s - 6.5s)
        if 5.25 <= t <= 6.2:
            for clink_t in [5.3, 5.55, 5.8, 6.0]:
                dt = t - clink_t
                if 0.0 <= dt < 0.12:
                    sfx += math.sin(2.0 * math.pi * 2450.0 * dt) * math.exp(-dt * 35.0) * 0.25

        master = 1.0
        if t > 14.5:
            master = max(0.0, (15.0 - t) / 0.5)

        left = max(-0.98, min(0.98, (sig_l + sfx) * master))
        right = max(-0.98, min(0.98, (sig_r + sfx) * master))
        frames.extend(struct.pack("<hh", int(left * 32767), int(right * 32767)))

    wav_file.writeframes(frames)
print("Generated v2 funk-pop energetic_beat.wav")

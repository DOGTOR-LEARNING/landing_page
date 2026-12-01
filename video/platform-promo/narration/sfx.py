# 合成少量音效（不用外部素材）：滑鼠點擊、章節轉場的輕柔風聲、預約成功的提示音
import numpy as np, wave
SR = 48000
def save(name, x):
    x = np.clip(x, -1, 1); y = (x * 32767).astype(np.int16)
    with wave.open(f'public/sfx/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
rng = np.random.default_rng(3)
t = lambda d: np.arange(int(SR * d)) / SR
# 點擊：按下與放開兩個短促的高頻瞬音
def tick(d=0.012, f=3200, amp=0.6):
    tt = t(d); n = rng.normal(0, 1, tt.size)
    return amp * (0.5 * n + np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 420)
c = np.zeros(int(SR * 0.12)); a = tick(); b = tick(amp=0.35, f=2600)
c[:a.size] += a; c[int(SR * 0.055):int(SR * 0.055) + b.size] += b
save('click', c * 0.8)
# 轉場：濾波白噪音由低到高再淡出
d = 0.55; tt = t(d); n = rng.normal(0, 1, tt.size)
env = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2
out = np.zeros_like(n); y = 0.0
for i in range(n.size):  # 簡單的一階低通，截止頻率隨時間上升
    fc = 300 + 3500 * (tt[i] / d); k = 1 - np.exp(-2 * np.pi * fc / SR); y += k * (n[i] - y); out[i] = y
save('whoosh', out * env * 0.5)
# 提示音：柔和的兩聲鐘音
def bell(f, d=0.6): tt = t(d); return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt * 7)
x = np.zeros(int(SR * 0.8)); b1 = bell(1046.5); b2 = bell(1568)
x[:b1.size] += b1; x[int(SR * 0.09):int(SR * 0.09) + b2.size] += b2[: x.size - int(SR * 0.09)]
save('ding', x * 0.25)
print('ok')

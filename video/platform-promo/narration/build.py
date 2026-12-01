# 依 clips.json 剪出口白：每句保留最後一次成功的版本，前後留一點呼吸。
# 產出：public/narration/talk.mp4（臉部方形畫面＋處理過的聲音）、src/data/narration.json（時間軸與字幕）、out/subtitles.srt
import json, re, subprocess, sys
SRC = '/Users/guanyuchen/Downloads/IMG_9045.MOV'
ASR = sys.argv[1]
SEG_MODEL = '/private/tmp/claude-501/-Users-guanyuchen-landing-page/2f39a247-4530-41a3-b387-fe53cdd7dc2b/scratchpad/models/selfie_multiclass.tflite'
DF_PY = '/private/tmp/claude-501/-Users-guanyuchen-landing-page/2f39a247-4530-41a3-b387-fe53cdd7dc2b/scratchpad/dfenv/bin/python'
clips = json.load(open('narration/clips.json'))
words = [w for s in json.load(open(ASR))['segments'] for w in s['words']]

def prev_end(t):
    e = [w['end'] for w in words if w['end'] <= t + 0.01]
    return max(e) if e else 0
def next_start(t):
    s = [w['start'] for w in words if w['start'] >= t - 0.01]
    return min(s) if s else t + 2

out, t = [], 0.0
for c in clips:
    pre = max(0.04, min(0.18, c['s'] - prev_end(c['s'] - 0.02) - 0.04))
    post = max(0.08, min(c.get('post_max', 0.40), next_start(c['e'] + 0.02) - c['e'] - 0.06))  # post_max：個別句子後面要多留的空白
    s, e = c['s'] - pre, c['e'] + post
    # 這句的逐字時間（ASR 每個字平均分配詞的時間）
    chars = []
    for w in words:
        if w['start'] >= c['s'] - 0.05 and w['end'] <= c['e'] + 0.05:
            txt = re.sub(r'[\s，。,.？?！!：:、；;「」]', '', w['word'])
            n = max(1, len(txt))
            for k in range(n):
                chars.append(w['start'] + (w['end'] - w['start']) * k / n)
    # 字幕斷點寫在 clips.json 的 sub（以 | 分隔）
    merged = c['sub'].split('|')
    clean = lambda x: re.sub(r'[\s，。,.？?！!：:、；;「」]', '', x)
    total = sum(len(clean(x)) for x in merged) or 1
    cues, acc = [], 0
    for i, ch in enumerate(merged):
        a = acc / total; acc += len(clean(ch)); b = acc / total
        ta = chars[min(len(chars) - 1, int(a * len(chars)))] if chars else c['s'] + a * (c['e'] - c['s'])
        tb = chars[min(len(chars) - 1, int(b * len(chars)) - 1)] + 0.25 if chars and b < 1 else c['e']
        txt = ch.strip().rstrip('，。、；')
        cues.append({'from': round(t + (ta - s) if i else t + pre, 3), 'to': round(t + (tb - s) if b < 1 else t + (c['e'] - s) + 0.15, 3), 'text': txt})
    for i in range(len(cues) - 1):
        cues[i]['to'] = min(cues[i]['to'], round(cues[i + 1]['from'] - 0.04, 3))
    out.append({'id': c['id'], 'src': [round(s, 3), round(e, 3)], 'from': round(t, 3), 'to': round(t + e - s, 3), 'text': c['t'], 'cues': cues})
    t += e - s

json.dump({'duration': round(t, 3), 'clips': out}, open('src/data/narration.json', 'w'), ensure_ascii=False, indent=1)

def ts(x):
    h, m = divmod(x, 3600); m, s = divmod(m, 60)
    return f'{int(h):02d}:{int(m):02d}:{s:06.3f}'.replace('.', ',')
n = 1
with open('out/subtitles.srt', 'w') as f:
    for c in out:
        for q in c['cues']:
            f.write(f"{n}\n{ts(q['from'])} --> {ts(q['to'])}\n{q['text']}\n\n"); n += 1

# ffmpeg：一次解碼，逐段裁切後串接
# 原片是 iPhone HLG：先把 BT.2020 色域轉回 BT.709，再壓低亮部、收一點伽瑪，避免臉過曝
V = ("colorspace=all=bt709:iall=bt2020:itrc=bt709:format=yuv420p,crop=960:960:60:380,scale=720:720:flags=lanczos,"
     "eq=gamma=0.82:contrast=1.12:saturation=1.12,curves=all='0/0 0.25/0.2 0.5/0.44 0.75/0.73 1/1',unsharp=5:5:0.25")
fc = []
for i, c in enumerate(out):
    s, e = c['src']
    fc.append(f'[0:v]trim={s}:{e},setpts=PTS-STARTPTS,{V},fps=30[v{i}]')
    d = e - s
    fc.append(f'[0:a:0]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={d - 0.05:.3f}:d=0.05[a{i}]')
fc.append(''.join(f'[v{i}][a{i}]' for i in range(len(out))) + f'concat=n={len(out)}:v=1:a=1[vv][aa]')
fc.append('[aa]anull[ao]')
raw_v, raw_a, den = 'out/_talk_v.mp4', 'out/_talk_raw.wav', 'out/_talk_df.wav'
cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-i', SRC, '-filter_complex', ';'.join(fc),
       '-map', '[vv]', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-an', raw_v,
       '-map', '[ao]', '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', raw_a]
# 聲音：DeepFilterNet 去噪與殘響 → EQ 去鼻音、悶聲，補一點清晰度 → 壓縮 → 響度標準化
EQ = ('highpass=f=85,equalizer=f=320:t=q:w=1.0:g=-2.5,equalizer=f=1050:t=q:w=1.4:g=-3.5,equalizer=f=2200:t=q:w=2:g=-1,'
      'equalizer=f=4800:t=q:w=1.2:g=2.5,highshelf=f=9000:g=1.5,deesser=i=0.35,'
      'agate=threshold=0.012:ratio=2:attack=5:release=180:range=0.3,'
      'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5:LRA=9')
if '--no-video' not in sys.argv:
    subprocess.run(cmd, check=True)
    subprocess.run([DF_PY, 'narration/denoise.py', raw_a, den], check=True)
    blur_v = 'out/_talk_vb.mp4'
    subprocess.run([DF_PY, 'narration/studio_video.py', SEG_MODEL, raw_v, blur_v], check=True)  # 錄影棚風格：人像與背景分開處理
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', blur_v, '-i', den, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-af', EQ, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', 'public/narration/talk.mp4'], check=True)
print('duration', round(t, 2), 'clips', len(out), 'cues', n - 1)

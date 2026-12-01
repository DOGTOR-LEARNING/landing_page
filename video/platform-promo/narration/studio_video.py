# 錄影棚風格（整段影片）：人像與背景分開處理
# 前景：去房間黃光（以白上衣校正六成）、壓一點曝光、主光從左側、邊緣去色溢、輪廓光
# 背景：固定機位 → 先從多格合成一張「乾淨的房間」底圖並虛化，蓋上 50% 深藍漸層（透出一點房間暖色），再加頭後方紫藍燈與左下藍綠燈（每格相同，不會閃）
# 用法：python studio_video.py 模型.tflite 輸入.mp4 輸出.mp4
import subprocess, sys
import cv2, numpy as np
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from studio import grade_fg, backdrop, compose, clean_edges, tight_mask, light_pool, add_light, key_light

WB = (1.233, 1.029, 0.854)  # BGR 增益：由 IMG_9045 白上衣量測（校正六成、亮度不變）
model, src, dst = sys.argv[1:4]
opts = lambda mode: vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_path=model), running_mode=mode, output_confidence_masks=True)
cap = cv2.VideoCapture(src)
W, H = int(cap.get(3)), int(cap.get(4)); fps = cap.get(5) or 30; N = int(cap.get(7))

def person_mask(seg_res):
    bg = seg_res.confidence_masks[0].numpy_view().astype(np.float32)
    m = 1.0 - cv2.resize(bg, (W, H), interpolation=cv2.INTER_LINEAR)
    return cv2.GaussianBlur(np.clip((m - 0.3) / 0.4, 0, 1), (0, 0), 2.5)

# 1) 背景底圖：抽 40 格，只累加「不是人」的像素
img_seg = vision.ImageSegmenter.create_from_options(opts(vision.RunningMode.IMAGE))
acc = np.zeros((H, W, 3), np.float32); wsum = np.zeros((H, W), np.float32)
for i in np.linspace(0, N - 1, 40).astype(int):
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(i)); ok, fr = cap.read()
    if not ok: continue
    m = person_mask(img_seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))))
    w = np.clip(1 - m * 1.6, 0, 1)
    acc += grade_fg(fr, wb=WB, contrast=1.0) * w[..., None]; wsum += w
plate = acc / np.maximum(wsum[..., None], 1e-3)
hole = (wsum < 0.5).astype(np.float32)  # 從沒露出的地方用模糊補
plate = cv2.GaussianBlur(plate * (1 - hole[..., None]), (0, 0), 18) / np.maximum(cv2.GaussianBlur(1 - hole, (0, 0), 18)[..., None], 1e-3)
blue = backdrop(H, W, (52, 92, 138), (12, 26, 46))
base = np.clip(plate * 0.5 + blue * 0.5, 0, 1) * 0.78
BG = add_light(base, [light_pool(H, W, 0.5, 0.45, 0.42, 0.42, (110, 120, 255), 0.4), light_pool(H, W, 0.1, 0.85, 0.3, 0.32, (40, 170, 190), 0.4)])

# 2) 逐格合成
cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
seg = vision.ImageSegmenter.create_from_options(opts(vision.RunningMode.VIDEO))
enc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                        '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', dst], stdin=subprocess.PIPE)
prev, n = None, 0
while True:
    ok, fr = cap.read()
    if not ok: break
    m = person_mask(seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)), int(n * 1000 / fps)))
    prev = m if prev is None else prev * 0.5 + m * 0.5  # 時間平滑，邊緣不閃
    m2 = tight_mask(prev)
    fg = key_light(clean_edges(grade_fg(fr, wb=WB, contrast=1.1, expo=0.84, sat=1.1), m2), m2, side=-1, amount=0.07)
    out = compose(fg, BG, m2, rim=0.22, rim_color=(0.75, 0.8, 1))
    enc.stdin.write((out * 255 + 0.5).astype(np.uint8).tobytes())
    n += 1
enc.stdin.close(); enc.wait()
print('frames', n)

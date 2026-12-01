# 錄影棚風格：人像（前景）與背景分開處理
# 前景：以白色上衣為基準校正白平衡（去掉房間的黃燈）、膚色保留一點暖、柔和 S 曲線
# 背景：可選「虛化原房間」或換成棚拍背景（漸層無縫背景），人像邊緣加一點輪廓光
import cv2, numpy as np

def grade_fg(img, wb=(1.0, 1.0, 1.0), warm=0.0, contrast=1.06, lift=0.0, expo=1.0, sat=1.0):
    x = img.astype(np.float32) / 255.0
    lin = np.power(x, 2.2)
    lin[..., 0] *= wb[0]; lin[..., 1] *= wb[1]; lin[..., 2] *= wb[2]   # wb 依 BGR 順序
    lin *= expo
    x = np.power(np.clip(lin, 0, 1), 1 / 2.2)
    # 整體飽和度微調（不做局部膚色遮罩，避免臉上斑駁）
    if sat != 1.0:
        g = x.mean(2, keepdims=True); x = g + (x - g) * sat
    x = 0.5 + (x - 0.5) * contrast + lift
    return np.clip(x, 0, 1)

def backdrop(h, w, inner, outer, cx=0.5, cy=0.38, rad=0.75):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx / w - cx) / rad) ** 2 + ((yy / h - cy) / (rad * 1.1)) ** 2)
    t = np.clip(d, 0, 1)[..., None] ** 1.4
    a = np.array(inner[::-1], np.float32) / 255; b = np.array(outer[::-1], np.float32) / 255
    bg = a * (1 - t) + b * t
    rng = np.random.default_rng(1)
    return np.clip(bg + rng.normal(0, 0.006, bg.shape).astype(np.float32), 0, 1)

def compose(fg, bg, m, rim=0.0, rim_color=(1, 1, 1)):
    m3 = m[..., None]
    out = fg * m3 + bg * (1 - m3)
    if rim > 0:
        edge = np.clip(m - cv2.GaussianBlur(m, (0, 0), 6), 0, 1)
        edge = cv2.GaussianBlur(edge, (0, 0), 2)[..., None]
        out = out + edge * rim * np.array(rim_color[::-1], np.float32)
    return np.clip(out, 0, 1)

def clean_edges(fg, m, r=3):
    # 邊緣去色溢：半透明邊緣的人像顏色改用「只取人像像素」的模糊結果，去掉原本牆面顏色造成的亮邊/暗邊
    w = np.clip((m - 0.5) * 3, 0, 1)
    est = cv2.GaussianBlur(fg * w[..., None], (0, 0), r) / np.maximum(cv2.GaussianBlur(w, (0, 0), r)[..., None], 1e-3)
    band = ((m > 0.02) & (m < 0.95)).astype(np.float32)[..., None]
    return fg * (1 - band) + est * band

def tight_mask(m):
    # 遮罩往內收一點、邊緣柔一點
    return cv2.GaussianBlur(np.clip((m - 0.15) / 0.85, 0, 1) ** 1.3, (0, 0), 1.2)

def light_pool(h, w, cx, cy, rx, ry, color, strength):
    # 背景上的一塊柔和色光（像錄影棚打在牆上的背景燈）
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = ((xx / w - cx) / rx) ** 2 + ((yy / h - cy) / ry) ** 2
    a = np.exp(-d * 2.2)[..., None] * strength
    return a, np.array(color[::-1], np.float32) / 255

def add_light(bg, pools):
    out = bg.copy()
    for a, c in pools:
        out = out * (1 - a * 0.35) + c * a  # 色光：加亮並帶顏色
    return np.clip(out, 0, 1)

def gobo(h, w, angle=-28, period=90, width=0.42, strength=0.12, region=(0.55, 0.3, 0.5, 0.6)):
    # 斜向百葉窗光影（錄影棚常見的背景投影），只出現在背景的一塊區域
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = np.radians(angle); u = xx * np.cos(t) + yy * np.sin(t)
    stripe = (np.cos(u / period * 2 * np.pi) * 0.5 + 0.5)
    stripe = np.clip((stripe - (1 - width)) / width, 0, 1)
    stripe = cv2.GaussianBlur(stripe, (0, 0), 6)
    cx, cy, rx, ry = region
    mask = np.exp(-(((xx / w - cx) / rx) ** 2 + ((yy / h - cy) / ry) ** 2) * 2.0)
    return (stripe * mask * strength)[..., None]

def key_light(fg, m, side=-1, amount=0.08):
    # 主光：從一側打過來，人像受光側亮一點、背光側暗一點，臉比較立體
    h, w = m.shape
    xx = np.linspace(-1, 1, w, dtype=np.float32)[None, :].repeat(h, 0)
    g = 1 + amount * (-side * -xx)  # side=-1：光從畫面左邊來
    return np.clip(fg * g[..., None], 0, 1)

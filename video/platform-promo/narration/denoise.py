# DeepFilterNet3：去除底噪與房間殘響（需在裝有 deepfilternet 的環境執行）
import sys
from df.enhance import enhance, init_df, load_audio, save_audio
model, state, _ = init_df()
audio, _ = load_audio(sys.argv[1], sr=state.sr())
save_audio(sys.argv[2], enhance(model, state, audio, atten_lim_db=None), state.sr())

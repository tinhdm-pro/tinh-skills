---
name: vieneu-tts
description: Giọng đọc tiếng Việt chạy local (VieNeu-TTS-Rust, 48 kHz, 33 giọng, clone giọng 3-5s, API chuẩn OpenAI). Dùng khi cần sinh giọng đọc/lồng tiếng tiếng Việt mà KHÔNG gọi dịch vụ trả phí (ElevenLabs/MiniMax), khi tích hợp giọng vào phần mềm dựng video, hoặc khi hỏi "đọc giọng Việt offline bằng gì".
---

# VieNeu TTS (Rust) — giọng đọc tiếng Việt chạy local

Bản **port thuần Rust** của VieNeu-TTS v3 Turbo (gốc Python: `pnnbao97/VieNeu-TTS`, của Phạm Nguyễn
Ngọc Bảo). Repo: **`vuisme/VieNeu-TTS-Rust`** (Apache-2.0). Không Python, không PyTorch, không GPU —
một binary + model, chạy CPU.

- **Giọng:** 33 giọng dựng sẵn 3 miền (Bắc 21 · Trung 2 · Nam 10); nhân bản giọng từ 3–5 giây ghi âm.
- **Chất lượng:** WAV 48 kHz, mono, PCM 16-bit.
- **Chạy:** Windows/Linux/macOS/Docker; CPU-first (Candle), GPU chỉ là tuỳ chọn (`--gpu`).
- **Giấy phép:** Apache-2.0 (cả gốc lẫn bản Rust) ⇒ dùng thương mại được.
- ⚠️ Upstream **v4** (nhân bản giọng độ trung thực cao) là **đóng**, chỉ qua API trả tiền `vieneu.io`;
  bản mã nguồn mở chỉ tới **v3 Turbo**.

## Đang chạy sẵn trên VPS (Homever)

Container `vieneu-tts` (ảnh `ghcr.io/vuisme/vieneu-tts-rust:latest`, `--restart unless-stopped`),
dữ liệu/model ở host `/docker/vieneu-tts/data`. Đã nối mạng Docker **`video_default`** của app video.

- Từ **trong** container của app video: `http://vieneu-tts:8080`
- Từ **host**: `http://<IP-container>:8080` (xem `docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' vieneu-tts`)

```bash
# kiểm
curl -s http://vieneu-tts:8080/health
# sinh giọng (đúng chuẩn OpenAI /v1/audio/speech)
curl -s -X POST http://vieneu-tts:8080/v1/audio/speech \
  -H 'Content-Type: application/json' \
  -d '{"model":"vieneu","input":"Nội dung cần đọc.","voice":"hai_dang"}' -o ra.wav
```

Đường API: `GET /health · GET /v1/models · GET /v1/voices · POST /v1/audio/speech ·
POST /v1/audio/clone · POST /v1/voices/clone · POST /v1/g2p`.

## Dựng lại từ đầu (máy khác)

```bash
docker run -d --name vieneu-tts --restart unless-stopped \
  -v /docker/vieneu-tts/data:/out \
  ghcr.io/vuisme/vieneu-tts-rust:latest serve --home /out --host 0.0.0.0 --port 8080
```

Chạy một lần, không cần service (sinh file rồi thoát):

```bash
docker run --rm -v /docker/vieneu-tts/data:/out ghcr.io/vuisme/vieneu-tts-rust:latest \
  speak --home /out -v hai_dang -t "Xin chào, đây là giọng tiếng Việt." -o /out/ra.wav
# tải model lần đầu:  ... download --home /out      (~381 MB)
# liệt kê giọng:      ... voices --home /out
```

Chọn model: `--model base` (FP32, 48 kHz, ~343 MB) · `q8` (GGUF ~186 MB, nhẹ hơn) · `nano` (24 kHz,
cho VPS 1 GB RAM). Đổi giọng: `-v <slug>` (vd `hai_dang`, `thuy_dung`, `quang_son`) hoặc `--help`.

## Tích hợp vào phần mềm dựng video (`tao-video`)

App đang có 3 engine giọng: `piper` (local, miễn phí), `fal-ai/minimax/speech-2.8-hd`,
`elevenlabs/tts/eleven-v4`. VieNeu là **engine local thứ hai**, miễn phí như piper nhưng giọng tốt hơn.

Ba chỗ phải sửa (chi tiết + điều kiện nghiệm thu trong gói bàn giao `giao-video/`):

1. `api/src/chi-phi.ts` — thêm model `vieneu: { ten: 'Giọng VieNeu (máy chủ)', loai: 'giong', don_vi: '1.000 ký tự', gia: 0 }`.
2. `api/src/ma-giong.ts` — `dsMaGiong()` trả 33 giọng (đọc từ `http://vieneu-tts:8080/v1/voices`, dự phòng danh sách cứng).
3. `api/src/dung-video.ts` — trong `taoGiong()`, thêm nhánh giống `piper`: gọi API, lưu WAV vào `tam`.

**Luật của app phải giữ:** dựng cảnh KHÔNG xuất tiếng (tiếng do `ghepPhim()` mux); mọi yếu tố mới
(engine, tham số) phải **đưa vào khoá cache**; engine mới phải **tự lùi** về đường cũ khi lỗi.
**Không tự bật công tắc trên máy chủ** — công tắc thuộc anh Tính.

## Pitfalls

- Số **"220+ sao" trong reel là số cũ**; repo đang tăng nhanh — luôn đọc số hiện tại bằng GitHub API.
- Đừng gõ trần "VieNeu TTS" khi cài: trùng tên với bản Python và nhiều bản clone. Đúng repo:
  `vuisme/VieNeu-TTS-Rust` (bản Rust) hoặc `pnnbao97/VieNeu-TTS` (bản Python gốc).
- **Nhân bản giọng người khác cần sự đồng ý** — chỉ clone giọng của chính mình/nhân sự đã cho phép.
- Model tải lần đầu ~381 MB + `moss-audio-tokenizer-nano`; nhớ dùng `--home` trỏ ra ngoài container
  nếu không muốn tải lại mỗi lần.

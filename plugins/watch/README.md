# watch — cho Claude "xem" được video

Skill `/watch`: đưa một **URL** (YouTube, X, Instagram, TikTok, Vimeo… ~1800 site) hoặc **file video**,
Claude tải về, **trích khung hình có mốc thời gian** + **bản chép lời**, rồi đọc từng khung như ảnh —
trả lời dựa trên thứ *thật sự* có trên màn hình và trong tiếng, không phải đoán theo tiêu đề.

## Nguồn

- Upstream: **bradautomates/claude-video** (MIT, © 2026 Bradley Bonanno) — https://github.com/bradautomates/claude-video
- Bản này là **bản sao vendor** của skill `watch` + hook SessionStart + `LICENSE` gốc, giữ nguyên byte phần chạy.
- Phiên bản vendor: **v0.3.2** (commit upstream `03ceb42`, 25/09/2026).

## Vì sao là plugin RIÊNG (không nằm trong bộ `tinh-skills`)

Skill này cần **engine ngoài** (yt-dlp, ffmpeg, và tuỳ chọn WhisperX / khoá Groq / khoá Gemini) và mang
**hook SessionStart**. Bộ `tinh-skills` bật ở mọi phiên nên nhét vào đó vừa tốn token mỗi phiên vừa khó
tắt theo việc. Để riêng cho **bật/tắt theo công việc**.

## Cài

```bash
claude plugin marketplace add tinhdm-pro/tinh-skills
claude plugin install watch@tinh-plugins
```

## Yêu cầu trên máy

| Thành phần | Ghi chú |
|---|---|
| Python **3.10+** | bắt buộc |
| **ffmpeg / ffprobe** | trích khung hình |
| **yt-dlp** bản mới nhất | tải từ URL (site hay phá bản cũ) |
| WhisperX (local) | tuỳ chọn — chép lời khi video không có phụ đề; cần ~3 GB đĩa, ~8 GB RAM |
| Khoá **Groq** / **OpenAI** | tuỳ chọn — chép lời qua đám mây thay cho WhisperX |
| Khoá **Google AI Studio** | tuỳ chọn — bật engine **gemini**: cả hình + tiếng gửi thẳng cho model video của Google |

Cài thiếu gì thì nhờ Claude Code: *"dùng setup.py của skill watch kiểm tra phụ thuộc trong phiên này"*.

## Hai engine

- **`local`** (mặc định khi không có khoá): khung hình + chép lời chạy **trên máy**, không gửi gì lên mạng.
- **`gemini`** (khi có `GEMINI_API_KEY`): video được **upload lên Google** rồi xoá sau khi trả lời —
  dùng cho video công khai, **không dùng cho video nội bộ/khách**.

## Cập nhật

Bản trong kho này là **bản sao**, không tự kéo upstream. Muốn ăn bản mới của tác giả:

- dùng script `scripts/dong-bo-watch.sh` ở gốc kho (kéo upstream → vendor lại → push), hoặc
- cài thẳng chợ của tác giả để **tự cập nhật**:
  `claude plugin marketplace add bradautomates/claude-video` → `claude plugin install watch@claude-video`.

## Giấy phép

MIT — xem `LICENSE` (bản gốc của Bradley Bonanno, giữ nguyên).

# Explainer Video Studio (plugin `explainer-video`)

Dựng **video giải thích 1080p** (16:9 hoặc 9:16) **bằng code** — HTML5 + Canvas + Three.js —
**không tốn phí API sinh ảnh/video**. Có sẵn **132 khuôn dựng** (8 nhóm) theo phong cách các kênh
YouTube lớn: Vox, Kurzgesagt, Fern, 3Blue1Brown, Johnny Harris, LEMMiNO, Branch Education, TED-Ed…
kèm 32 khuôn cho **ra mắt sản phẩm 3D / demo CLI / Shorts**.

Kèm sẵn: giọng đọc neural (edge-tts, miễn phí), phụ đề khớp từng chữ, tiếng động (Foley) sinh bằng code,
chuẩn hoá âm lượng −14 LUFS, và **cổng kiểm QA tự động hai tỉ lệ khung** (readcheck) trước khi xuất MP4.

- Nguồn gốc: `doorlessai/explainer-video` — tác giả **Crazy Mei (@CrazyKaomei)**, giấy phép **MIT**.
- Bản này: đóng gói lại phần **skill** (SKILL.md + references + scripts) để cài qua chợ plugin;
  **engine không nằm trong plugin** — xem mục "Điều kiện chạy".

## Cài

```bash
claude plugin marketplace add tinhdm-pro/tinh-skills
claude plugin install explainer-video@tinh-plugins
```

Hoặc trong Claude Code: `/plugin marketplace add tinhdm-pro/tinh-skills` → `/plugin install explainer-video@tinh-plugins`.

## Điều kiện chạy (một lần cho mỗi máy)

Plugin **không chứa engine** (engine ~460 MB gồm thư viện 3D và 132 khuôn demo). Lần dùng đầu tiên,
skill tự tải engine về máy người dùng:

```bash
mkdir -p "$HOME/.cache/doorlessai"
[ -d "$HOME/.cache/doorlessai/explainer-video/.git" ] || \
  git clone --depth 1 https://github.com/doorlessai/explainer-video.git "$HOME/.cache/doorlessai/explainer-video"
npm --prefix "$HOME/.cache/doorlessai/explainer-video" install
```

Cần: **Node 18+**, **Chromium/Chrome** (để render), **Python 3 + edge-tts** (`pip install edge-tts`)
cho giọng đọc miễn phí, và **ffmpeg** để ghép/xuất MP4.

## Đã chạy thật

Bản này đã dựng thành công một video mẫu 9:16 (1080×1920, 22,6 giây, 5 cảnh) có **nhân vật tách nền
trượt vào khung** + đồ hoạ vẽ bằng code + giọng `vi-VN-HoaiMyNeural` + phụ đề highlight: cổng readcheck
PASS, **chi phí API 0đ**, render ~1 phút.

## Giấy phép

MIT — giữ nguyên `LICENSE` của tác giả gốc.

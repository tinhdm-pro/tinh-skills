# tinh-skills

Bộ **skill + plugin Claude Code** cá nhân (Tính Dương Minh). Dùng chung cho mọi repo dự án và cho môi trường đám mây (claude.ai).

Nguồn: gom từ máy Mac, VPS, và các repo mã nguồn mở (MIT/Apache-2.0/CC0). Giữ **tên gốc**, không đổi.

## Cấu trúc

```
.claude-plugin/   marketplace.json — chợ "tinh-plugins"
plugins/          từng plugin; chợ đọc thư mục này để cài
  tinh-skills/    bộ skill cá nhân: skills/<tên>/SKILL.md + commands/<tên>.md
```

Toàn bộ skill cá nhân nằm **trong plugin `tinh-skills`** (gốc kho không còn thư mục `skills/`) — cài plugin là có đủ, không phải chép tay vào `~/.claude/skills/`.

## A. Skill cá nhân (trong plugin `tinh-skills`)

**Thiết kế & chuyển động (bộ Emil Kowalski + Taste Skill):**
animate · animate-expo · animation-performance · animation-vocabulary · apple-design · ask-emil · ask-sonner · break-ui · choreograph · design-taste-frontend · emil-design-eng · find-animation-opportunities · gestures · impeccable · improve-animations · learn-taste · mobile-native · pick-ui-library · prototype · remove-animations · review-animations · write-swift

**Frontend / giao diện:** frontend-design · refactoring-ui · audit-ai-design-slop · modern-web-guidance · design-md

**Lập trình / code:** claude-code-templates · find-skills · graphify · reverse-engineer-anything · open-code-review · open-code-review-delegate · napkin

**Trình duyệt / kiểm thử web:** agent-browser (điều khiển Chrome/Firefox cho agent — snapshot cây accessibility + ref `@eN`; **cần CLI `npm i -g agent-browser`**, nội dung chi tiết lấy từ `agent-browser skills get core`)

**Video:** hyperframes · hyperframes-cli

**Giọng đọc tiếng Việt (chạy local, 0đ):** vieneu-tts — VieNeu-TTS-Rust 48 kHz, 33 giọng 3 miền, nhân bản giọng 3–5s, API chuẩn OpenAI; đang chạy sẵn ở container `vieneu-tts` trên VPS (`http://vieneu-tts:8080`)

**3D:** blueprint

**Vận hành / phát hành:** gop-va-day-vps (gộp PR vào `main` và đưa bản mới lên VPS cho mọi repo; cài tự phát hành cho repo chưa có) — kèm lệnh `/phat-hanh`

## B. Plugin (`plugins/`) — chợ `tinh-plugins`

| Plugin | Nguồn | Ghi chú |
|---|---|---|
| ecc | affaan-m/everything-claude-code (MIT) | 72 agent · 329 skill · 99 lệnh · rules |
| ponytail | DietrichGebert/ponytail | Giảm token; cần `node` |
| superpowers | obra/superpowers (MIT) | Bộ kỷ luật làm việc |
| agent-reach | Panniantong/Agent-Reach | Đọc web/YouTube/Reddit… **cần cài CLI `uv tool install agent-reach`** |
| skillspector | NVIDIA (Apache-2.0) | Quét an toàn skill; **cần `uv tool install --python 3.13 skillspector`** |
| superdesign | superdesigndev/superdesign-skill (MIT) | Thiết kế trên canvas; **cần Node + tài khoản superdesign.dev** |
| caveman | JuliusBrussee/caveman (Apache-2.0) | Nén token / trả lời gọn; có proxy local; **cần `node`** |
| taste-skill | Leonxlnx/taste-skill (MIT) | Gu thiết kế web + tự kiểm bằng browser (bản 2.6); **cần Node 22+ & Chrome/Edge** |
| explainer-video | doorlessai/explainer-video (MIT) | Dựng video giải thích 1080p **bằng code** (132 khuôn theo phong cách Vox, Kurzgesagt, 3Blue1Brown…), giọng đọc + phụ đề + tiếng động, **0đ phí API**; **cần Node 18+, Chrome/Chromium, ffmpeg, Python+edge-tts** — lần đầu dùng tự tải engine (~460 MB) về `$HOME/.cache/doorlessai/` |
| watch | bradautomates/claude-video (MIT) | Lệnh `/watch`: cho Claude **xem video** — tải URL/file, trích khung hình có mốc thời gian + bản chép lời rồi đọc từng khung. **Cần Python 3.10+, ffmpeg, yt-dlp**; tuỳ chọn WhisperX (local) / khoá Groq–OpenAI (chép lời) / khoá Gemini (engine nhanh, video gửi lên Google). Bản vendor v0.3.2 |
| youtube-agent | pedrambuilds/youtube-agent-skill (MIT) | Bộ **12 skill chạy kênh YouTube**: kịch bản (đọc ghi chú giữ chân trước), **10 tiêu đề** từ 30 công thức, **3 thumbnail** để test, **5 Shorts** từ 1 video dài, trả lời bình luận, mô tả + chương + tags, báo cáo tuần, lên lịch, bỏ dấu vết AI — và **trick Studio tìm đúng giây người xem dừng xem**. Cần **Claude Pro** (tab Code) + **Claude in Chrome** cho phần đọc Studio; **ffmpeg** cho cắt Shorts & thumbnail. Bản vendor v1.0.0 |
| config-guard | tự viết (ý tưởng từ affaan-m/ECC, MIT) | **Hook `PreToolUse`** chặn sửa **tệp cấu hình kiểm tra ĐÃ TỒN TẠI** — eslint, prettier, biome, ruff, stylelint, markdownlint, commitlint, shellcheck và **các tệp ignore** — để agent phải **sửa mã cho đúng** thay vì nới cấu hình cho qua. Tạo mới vẫn cho phép; `pyproject.toml` cố ý không chặn. Mở rộng bằng `CONFIG_GUARD_EXTRA(_NAMES)`, tắt bằng `CONFIG_GUARD_DISABLE=1`. **Chỉ cần Node**, không thêm gì khác |

## Cách cài

```bash
claude plugin marketplace add tinhdm-pro/tinh-skills      # một lần cho mỗi máy
claude plugin install tinh-skills@tinh-plugins            # bộ skill cá nhân
claude plugin install superpowers@tinh-plugins            # ... các plugin khác như bảng trên
```

Hoặc trong Claude Code: `/plugin marketplace add tinhdm-pro/tinh-skills` → `/plugin install <tên>@tinh-plugins`.

## Dùng trong dự án

Sau khi cài, mở Claude Code ở **repo bất kỳ** (kể cả repo mới): gõ *"gộp"* / *"phát hành"* / *"đẩy lên VPS"*, hoặc lệnh **`/phat-hanh`** → skill `gop-va-day-vps` chạy đúng quy trình: nhánh riêng → PR → gộp squash đúng commit đã kiểm → chờ VPS tự kéo `main` → đọc nhật ký tìm đúng commit → kiểm sức khoẻ rồi mở đúng chức năng. Repo **chưa** có tự phát hành thì skill dừng lại, báo anh và hướng dẫn cài (phần B của skill).

**Máy khác:** thêm chợ rồi cài như trên — máy đó cần đăng nhập GitHub (gh) nếu kho để private.
**Phiên đám mây (claude.ai):** không thấy `~/.claude/skills` của máy anh; muốn phiên đám mây có skill thì chép skill vào `.claude/skills/` **của chính repo dự án**.

## Giấy phép
Mỗi skill/plugin giữ giấy phép gốc của tác giả (MIT, Apache-2.0, CC0…). Xem LICENSE trong từng thư mục.

---
name: claude-code-templates
description: Browse and install ready-made Claude Code components (agents, skills, slash commands, hooks, MCP servers, settings, mods, plugins) from the aitmpl.com catalog via the claude-code-templates CLI. Use when you want to add an existing component instead of hand-writing it, or to find one by keyword.
---

# Claude Code Templates (aitmpl.com) — cài component dựng sẵn

Catalog + CLI **mã nguồn mở (MIT)** — repo `davila7/claude-code-templates` — gom gần 2.000 component cho
Claude Code: agents, skills, slash commands, hooks, MCP servers, settings, mods, plugins. Không cần cài
trước (chạy bằng `npx`). CLI **ghi đúng chỗ và MERGE cấu hình cũ, không ghi đè**.

## Khi nào dùng

Khi cần thêm một agent / skill / slash command / hook / MCP server / setting mà **không muốn tự viết**,
hoặc cần tìm một component sẵn theo từ khoá.

## Lệnh (chạy trong Claude Code qua Bash)

- Duyệt tương tác: `npx claude-code-templates@latest`
- Tìm theo từ khoá: `npx claude-code-templates@latest --search "<từ khoá>"`
- Cài MỘT component — cú pháp theo cờ loại + `<nhóm>/<tên>`:
  - `--skill creative-design/frontend-design`
  - `--agent development-tools/code-reviewer`
  - `--command utilities/code-review`
  - `--hook git/conventional-commits`
  - `--mcp database/postgresql-integration`
  - `--setting mcp/mcp-timeouts`
  - `--mod ui/stack-viewer` · `--plugin productivity/champion-kit`
- Cài một **stack** (nhiều component một lệnh): nối nhiều cờ ở trên.
- Thêm `--yes` để bỏ hỏi xác nhận. Kiểm sức khoẻ cài đặt: `--health-check`. Xem hội thoại: `--chats`.

## Luật an toàn (BẮT BUỘC)

1. **`hook` và `mcp` là MÃ CHẠY ĐƯỢC** — ĐỌC nội dung trước khi cài; ưu tiên nguồn uy tín.
2. **KHÔNG cài vào repo đang có phiên Claude khác sửa dở** — dễ đè cấu hình `.claude/`. Cài ở môi
   trường riêng / sandbox trước.
3. Giấy phép repo là **MIT** (dùng thương mại được), nhưng vài component có thể kèm tài sản riêng —
   xem `LICENSE` của component nếu đem phân phối lại.
4. Cài xong phải **mở lại phiên Claude Code** mới nạp component mới.

## Gợi ý dùng ngay

- Review mã: `--command utilities/code-review` · `--skill development/requesting-code-review` ·
  `--skill development/receiving-code-review`
- Thiết kế giao diện: `--skill creative-design/frontend-design`
- Git: `--hook git/conventional-commits`

## Ghi chú

- Danh mục hay đổi (site nay ghi "2.130+"); **luôn dùng `--search`** để lấy tên/đường dẫn mới nhất thay
  vì nhớ tay.
- Mỗi trang component trên aitmpl.com in sẵn **lệnh cài chính xác** của nó.
- Nguồn: https://www.aitmpl.com · GitHub: https://github.com/davila7/claude-code-templates

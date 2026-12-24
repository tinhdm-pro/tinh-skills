# tinh-skills

Bộ **skill + plugin Claude Code** cá nhân (Tính Dương Minh). Dùng chung cho mọi repo dự án và cho môi trường đám mây (claude.ai).

Nguồn: gom từ máy Mac, VPS, và các repo mã nguồn mở (MIT/Apache-2.0/CC0). Giữ **tên gốc**, không đổi.

## Cấu trúc

```
skills/       37 skill lẻ  → chép vào ~/.claude/skills/
plugins/      chợ plugin "tinh-plugins" → cài bằng claude plugin install
```

## A. Skill lẻ (`skills/`)

**Thiết kế & chuyển động (bộ Emil Kowalski + Taste Skill):**
animate · animate-expo · animation-performance · animation-vocabulary · apple-design · ask-emil · ask-sonner · break-ui · choreograph · design-taste-frontend · emil-design-eng · find-animation-opportunities · gestures · impeccable · improve-animations · learn-taste · mobile-native · pick-ui-library · prototype · remove-animations · review-animations · write-swift

**Frontend / giao diện:** frontend-design · refactoring-ui · audit-ai-design-slop · modern-web-guidance · design-md

**Lập trình / code:** claude-code-templates · find-skills · graphify · reverse-engineer-anything · open-code-review · open-code-review-delegate · napkin

**Video:** hyperframes · hyperframes-cli

**3D:** blueprint

**Vận hành / phát hành:** gop-va-day-vps (gộp PR vào `main` và đưa bản mới lên VPS cho mọi repo; cài tự phát hành cho repo chưa có)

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

## Cách cài

**1. Skill lẻ vào máy:**
```bash
cp -r skills/. ~/.claude/skills/
```

**2. Plugin:**
```bash
claude plugin marketplace add <đường-dẫn-thư-mục-chứa-README-này>
claude plugin install ecc@tinh-plugins
claude plugin install ponytail@tinh-plugins
# ... (danh sách như bảng trên)
```

Hoặc trong Claude Code: `/plugin marketplace add <thư mục này>` → `/plugin install <tên>@tinh-plugins`.

## Giấy phép
Mỗi skill/plugin giữ giấy phép gốc của tác giả (MIT, Apache-2.0, CC0…). Xem LICENSE trong từng thư mục.

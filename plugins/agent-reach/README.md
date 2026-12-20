# plugin: agent-reach

Bọc CLI [Agent Reach](https://github.com/Panniantong/Agent-Reach) (MIT) thành plugin Claude Code.

- Skill đi kèm: `agent-reach` — hướng dẫn Claude Code đọc/tìm nội dung web, YouTube, Reddit, GitHub,
  X… qua CLI, kèm bảng xử lý lỗi và các bẫy đã gặp.
- **Plugin này KHÔNG chứa binary.** Phải cài CLI trước bằng 1 lệnh (xem `HUONG-DAN-CAI.md` ở gốc gói):

```bash
uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
agent-reach setup
```

`agent-reach setup` cũng tự liên kết bản skill gốc (tiếng Anh/Trung) vào `~/.claude/skills/`; bản skill
trong plugin này là **bản tiếng Việt rút gọn** để dùng trong công ty.

## Cài plugin

```
/plugin marketplace add <đường dẫn thư mục gói>
/plugin install agent-reach@hev-local
```

Giấy phép: MIT (xem `LICENSE`).

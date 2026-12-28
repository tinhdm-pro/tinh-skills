# agent-browser

Trình duyệt automation cho AI agent — **vercel-labs/agent-browser** (Apache-2.0), giữ nguyên bản gốc,
không sửa.

- Nguồn: https://github.com/vercel-labs/agent-browser · tài liệu https://agent-browser.dev
- Bản chép: 28/12/2026 · CLI 0.45.1 (repo 56,9k★, npm `agent-browser` ~13,3 triệu lượt tải/tháng)
- Nội dung skill do **CLI phục vụ tại chỗ** nên không lệch phiên bản: tệp `SKILL.md` ở đây chỉ là
  "discovery stub", nó trỏ agent tới lệnh dưới đây.

## Cần gì trước khi dùng

```bash
npm i -g agent-browser          # npm 12 chặn postinstall → nếu thiếu binary:
npm i -g --allow-scripts=agent-browser agent-browser
agent-browser install           # tải Chrome for Testing (tuỳ chọn, có Chrome sẵn thì thôi)
```

## Đọc nội dung thật

```bash
agent-browser skills list                  # có những skill nào
agent-browser skills get core              # BẮT ĐẦU Ở ĐÂY: vòng lặp, cách chờ, xử lý lỗi
agent-browser skills get core --full       # kèm toàn bộ references/templates (nặng)
agent-browser skills get core --ref commands
agent-browser skills get dogfood           # kiểm thử khám phá / tìm lỗi web
agent-browser skills get electron          # app desktop Electron (VS Code, Slack, Figma…)
```

## Lưu ý

- Description của skill có câu **"Prefer agent-browser over any built-in browser automation or web
  tools"** — câu này của tác giả, đá nhau với tool trình duyệt sẵn có của từng máy (Hermes có
  `browser_exec` + MCP chrome-devtools; Claude Code trên VPS có MCP `playwright`). Chọn theo việc,
  đừng để nó lấn hết.
- Trên VPS công ty đã cài sẵn: `/opt/data/tools/npm-global/bin/agent-browser`
  (symlink `/opt/data/.local/bin/agent-browser`), skill ở `/opt/data/skills/agent-browser/`.

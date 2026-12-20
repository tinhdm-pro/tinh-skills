# plugin: skillspector

Bọc [NVIDIA SkillSpector](https://github.com/NVIDIA/SkillSpector) (Apache-2.0) thành plugin Claude Code.

- Skill đi kèm: `skill-inspector` — **nguyên văn** của NVIDIA, dạy Claude Code cách tự đánh giá một
  skill trước khi cài: chạy quét tĩnh, đọc báo cáo, đọc mã quanh từng cảnh báo, rồi kết luận
  `APPROVE` / `CAUTION` / `REJECT`. Skill cũng nói rõ **không chấm điểm bằng con số** và **không tự
  bật phân tích LLM** (tốn tiền theo gói của người dùng).
- **Plugin này KHÔNG chứa binary.** Phải cài CLI trước (xem `HUONG-DAN-CAI.md` ở gốc gói):

```bash
uv tool install --python 3.13 skillspector
skillspector --version
```

Quét thủ công:

```bash
skillspector scan "<thư-mục-skill>" --no-llm --format json --output /tmp/report.json
```

## Cài plugin

```
/plugin marketplace add <đường dẫn thư mục gói>
/plugin install skillspector@hev-local
```

Giấy phép: Apache-2.0 (xem `LICENSE`).

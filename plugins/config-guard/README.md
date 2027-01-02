# config-guard

Hook `PreToolUse` cho Claude Code: **chặn sửa tệp cấu hình kiểm tra đã tồn tại** — buộc sửa mã cho đúng
thay vì nới cấu hình cho qua.

## Vì sao

Khi kiểm tra đỏ, agent (kể cả Claude) hay sửa chính tệp cấu hình lint/format — hoặc thêm một dòng vào tệp
`.eslintignore` — cho qua, thay vì sửa nguyên nhân. Cách đó làm bộ kiểm tra mất giá trị mà không ai thấy.
Hook này chặn đúng đường rẻ đó và đẩy agent về việc sửa mã.

Ý tưởng gốc: dự án **ECC** (`affaan-m/ECC`, MIT — `scripts/hooks/config-protection.js`). Bản ở đây viết
lại độc lập, chỉ dùng thư viện chuẩn của Node.

## Cài (Claude Code)

```bash
# trong Claude Code
/plugin marketplace add tinhdm-pro/tinh-skills
/plugin install config-guard@tinh-plugins
```

Hoặc dùng plugin trong thư mục này trực tiếp: `/plugin marketplace add <đường-dẫn-thư-mục-này>` rồi
`/plugin install config-guard`.

## Nó chặn gì

- ESLint · Prettier · Biome · Ruff · Stylelint · Markdownlint · Shellcheck · Commitlint — **tệp cấu hình**
  (`.eslintrc*`, `eslint.config.*`, `.prettierrc*`, `biome.json`, `ruff.toml`, `stylelint.config.*`,
  `.markdownlint*`, `.shellcheckrc`, `.commitlintrc*`…)
- **Tệp ignore** của các tool đó (`.eslintignore`, `.prettierignore`…) — đường vòng rẻ nhất
- **Tạo mới thì KHÔNG chặn** (dự án mới dựng cấu hình là hợp lệ); chỉ sửa tệp đã có mới chặn
- **`pyproject.toml` KHÔNG bị chặn** (còn khai dependency — chặn là chặn oan việc hợp lệ)

## Mở rộng / tắt

```bash
export CONFIG_GUARD_EXTRA_NAMES="my-lint.json:other.toml"   # thêm theo tên tệp
export CONFIG_GUARD_EXTRA="/duong/dan/moc.json"             # thêm theo đường dẫn tuyệt đối
export CONFIG_GUARD_DISABLE=1                                # tắt cho phiên đang chạy
```

## Mã thoát

- `0` = cho phép · `2` = **chặn** (nội dung stderr được đưa lại cho Claude đọc)
- Payload lớn hơn 1 MB bị **chặn** luôn (không mở đường vòng bằng payload bị cắt)
- Lỗi bất thường khi kiểm sự tồn tại tệp ⇒ **coi như tệp có** (không hạ chuẩn âm thầm)

## Bản Python

`hooks/chan-sua-cau-hinh.py` — cùng quy tắc, dùng cho Hermes Agent (nơi hook khai trong `config.yaml`).

## Giấy phép

MIT. Ý tưởng gốc thuộc dự án ECC (MIT); bản này viết lại độc lập.

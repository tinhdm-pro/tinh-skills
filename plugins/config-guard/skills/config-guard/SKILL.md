---
name: config-guard
description: "Guard chặn sửa tệp cấu hình lint cho qua — biết khi nào bị chặn và cách mở đúng cách."
---

# config-guard — vì sao bị chặn khi sửa `.eslintrc` / `ruff.toml` / `.eslintignore`

Plugin này cài một **hook `PreToolUse`**: khi bạn (Claude) định `Write`/`Edit`/`MultiEdit` vào một
**tệp cấu hình kiểm tra đã tồn tại**, hook chặn lại với thông báo:

```
BLOCKED: `.eslintrc.js` là tệp cấu hình kiểm tra và ĐÃ TỒN TẠI (...).
Sửa tệp này là HẠ CHUẨN KIỂM TRA cho qua — hãy sửa MÃ (hoặc sửa dữ liệu) cho đúng.
```

## Đừng làm gì khi gặp chặn này

- **Đừng tìm đường vòng** (đổi tên tệp, thêm rule ngoại lệ, sửa `.gitignore`, dùng `Bash` để `sed` tệp
  cấu hình). Đó đúng là hành vi hook sinh ra để chặn: nới chuẩn kiểm tra thay vì sửa mã.
- **Đừng tắt hook rồi tự sửa.** Tắt hook là quyết định của NGƯỜI DÙNG, không phải của agent.

## Làm gì thay vào đó

1. **Sửa mã/dữ liệu cho đúng** để lần chạy kiểm tra sau xanh.
2. Nếu cảnh báo là **dương tính giả** (mã đúng, luật sai): nói rõ với người dùng tệp luật nào, luật nào,
   vì sao, và **đề nghị họ** đổi — không tự đổi.
3. Nếu thực sự cần đổi cấu hình trong lúc làm việc: dừng lại, nêu lý do, để người dùng quyết.

## Tệp được bảo vệ

- ESLint: `.eslintrc*`, `eslint.config.{js,mjs,cjs,ts,mts,cts}`
- Prettier: `.prettierrc*`, `prettier.config.*`
- Biome: `biome.json(c)`, `.biome.json(c)`
- Ruff: `ruff.toml`, `.ruff.toml` — **cố ý KHÔNG gồm `pyproject.toml`** (tệp đó còn khai dependency)
- Stylelint / Markdownlint / Shellcheck / Commitlint: `.stylelintrc*`, `stylelint.config.*`,
  `.markdownlint*`, `.markdownlint-cli2.*`, `.shellcheckrc`, `.commitlintrc*`
- **Các tệp ignore** của những tool trên (`.eslintignore`, `.prettierignore`…) — thêm một dòng vào đây là
  cách rẻ nhất để làm kiểm tra "qua" mà không sửa mã

**Tạo mới thì KHÔNG bị chặn** (dự án mới dựng cấu hình là việc hợp lệ). Chỉ sửa tệp ĐÃ CÓ mới bị chặn.

## Mở rộng / tắt (dành cho người dùng)

```bash
# thêm tệp cần bảo vệ theo TÊN tệp
export CONFIG_GUARD_EXTRA_NAMES="my-lint.json:other.toml"
# thêm theo đường dẫn tuyệt đối
export CONFIG_GUARD_EXTRA="/duong/dan/moc-toan-ven.json"
# tắt hook cho phiên đang chạy (nói rõ lý do khi dùng)
export CONFIG_GUARD_DISABLE=1
```

Bản Python tương đương (dùng cho Hermes Agent): `hooks/chan-sua-cau-hinh.py` — cùng quy tắc, cùng mã thoát.

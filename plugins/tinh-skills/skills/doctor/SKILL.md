---
name: doctor
description: Soát cấu hình phiên Claude Code — file hướng dẫn (CLAUDE.md)/luật phình to, chỉ mục skill/plugin/agent nặng, thói quen tốn token — rồi đề xuất cách cắt. Dùng khi phiên nặng, hết hạn mức sớm, hoặc muốn dọn cấu hình.
---

# Doctor — soát & dọn cấu hình phiên

Mục tiêu: tìm những thứ **nạp thừa vào MỌI phiên/lượt** rồi đề xuất cắt. Chạy khi người dùng gõ `/doctor` (hoặc `/tinh-skills:doctor`) hay hỏi "sao phiên nặng / hết hạn mức sớm".

## Việc phải làm (chỉ ĐỌC, báo cáo trước khi sửa)

1. **File hướng dẫn nạp mọi phiên** — liệt kê và đếm:
   - `CLAUDE.md` của dự án, `~/.claude/CLAUDE.md`, các file trong `~/.claude/rules/`, `memory/`.
   - Ghi rõ **số dòng** mỗi file và **tổng token ước tính** (≈ số ký tự / 4).
2. **Chỉ mục skill / plugin / agent đang bật** — đếm số lượng mỗi loại; ước mỗi skill/agent ≈ **25–90 token** (tên + mô tả). Nêu **plugin nặng nhất**.
3. **Chỉ điểm đáng cắt** (nêu cụ thể, kèm số):
   - Dòng nào **Claude tự suy được từ chính repo** → bỏ (vd mô tả cấu trúc thư mục, framework đã thấy trong `package.json`).
   - **Quy trình nhiều bước** dài (checklist, quy trình phức tạp) → **chuyển sang skill** (skill chỉ nạp vài dòng mô tả khi mở phiên, nội dung đầy đủ nạp khi cần).
   - **Plugin/skill/agent KHÔNG dùng** → tắt; **trùng tên** → giữ một.
   - **Luật tự đá nhau** (chỗ này "ghi chú khi cần", chỗ kia "không được thêm ghi chú") → chỉ ra.
4. **Thói quen tốn token của phiên này** (nếu suy được): một phiên dùng cho nhiều việc không liên quan; đổi model giữa chừng.

## Nguyên tắc
- `CLAUDE.md` chỉ giữ thứ **phiên nào cũng cần**; quy trình dài → **skill**. File càng dài thì Claude **càng ít tuân đúng**.
- Nhắc người dùng các lệnh kiểm nhanh: **`/usage`** (cái gì góp vào lượt dùng), **`/clear`** (mở phiên mới khi chuyển việc), chọn **một model cho cả phiên**.
- Giải thích nền tảng để họ tự quyết: mỗi lần gửi, **toàn bộ hội thoại gửi lại**; phần đầu giữ nguyên thì phần đã đọc tính **rẻ ~1/10** (cache); cache sống **~1 giờ** và **mỗi model một cache riêng**.
- **TUYỆT ĐỐI không tự xoá/sửa file hướng dẫn hay tắt plugin** — chỉ báo cáo + đề xuất, chờ người dùng đồng ý rồi mới làm.

## Bố cục báo cáo
```
## Sức khoẻ cấu hình phiên
- File hướng dẫn nạp mọi phiên: <số file> ≈ <token>  (nặng nhất: <file>)
- Chỉ mục skill/plugin/agent: <số> ≈ <token>  (nặng nhất: <plugin>)

### Đáng cắt (đề xuất, chờ xác nhận)
1. ...
### Giữ nguyên
- ...
```

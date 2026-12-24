---
description: Gộp PR vào main và đưa bản mới lên VPS theo skill gop-va-day-vps (gõ khi đã xong việc và muốn lên bản thật).
---

# Phát hành lên VPS

Việc của bạn: chạy **đúng theo skill `gop-va-day-vps`**, không tự nghĩ quy trình khác.

1. Xác định repo đang ở trường hợp nào: đọc `CLAUDE.md` / `docs/van-hanh-github.md` / `deploy/`, tra bảng cuối skill. Vào được VPS thì kiểm lại bằng lệnh chỉ-đọc.
2. Chưa có nhánh riêng + PR thì làm A1–A2 (nhánh riêng, trộn `main` mới nhất, chạy đủ kiểm thử/build của repo, soát diff không có `.env`/khoá, migration chỉ thêm tệp mới).
3. Gộp ở A3: squash, **khoá đúng commit đã kiểm**, ghi lại `sha`.
4. A4: chờ một chu kỳ quét + build, đọc nhật ký VPS tìm **đúng commit đó**, gọi địa chỉ kiểm sức khoẻ rồi mở đúng chức năng vừa sửa.
5. Báo bằng tiếng Việt, ngắn, kết quả trước: đã lên lúc mấy giờ (giờ VN), commit/PR nào, đã thử gì, chưa thử gì. Không nói "đã lên bản thật" khi chưa thấy commit trên VPS.
6. Repo chưa cài tự phát hành: gộp xong **chưa** lên VPS — nói rõ và đề xuất phần B của skill (chờ người dùng đồng ý vì đó là thay đổi trên máy chủ thật).

Điều cấm: sửa mã trực tiếp trên VPS, `git push --force` vào `main`, tự ý chạy script phát hành tay khi chưa được đồng ý.

---
description: Viết "bản bàn giao" ngắn để mở phiên mới tiếp tục đúng chỗ (đang làm / đã xong / file / bước tiếp), tránh phải kéo cả hội thoại cũ sang phiên mới.
---

# Bàn giao phiên

Nhiệm vụ: tóm tắt phiên hiện tại thành **một trang bàn giao** để người dùng dán vào **phiên mới** và tiếp tục — KHÔNG cần mang theo cả cuộc trò chuyện cũ (giúp tiết kiệm token, giữ cache).

Viết bằng **tiếng Việt**, gọn, đúng 5 mục, KHÔNG kể lể:

```
## Bàn giao — <việc đang làm, 1 dòng>

1. Đang làm: <mục tiêu / đầu việc hiện tại>
2. Đã xong: <các bước đã hoàn thành, kết quả thật>
3. File liên quan: <đường dẫn các file đã tạo/sửa — chính xác, để phiên sau mở đúng file>
4. Bước tiếp theo: <việc cần làm ngay, theo thứ tự>
5. Còn dở / cần chốt: <điểm treo, câu hỏi, rủi ro>
```

Quy tắc:
- **Chỉ nêu việc dở/đang tiếp** — bỏ phần đã kết thúc và không liên quan.
- **Nêu ĐÍCH DANH file** (đường dẫn) và **mã/commit** nếu có, để phiên sau chỉ đọc đúng file cần.
- "Đã xong" phải là **kết quả đã kiểm chứng** (có bằng chứng: lệnh đã chạy, output) — không ghi việc mới định làm.
- Không dán lại code dài, không lặp nguyên văn hội thoại. Mục tiêu: **≤ 1 trang**.
- Cuối cùng, in một dòng: `--> Dán bản này vào phiên mới (gõ /clear hoặc mở phiên mới) để tiếp tục.`

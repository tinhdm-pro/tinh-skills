---
name: design-md
description: Apply a real-world brand design system (Claude, Linear, Stripe, Vercel, Notion, Apple...) from the bundled DESIGN.md corpus of 134 brands, so an agent builds UI matching that brand's visual language.
---

# design-md — dựng giao diện theo hệ thống thiết kế thật

Bộ này chứa **134 bộ quy chuẩn giao diện** (`DESIGN.md`) của các thương hiệu lớn, để agent dựng UI
khớp ngôn ngữ thị giác của một thương hiệu cụ thể.

## Khi nào dùng

- Người dùng nói kiểu *"làm trang này theo phong cách Linear / Stripe / Vercel / Notion / Apple"*,
  *"cho giao diện bớt mùi AI"*, hoặc cần **một hệ thống thiết kế làm mốc** thay vì tự bịa.
- Cần token (màu, chữ, khoảng cách, bán kính, đổ bóng) và mẫu thành phần nhất quán.

## Dữ liệu nằm ở đâu

- `design-md/<thương-hiệu>/DESIGN.md` — quy chuẩn của thương hiệu (mã thương hiệu viết thường,
  vd `linear.app`, `stripe`, `vercel`, `notion`, `apple`).
- Một số thương hiệu có thêm `preview.html` / `preview-dark.html` để xem trước.

## Các bước

1. **Liệt kê thương hiệu có sẵn** — đọc tên thư mục trong `design-md/`. **Chỉ nạp đúng thương hiệu
   người dùng chọn**, không đọc cả 134 bộ (tốn ngữ cảnh vô ích).
2. **Xác nhận thương hiệu** nếu người dùng nói mơ hồ ("kiểu tối giản như mấy app dev") — đưa 2–3
   ứng viên rồi hỏi một câu.
3. **Đọc `DESIGN.md` của thương hiệu đó** rồi dựng/mô tả theo đúng token trong file (màu, font,
   thang chữ, khoảng cách, thành phần, trạng thái tương tác).
4. **Báo rõ đang dựng theo thương hiệu nào** để người dùng biết mà chỉnh.

## Luật phải giữ

- **Đây là mốc tham chiếu, không phải để sao chép nhận diện.** Nếu dự án đã có hệ thống thiết kế /
  token riêng của công ty, **token của công ty ĐÈ** nội dung thương hiệu — chỉ lấy phần kỷ luật
  trình bày (thang chữ, khoảng cách, trạng thái), không dán logo/tên/nhận diện của họ.
- Không dùng tên thương hiệu để ngụ ý sản phẩm được thương hiệu đó bảo trợ.

## Nguồn

Corpus gốc: **VoltAgent/awesome-design-md** (giấy phép MIT) — 134 thương hiệu, giữ nguyên nội dung.
Tệp `LICENSE` đi kèm trong gói.

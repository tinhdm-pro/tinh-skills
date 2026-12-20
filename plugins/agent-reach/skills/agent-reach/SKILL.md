---
name: agent-reach
description: Đọc/tìm nội dung web, YouTube, Reddit, GitHub, X… bằng CLI agent-reach khi công cụ sẵn có không lấy được nội dung. Dùng khi cần đọc bài viết, reel, video, bình luận, phụ đề trên các nền tảng này.
---

# Agent Reach — một lệnh đọc mọi nền tảng

CLI mã nguồn mở (MIT, `Panniantong/Agent-Reach`), **0 đồng, 0 API key** cho các kênh mặc định
(web, youtube, github, v2ex, bilibili).

## Nguyên tắc

- **Ưu tiên công cụ sẵn có trước**: nếu tự đọc được bài/link thì trả lời luôn, đừng gọi Reach.
- Chỉ gọi Reach khi công cụ sẵn có **thất bại**, trả về rỗng/cụt, hoặc khi cần nền tảng chuyên biệt
  (YouTube, Reddit, Bilibili, Xiaohongshu, X…).
- **Chỉ ĐỌC** — không có đăng bài, bình luận, nhắn tin, không tự đăng nhập, không hỏi mật khẩu của
  người dùng.
- Mọi lệnh in ra **1 dòng JSON**: `{ok, channel, action, backend, items[], error{}}` — **kiểm `ok`
  TRƯỚC khi dùng `items`**.

## Lệnh

```bash
agent-reach channels                     # liệt kê kênh + action nào cần login
agent-reach read <url>                   # tự chọn kênh theo URL
agent-reach web search "<từ khoá>" --limit 5
agent-reach web read <url>
agent-reach youtube search "<từ khoá>" --limit 3
agent-reach github read <owner/repo>
agent-reach reddit search "<từ khoá>" --limit 5
agent-reach version                      # JSON, kèm install_method
```

Tên action phải đúng: `reddit` chỉ có `search|read|subreddit`; `github` chỉ có `search|read`.

## Khi lỗi — đọc `error.code` rồi làm theo `error.hint`

| code | Xử lý |
|---|---|
| `NEED_SETUP` | thiếu công cụ/khoá → `agent-reach add <kênh>`; khoá thì để **người dùng tự nhập**: `agent-reach configure <key>` |
| `NEED_LOGIN` | báo người dùng cần đăng nhập, `agent-reach login <kênh>`; **không tự đăng nhập** |
| `PLATFORM_BLOCKED` | nền tảng chặn/đòi xác minh → **dừng**, không đổi tài khoản/backend, không thử lại vòng lặp |
| `RATE_LIMITED` | chờ theo `retry_after_seconds` |
| `TIMEOUT` / `BUSY` | đợi rồi thử lại một lần; không mở liên tục |
| `BAD_INPUT` | chạy `agent-reach channels` xem cú pháp |

## Bẫy đã cắn thật

- **KHÔNG cài từ PyPI**: gói `agent-reach` trên PyPI **không phải** dự án này. Chỉ cài từ URL GitHub
  release (xem `HUONG-DAN-CAI.md`).
- **YouTube**: máy chủ/VPS dùng IP datacenter bị YouTube chặn (`PLATFORM_BLOCKED`) — `youtube search`
  vẫn chạy nhưng `read`/`subtitle` không. Gặp vậy thì báo thẳng là IP máy chủ bị chặn, cần proxy dân
  dụng hoặc chạy trên PC nhân viên; đừng thử đổi `player_client` hay hàng loạt mirror.
- Trước khi tin nội dung của video reel: **đối chiếu tên riêng/tên repo với nguồn chính chủ** — reel
  hay ghi sai tên và số liệu.
- Facebook/TikTok: caption + metadata đọc được, không cần login; **bình luận và nhóm kín thì cần login**.

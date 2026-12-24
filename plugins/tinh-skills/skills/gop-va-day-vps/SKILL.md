---
name: "gop-va-day-vps"
description: "Gộp PR vào main và đưa bản mới lên VPS cho mọi repo của anh Tính; cài tự phát hành cho repo chưa có. Dùng khi anh nói 'gộp', 'đẩy lên VPS', 'phát hành', 'đưa lên bản thật'."
---

# Gộp và đẩy lên VPS

Nguyên tắc: GitHub là nguồn chuẩn, VPS tự kéo nhánh `main` về phát hành. **Với repo đã cài tự phát hành, gộp vào `main` là lên bản thật sau vài phút, không có bước xác nhận nào nữa.** Không sửa mã trực tiếp trên VPS.

Trả lời anh Tính bằng tiếng Việt, ngắn, kết quả trước.

## Bước 0. Xác định repo đang ở trường hợp nào

1. Đọc `CLAUDE.md`, `docs/van-hanh-github.md`, thư mục `deploy/`. Tài liệu trong repo có thể cũ: nếu mâu thuẫn với VPS thì tin VPS.
2. Tra bảng cuối skill (chụp ngày 24/12/2026).
3. Vào được VPS thì kiểm lại, chỉ đọc: `ssh root@179.197.254.170 'systemctl list-timers --all; crontab -l; ls /usr/local/bin /etc/tu-phat-hanh'`.

- Đã có tự phát hành: làm phần A.
- Chưa có: vẫn làm A1 đến A3 được, nhưng gộp xong thì **chưa** lên VPS. Báo anh và đề xuất cài phần B.

Phiên trên cloud thường không SSH được vào VPS và không mở được tên miền của app. Khi đó dùng máy Admin-PC của anh (Remote Control) nếu có công cụ. Không có thì nói rõ là chưa kiểm được, không nói "đã lên bản thật".

## A. Gộp và phát hành

### A1. Chuẩn bị nhánh
- Làm trên nhánh riêng, không đẩy thẳng vào `main`.
- Trộn `origin/main` mới nhất vào nhánh, gỡ xung đột, rồi mới kiểm tra.
- Chạy đúng các bước kiểm của repo (đọc `CLAUDE.md` và `package.json`): kiểm kiểu, kiểm thử, build. Lỗi thì sửa, không tắt bài kiểm.
- Soát diff: không có `.env`, khoá, mật khẩu, dữ liệu thật, tệp tải lên.
- Migration: thêm tệp mới, không sửa tệp đã chạy; số thứ tự không trùng với `main`. Quay lui chỉ trả lại mã, **không** trả lại CSDL, nên migration phải để bản mã cũ vẫn chạy được. Có xoá / đổi tên cột hay xoá dữ liệu thì báo anh trước khi gộp.

### A2. Mở PR
Đẩy nhánh, mở PR vào `main` theo mẫu PR của repo nếu có. Ghi: đổi gì, đã kiểm gì, chưa kiểm gì, việc phải làm tay trên VPS (biến `.env` mới, script ngoài repo).

Việc làm tay phải xong **trước** khi gộp nếu bản mới cần nó mới chạy được.

### A3. Gộp
- Chỉ gộp khi anh đã bảo. Câu "gộp", "đẩy lên VPS", "phát hành" cho đúng việc này là đã đồng ý, không hỏi lại. Anh chỉ nói "làm xong đi" thì dừng ở PR và hỏi một lần.
- Trước khi gộp: PR không xung đột, CI (nếu có) xanh, không có PR khác vừa gộp đang phát hành dở. App không tự quay lui (xem bảng) thì nói cho anh biết.
- Gộp kiểu squash, khoá đúng commit đã kiểm:
  ```bash
  gh api repos/<owner>/<repo>/pulls/<n> --jq '.head.sha, .mergeable_state'
  gh api -X PUT repos/<owner>/<repo>/pulls/<n>/merge -f merge_method=squash -f sha=<head_sha>
  ```
  Ghi lại `sha` trả về: đó là commit phải thấy trên VPS.

### A4. Kiểm bản thật
1. Chờ một chu kỳ quét cộng thời gian build (thường 1 đến 5 phút).
2. Đọc nhật ký, tìm đúng commit vừa gộp: `ssh root@179.197.254.170 'tail -50 <tệp nhật ký>'`.
3. Gọi địa chỉ kiểm sức khoẻ, rồi mở đúng chức năng vừa sửa. Trang trả 200 chưa đủ: bản cũ sau khi quay lui cũng trả 200.
4. Báo anh: đã lên lúc mấy giờ (giờ VN), commit / PR nào, đã thử gì, chưa thử gì.

### A5. Khi phát hành lỗi
- Đọc nhật ký, nói rõ app đang chạy bản cũ hay đang hỏng.
- Sửa bằng PR mới, hoặc PR hoàn tác. Không sửa mã trên VPS, không `git push --force` vào `main`.
- Một số app (qlda-tucduyen, tat-manager) lỗi xong sẽ **không tự thử lại** cùng commit: phải có commit mới trên `main`, hoặc chạy tay script phát hành khi anh đồng ý.
- App đang hỏng mà không tự quay lui: báo anh ngay kèm cách khôi phục, chờ anh đồng ý rồi mới thao tác trên VPS.

## B. Cài tự phát hành cho repo mới (làm một lần)

Dùng cho app chạy bằng `docker compose` trên VPS. App đã có script riêng trong bảng thì giữ nguyên, không chuyển sang cách này nếu anh chưa yêu cầu. Đây là thay đổi trên máy chủ thật: nói anh biết sẽ tạo gì và chờ anh đồng ý.

### B1. Kiểm repo
- Quét khoá / mật khẩu trong mã và lịch sử git. Có thì dừng, báo anh đổi khoá.
- `.env`, dữ liệu CSDL, tệp tải lên nằm ngoài git (có trong `.gitignore`).
- Có `docker-compose.yml`, và một địa chỉ kiểm sức khoẻ trả đúng 200, tốt nhất là loại có chạm tới CSDL.

### B2. Khoá đọc riêng cho repo
```bash
ssh-keygen -t ed25519 -N '' -f /root/.ssh/<app>-deploy -C <app>-deploy
cat /root/.ssh/<app>-deploy.pub
```
Anh Tính dán khoá công khai vào GitHub: repo → Settings → Deploy keys → Add deploy key, **không** tích "Allow write access". Không bao giờ in khoá bí mật. Phải luôn chỉ rõ khoá, vì `~/.ssh/config` trên VPS mặc định trỏ sang khoá của repo khác.

### B3. Lấy mã về
```bash
GIT_SSH_COMMAND="ssh -i /root/.ssh/<app>-deploy -o IdentitiesOnly=yes" git clone git@github.com:tinhdm-pro/<repo>.git /docker/<app>
```
Thư mục đã có app đang chạy thì không clone đè: sao lưu, clone sang chỗ mới, so với bản đang chạy rồi mới chuyển. Đặt `.env` vào thư mục, quyền 600. Không dùng `git clean` ở đây vì có thể xoá `.env` và dữ liệu.

### B4. Script chung (chỉ tạo nếu VPS chưa có)
`/usr/local/bin/tu-phat-hanh`, quyền 755:

```bash
#!/usr/bin/env bash
# Tự phát hành một app docker compose khi nhánh main trên GitHub có commit mới.
# Dùng: tu-phat-hanh <app>   (cấu hình: /etc/tu-phat-hanh/<app>.conf)
set -uo pipefail
APP=${1:?thiếu tên app}
[[ $APP =~ ^[a-z0-9-]+$ ]] || { echo "tên app không hợp lệ"; exit 2; }
. "/etc/tu-phat-hanh/$APP.conf" || exit 2
: "${SRC:?}" "${KHOA:?}" "${KIEM_URL:?}" "${SAO_LUU:?ghi lệnh sao lưu, hoặc KHONG nếu app không có dữ liệu}"
TT=/var/lib/tu-phat-hanh; mkdir -p "$TT"
exec 9>"$TT/$APP.lock"; flock -n 9 || exit 0
exec >>"/var/log/tu-phat-hanh-$APP.log" 2>&1
ghi() { echo "$(date -Is) $*"; }
hong() { echo "$moi" >"$TT/$APP.loi"; ghi "LỖI: $* (commit ${moi:0:7} sẽ không thử lại)"; exit 1; }
song() {
  local i
  for i in $(seq 1 30); do
    [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 "$KIEM_URL")" = 200 ] && return 0
    sleep 3
  done
  return 1
}
quay_lui() {
  ghi "quay lui về ${cu:0:7}"
  git reset -q --hard "$cu" && docker compose build </dev/null && docker compose up -d </dev/null && song \
    && ghi "đã quay lui, bản cũ chạy tốt" || ghi "!! QUAY LUI KHÔNG ĐẠT, cần người xử lý ngay"
}

cd "$SRC" || exit 1
export GIT_SSH_COMMAND="ssh -i $KHOA -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"
git fetch -q origin main || { ghi "không kéo được GitHub, lượt sau thử lại"; exit 1; }
moi=$(git rev-parse origin/main)
# Chỉ ghi .dang-chay khi đã phát hành đạt, nên máy tắt giữa chừng thì lượt sau làm lại.
cu=$(cat "$TT/$APP.dang-chay" 2>/dev/null || git rev-parse HEAD)
[ -f "$TT/$APP.dang-chay" ] && [ "$moi" = "$cu" ] && exit 0
[ "$moi" = "$(cat "$TT/$APP.loi" 2>/dev/null)" ] && exit 0

ghi "bắt đầu ${cu:0:7} -> ${moi:0:7}"
[ -z "$(git status --porcelain --untracked-files=no)" ] || hong "có tệp sửa tay trong $SRC, không ghi đè"
if [ "$SAO_LUU" != KHONG ]; then bash -c "$SAO_LUU" </dev/null || hong "sao lưu không được"; fi
git reset -q --hard "$moi" || hong "không chuyển được mã nguồn"
docker compose build </dev/null || { quay_lui; hong "build"; }
if [ -n "${MIGRATION:-}" ]; then bash -c "$MIGRATION" </dev/null || { quay_lui; hong "migration"; }; fi
docker compose up -d </dev/null || { quay_lui; hong "khởi động"; }
song || { quay_lui; hong "kiểm tra $KIEM_URL"; }
echo "$moi" >"$TT/$APP.dang-chay"; rm -f "$TT/$APP.loi"
ghi "XONG ${moi:0:7}"
```

`/etc/systemd/system/tu-phat-hanh@.service`:
```ini
[Unit]
Description=Tu phat hanh %i tu GitHub
After=network-online.target docker.service
Wants=network-online.target

[Service]
Type=oneshot
Environment=HOME=/root
ExecStart=/usr/local/bin/tu-phat-hanh %i
```

`/etc/systemd/system/tu-phat-hanh@.timer`:
```ini
[Unit]
Description=Kiem tra ban moi cua %i moi phut

[Timer]
OnBootSec=3min
OnUnitActiveSec=1min
AccuracySec=15s

[Install]
WantedBy=timers.target
```

### B5. Cấu hình của app
`/etc/tu-phat-hanh/<app>.conf`, quyền 600, chủ root (tệp này được chạy như mã). Không ghi mật khẩu vào đây, để trong `.env`:
```bash
SRC=/docker/<app>
KHOA=/root/.ssh/<app>-deploy
KIEM_URL=https://<tên miền>/<đường dẫn sức khoẻ>
# Chạy trong SRC. Phải trả lỗi khi sao lưu hỏng. App không có dữ liệu thì ghi: SAO_LUU=KHONG
SAO_LUU='set -o pipefail; mkdir -p /root/sao-luu && docker compose exec -T db pg_dump -U <user> <csdl> | gzip > /root/sao-luu/<app>-$(date +%F-%H%M).sql.gz'
# Bỏ dòng này nếu app tự chạy migration lúc khởi động hoặc không có CSDL
MIGRATION='docker compose run --rm --no-deps app <lệnh migration>'
```
Lệnh sao lưu trên là mẫu cho PostgreSQL: đổi theo CSDL thật, chạy thử và kiểm tệp ra không rỗng. Nhắc anh dọn bản sao lưu cũ.

### B6. Bật và thử
```bash
systemctl daemon-reload
systemctl start tu-phat-hanh@<app>.service     # lần đầu: phát hành main hiện tại
tail -50 /var/log/tu-phat-hanh-<app>.log       # phải có dòng XONG
systemctl enable --now tu-phat-hanh@<app>.timer
```
Sau đó gộp một PR nhỏ thật và làm A4. Chỉ báo "đã cài xong" khi thấy commit đó trên VPS.

- Phát hành lại commit đã lỗi (vd lỗi do mạng): xoá `/var/lib/tu-phat-hanh/<app>.loi`.
- Tạm dừng: `systemctl disable --now tu-phat-hanh@<app>.timer`.

### B7. Ghi lại
Mở PR thêm vào `CLAUDE.md` của repo: gộp `main` là lên bản thật, tên miền, tệp nhật ký, cách tạm dừng. Xoá hướng dẫn phát hành cũ nếu còn.

## Bảng các repo đã tự phát hành (24/12/2026, kiểm lại trước khi dựa vào)

Trên máy chủ `179.197.254.170`:

| Repo | Chu kỳ | Nhật ký | Kiểm sức khoẻ | Tự quay lui |
|---|---|---|---|---|
| qlda-tucduyen | 1 phút | `/var/log/qlda-cap-nhat.log`, `/var/log/qlda-phat-hanh.log` | `https://qlda.homever.vn/dang-nhap` | Có |
| HV-Dutoan | 1 phút | `/var/log/dutoan-cap-nhat.log` | trong container `:3010/api/v1/suc-khoe`, `:3000/` | Có |
| tat-manager | 1 phút | `/var/log/tat-manager-cap-nhat.log` | trong container `:3000/health` | Có |
| tien-ich-van-phong | 1 phút | `/var/log/tienich-cap-nhat.log`, `/var/log/tienich-phat-hanh.log` | trong container `:3101/api/suc-khoe` | Có |
| noithat | 1 phút | `/var/log/noithat-phat-hanh.log` | trong container `:4100/api/suc-khoe`, `:3100/dang-nhap` | Có |
| pmkettoan | 3 phút | `/var/log/pmkettoan-tu-cap-nhat.log` | web `/dang-nhap` | **Không** |

Trong container Hermes (script ở `/docker/hermes-agent-iwp2/data/scripts`, nhật ký ở `/docker/hermes-agent-iwp2/data/logs`):

| Repo | Chu kỳ | Script | Tự quay lui |
|---|---|---|---|
| mt-render-ai | 1 phút | `render-ai-cap-nhat.sh` | Có theo ghi chú trong script, chưa kiểm |
| gia-vien-web | 1 phút | `gia-vien-web-cap-nhat.sh` | **Không**, bản cũ ở `site.old` |
| phanmem-web | 1 phút | `phanmem-web-cap-nhat.sh` | **Không** |
| sukienso | 1 phút | `sukienso-phat-hanh.sh` (đẩy sang VPS cá nhân) | **Không** |
| tinh-modul | 2 phút | `tinh-modul-deploy.sh` | **Không** |

qlns-hc và du-toan-chao-thau có webhook phát hành sang VPS cá nhân, chưa kiểm chi tiết. Repo không có trong bảng: coi như chưa cài, kiểm lại theo bước 0.
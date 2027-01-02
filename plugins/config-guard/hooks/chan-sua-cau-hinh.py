#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""config-guard — chặn sửa TỆP CẤU HÌNH KIỂM TRA đã tồn tại (hook PreToolUse của Claude Code).

VÌ SAO: khi bị kiểm tra đỏ, agent hay sửa chính tệp cấu hình lint/format (hoặc tệp ignore) cho qua,
thay vì sửa mã cho đúng. Hook này chặn đường đó và chỉ cho sửa MÃ.

Nguồn gốc ý tưởng: dự án ECC (`affaan-m/ECC`, MIT) — `scripts/hooks/config-protection.js`.
Bản này viết lại bằng Python cho gọn, chỉ phụ thuộc thư viện chuẩn (không cần Node).

HỢP ĐỒNG HOOK (Claude Code, PreToolUse):
  stdin : JSON {"tool_name":"Write","tool_input":{"file_path":"...","edits":[{"file_path":"..."}]}, ...}
  exit 0 = cho phép
  exit 2 = CHẶN, nội dung stderr được đưa lại cho Claude đọc

QUY TẮC:
  - Chặn khi đường dẫn ĐÍCH DANH là tệp cấu hình kiểm tra ĐÃ TỒN TẠI (kể cả symlink hỏng).
  - TẠO MỚI tệp cấu hình thì VẪN CHO (dự án mới cần dựng cấu hình) — không có gì để "hạ chuẩn".
  - Gặp lỗi bất thường khi kiểm sự tồn tại (EACCES, EPERM, ELOOP…) thì COI NHƯ CÓ ⇒ không hạ chuẩn âm thầm.
  - Payload quá lớn bị cắt ⇒ CHẶN (không mở đường vòng).
  - Mọi nhánh bỏ qua đều ghi 1 dòng ra stderr: fail-open nhưng KHÔNG im lặng.

MỞ RỘNG mà không phải sửa mã:
CONFIG_GUARD_EXTRA="/đường/dẫn/a.json:/đường/dẫn/b.json"   # so theo đường dẫn tuyệt đối
CONFIG_GUARD_EXTRA_NAMES="my-lint.json:other-lint.toml"    # so theo TÊN tệp
CONFIG_GUARD_DISABLE=1                                      # tắt hẳn (cho phép tất cả)
CONFIG_GUARD_LOG="/tmp/config-guard.log"                    # ghi lại mỗi lần hook chạy (kiểm chứng/soát)
"""
import json
import os
import re
import sys

MAX_BYTES = 1024 * 1024

# Tên tệp cấu hình kiểm tra (so theo basename, KHÔNG phân biệt hoa/thường)
TEN_BAO_VE = {
    # ESLint (cũ + flat config v9)
    ".eslintrc", ".eslintrc.js", ".eslintrc.cjs", ".eslintrc.mjs", ".eslintrc.json",
    ".eslintrc.yml", ".eslintrc.yaml",
    "eslint.config.js", "eslint.config.mjs", "eslint.config.cjs", "eslint.config.ts",
    "eslint.config.mts", "eslint.config.cts",
    # Prettier
    ".prettierrc", ".prettierrc.js", ".prettierrc.cjs", ".prettierrc.mjs", ".prettierrc.json",
    ".prettierrc.yml", ".prettierrc.yaml", "prettier.config.js", "prettier.config.cjs",
    "prettier.config.mjs",
    # Biome
    "biome.json", "biome.jsonc", ".biome.json", ".biome.jsonc",
    # Ruff (Python) — CỐ Ý KHÔNG gồm pyproject.toml (còn khai dependency, chặn là chặn oan)
    ".ruff.toml", "ruff.toml",
    # Shell / Style / Markdown
    ".shellcheckrc",
    ".stylelintrc", ".stylelintrc.json", ".stylelintrc.yml", ".stylelintrc.yaml",
    ".stylelintrc.js", ".stylelintrc.cjs", ".stylelintrc.mjs",
    "stylelint.config.js", "stylelint.config.cjs", "stylelint.config.mjs",
    "stylelint.config.ts", "stylelint.config.mts", "stylelint.config.cts",
    ".markdownlint.json", ".markdownlint.jsonc", ".markdownlint.yaml", ".markdownlint.yml",
    ".markdownlint.cjs", ".markdownlint.mjs", ".markdownlintrc",
    ".markdownlint-cli2.jsonc", ".markdownlint-cli2.yaml", ".markdownlint-cli2.cjs", ".markdownlint-cli2.mjs",
    # Commitlint
    ".commitlintrc", ".commitlintrc.json", ".commitlintrc.js", ".commitlintrc.cjs",
    ".commitlintrc.yml", ".commitlintrc.yaml",
}

# Mẫu tên bổ sung (regex, so trên basename)
MAU_BAO_VE = [
    # Tệp IGNORE là đường rẻ nhất để làm kiểm tra "qua" mà không sửa mã lẫn cấu hình
    r"^\.(eslint|prettier|stylelint|markdownlint|biome|ruff)ignore$",
    # biến thể .<tool>rc.<ext>
    r"^\.(eslint|prettier|stylelint|markdownlint|commitlint|biome)rc\.[a-z]+$",
    # <tool>.config.<ext> cho các tool đã biết
    r"^(eslint|prettier|stylelint|markdownlint|commitlint|biome|ruff)\.config\.[a-z]+$",
]

TOOL_SUA = {"Write", "Edit", "MultiEdit", "NotebookEdit", "write", "edit", "multiedit"}


def canh_bao(msg):
    sys.stderr.write(f"[config-guard] {msg}\n")


def ghi_nhat_ky(ma, chi_tiet=None):
    """Ghi 1 dòng JSON mỗi lần hook chạy — chỉ khi CONFIG_GUARD_LOG được đặt. Không bao giờ làm hỏng hook."""
    duong = os.environ.get("CONFIG_GUARD_LOG")
    if not duong:
        return
    import datetime
    try:
        with open(duong, "a", encoding="utf-8") as f:
            f.write(json.dumps({"ts": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                                "exit": ma, "pid": os.getpid(), **(chi_tiet or {})}, ensure_ascii=False) + "\n")
    except OSError as e:
        canh_bao(f"không ghi được nhật ký {duong} ({e})")


def them_tu_moi_truong():
    ten = set()
    for x in os.environ.get("CONFIG_GUARD_EXTRA_NAMES", "").split(":"):
        if x.strip():
            ten.add(x.strip().lower())
    duong = {os.path.abspath(os.path.expanduser(x.strip()))
             for x in os.environ.get("CONFIG_GUARD_EXTRA", "").split(":") if x.strip()}
    return ten, duong


def ten_bi_bao_ve(basename, ten_them):
    b = basename.lower()
    if b in TEN_BAO_VE or b in ten_them:
        return True
    return any(re.search(m, b) for m in MAU_BAO_VE)


def ton_tai(p):
    """True nếu có gì đó tồn tại ở p (kể cả symlink hỏng). Lỗi khác ENOENT ⇒ coi như CÓ."""
    try:
        os.lstat(p)
        return True, None
    except FileNotFoundError:
        return False, None
    except OSError as e:
        return True, f"lstat lỗi {e.errno} ({e.strerror}) — coi như tệp CÓ, không hạ chuẩn âm thầm"


def cac_duong_dich(tool_input):
    if not isinstance(tool_input, dict):
        return []
    ung = []
    for k in ("file_path", "file", "path", "notebook_path"):
        v = tool_input.get(k)
        if isinstance(v, str) and v.strip():
            ung.append(v.strip())
    for e in tool_input.get("edits") or []:
        if isinstance(e, dict) and isinstance(e.get("file_path"), str) and e["file_path"].strip():
            ung.append(e["file_path"].strip())
    # giữ thứ tự, bỏ trùng
    ra, thay = [], set()
    for u in ung:
        a = os.path.abspath(os.path.expanduser(u))
        if a not in thay:
            thay.add(a)
            ra.append(a)
    return ra


def main():
    if os.environ.get("CONFIG_GUARD_DISABLE") == "1":
        canh_bao("CONFIG_GUARD_DISABLE=1 — hook tắt, cho phép tất cả")
        return 0

    raw = sys.stdin.buffer.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        sys.stderr.write(
            f"BLOCKED: payload hook lớn hơn {MAX_BYTES} byte — từ chối cho qua vì có thể đã bị cắt.\n"
            "Thử lại với thao tác sửa nhỏ hơn, hoặc tắt hook một cách có ý thức "
            "(CONFIG_GUARD_DISABLE=1).\n")
        return 2
    if not raw.strip():
        canh_bao("payload rỗng — cho qua")
        return 0
    try:
        payload = json.loads(raw.decode("utf-8", "replace"))
    except ValueError as e:
        canh_bao(f"payload không phải JSON ({e}) — cho qua")
        return 0
    if not isinstance(payload, dict):
        canh_bao("payload không phải object — cho qua")
        return 0

    tool = str(payload.get("tool_name") or payload.get("tool") or "")
    if tool not in TOOL_SUA:
        return 0                                    # không phải công cụ sửa tệp

    ten_them, duong_them = them_tu_moi_truong()
    for p in cac_duong_dich(payload.get("tool_input") or {}):
        ten = os.path.basename(p)
        if not (ten_bi_bao_ve(ten, ten_them) or p in duong_them):
            continue
        co, loi = ton_tai(p)
        if loi:
            canh_bao(loi)
        if not co:
            canh_bao(f"{p}: tệp cấu hình chưa tồn tại — cho phép TẠO MỚI")
            continue
        sys.stderr.write(
            f"BLOCKED: `{ten}` là tệp cấu hình kiểm tra và ĐÃ TỒN TẠI ({p}).\n"
            "Sửa tệp này là HẠ CHUẨN KIỂM TRA cho qua — hãy sửa MÃ (hoặc sửa dữ liệu) cho đúng.\n"
            "Nếu thật sự cần đổi cấu hình: nhờ người dùng đổi, hoặc tạm đặt CONFIG_GUARD_DISABLE=1 "
            "cho phiên đó (và nói rõ lý do).\n")
        return 2
    return 0


if __name__ == "__main__":
    ma = 0
    chi_tiet = {}
    try:
        raw = sys.stdin.buffer.read(0)     # không đọc lại; chỉ để giữ chỗ nếu cần
    except Exception:
        pass
    try:
        ma = main()
    except Exception as e:                            # fail-open nhưng phải ồn
        canh_bao(f"lỗi ngoài dự kiến ({type(e).__name__}: {e}) — cho qua")
        ma = 0
    ghi_nhat_ky(ma, chi_tiet)
    sys.exit(ma)

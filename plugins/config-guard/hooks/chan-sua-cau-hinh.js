#!/usr/bin/env node
/**
 * config-guard — chặn sửa TỆP CẤU HÌNH KIỂM TRA đã tồn tại (hook PreToolUse của Claude Code).
 *
 * VÌ SAO: khi bị kiểm tra đỏ, agent hay sửa chính tệp cấu hình lint/format (hoặc tệp ignore) cho qua,
 * thay vì sửa mã cho đúng. Hook này chặn đường đó và chỉ cho sửa MÃ.
 *
 * Nguồn gốc ý tưởng: dự án ECC (`affaan-m/ECC`, MIT) — `scripts/hooks/config-protection.js`.
 * Bản này viết lại độc lập cho repo này, chỉ dùng thư viện chuẩn của Node (Claude Code luôn có Node).
 *
 * HỢP ĐỒNG HOOK (Claude Code, PreToolUse):
 *   stdin : JSON {"tool_name":"Write","tool_input":{"file_path":"...","edits":[{"file_path":"..."}]}}
 *   exit 0 = cho phép · exit 2 = CHẶN (nội dung stderr được đưa lại cho Claude đọc)
 *
 * QUY TẮC:
 *  - Chặn khi đường dẫn đích danh là tệp cấu hình kiểm tra ĐÃ TỒN TẠI (kể cả symlink hỏng).
 *  - TẠO MỚI tệp cấu hình thì VẪN CHO (dự án mới cần dựng cấu hình).
 *  - Lỗi bất thường khi kiểm sự tồn tại (EACCES/EPERM/ELOOP…) ⇒ COI NHƯ CÓ (không hạ chuẩn âm thầm).
 *  - Payload quá lớn bị cắt ⇒ CHẶN (không mở đường vòng).
 *  - Mọi nhánh bỏ qua đều ghi 1 dòng ra stderr: fail-open nhưng KHÔNG im lặng.
 *
 * MỞ RỘNG không cần sửa mã:
 *   CONFIG_GUARD_EXTRA="/đường/a.json:/đường/b.json"   (so theo đường dẫn tuyệt đối)
 *   CONFIG_GUARD_EXTRA_NAMES="my-lint.json:other.toml" (so theo TÊN tệp)
 *   CONFIG_GUARD_DISABLE=1                              (tắt hẳn)
 *   CONFIG_GUARD_LOG="/tmp/config-guard.log"            (ghi lại mỗi lần hook chạy — để kiểm chứng/soát)
 */

'use strict';

const fs = require('fs');
const path = require('path');

const MAX_BYTES = 1024 * 1024;

const TEN_BAO_VE = new Set([
  // ESLint (cũ + flat config v9)
  '.eslintrc', '.eslintrc.js', '.eslintrc.cjs', '.eslintrc.mjs', '.eslintrc.json',
  '.eslintrc.yml', '.eslintrc.yaml',
  'eslint.config.js', 'eslint.config.mjs', 'eslint.config.cjs', 'eslint.config.ts',
  'eslint.config.mts', 'eslint.config.cts',
  // Prettier
  '.prettierrc', '.prettierrc.js', '.prettierrc.cjs', '.prettierrc.mjs', '.prettierrc.json',
  '.prettierrc.yml', '.prettierrc.yaml', 'prettier.config.js', 'prettier.config.cjs',
  'prettier.config.mjs',
  // Biome
  'biome.json', 'biome.jsonc', '.biome.json', '.biome.jsonc',
  // Ruff — CỐ Ý KHÔNG gồm pyproject.toml (còn khai dependency, chặn là chặn oan)
  '.ruff.toml', 'ruff.toml',
  // Shell / Style / Markdown
  '.shellcheckrc',
  '.stylelintrc', '.stylelintrc.json', '.stylelintrc.yml', '.stylelintrc.yaml',
  '.stylelintrc.js', '.stylelintrc.cjs', '.stylelintrc.mjs',
  'stylelint.config.js', 'stylelint.config.cjs', 'stylelint.config.mjs',
  'stylelint.config.ts', 'stylelint.config.mts', 'stylelint.config.cts',
  '.markdownlint.json', '.markdownlint.jsonc', '.markdownlint.yaml', '.markdownlint.yml',
  '.markdownlint.cjs', '.markdownlint.mjs', '.markdownlintrc',
  '.markdownlint-cli2.jsonc', '.markdownlint-cli2.yaml', '.markdownlint-cli2.cjs', '.markdownlint-cli2.mjs',
  // Commitlint
  '.commitlintrc', '.commitlintrc.json', '.commitlintrc.js', '.commitlintrc.cjs',
  '.commitlintrc.yml', '.commitlintrc.yaml',
]);

const MAU_BAO_VE = [
  // Tệp IGNORE là đường rẻ nhất để làm kiểm tra "qua" mà không sửa mã lẫn cấu hình
  /^\.(eslint|prettier|stylelint|markdownlint|biome|ruff)ignore$/,
  /^\.(eslint|prettier|stylelint|markdownlint|commitlint|biome)rc\.[a-z]+$/,
  /^(eslint|prettier|stylelint|markdownlint|commitlint|biome|ruff)\.config\.[a-z]+$/,
];

const TOOL_SUA = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit', 'write', 'edit', 'multiedit']);

function canhBao(msg) {
  process.stderr.write(`[config-guard] ${msg}\n`);
}

/** Ghi nhật ký mỗi lần hook chạy (chỉ khi CONFIG_GUARD_LOG được đặt). Không bao giờ làm hỏng hook. */
function ghiNhatKy(ma, chiTiet) {
  const duong = process.env.CONFIG_GUARD_LOG;
  if (!duong) return;
  try {
    fs.appendFileSync(
      duong,
      JSON.stringify({ ts: new Date().toISOString(), exit: ma, pid: process.pid, ...chiTiet }) + '\n'
    );
  } catch (e) {
    canhBao(`không ghi được nhật ký ${duong} (${e && e.message})`);
  }
}

function tenBiBaoVe(basename, tenThem) {
  const b = basename.toLowerCase();
  if (TEN_BAO_VE.has(b) || tenThem.has(b)) return true;
  return MAU_BAO_VE.some((re) => re.test(b));
}

/** true nếu có gì đó tồn tại ở p (kể cả symlink hỏng). Lỗi khác ENOENT ⇒ coi như CÓ. */
function tonTai(p) {
  try {
    fs.lstatSync(p);
    return { co: true, loi: null };
  } catch (err) {
    if (err && err.code === 'ENOENT') return { co: false, loi: null };
    return { co: true, loi: `lstat lỗi ${err && err.code} — coi như tệp CÓ, không hạ chuẩn âm thầm` };
  }
}

function cacDuongDich(toolInput) {
  if (!toolInput || typeof toolInput !== 'object') return [];
  const ung = [];
  for (const k of ['file_path', 'file', 'path', 'notebook_path']) {
    const v = toolInput[k];
    if (typeof v === 'string' && v.trim()) ung.push(v.trim());
  }
  const edits = Array.isArray(toolInput.edits) ? toolInput.edits : [];
  for (const e of edits) {
    if (e && typeof e === 'object' && typeof e.file_path === 'string' && e.file_path.trim()) {
      ung.push(e.file_path.trim());
    }
  }
  const ra = [];
  const thay = new Set();
  for (const u of ung) {
    const a = path.resolve(u.replace(/^~(?=$|\/)/, process.env.HOME || '~'));
    if (!thay.has(a)) {
      thay.add(a);
      ra.push(a);
    }
  }
  return ra;
}

function themTuMoiTruong() {
  const ten = new Set(
    (process.env.CONFIG_GUARD_EXTRA_NAMES || '').split(':').map((x) => x.trim().toLowerCase()).filter(Boolean)
  );
  const duong = new Set(
    (process.env.CONFIG_GUARD_EXTRA || '')
      .split(':').map((x) => x.trim()).filter(Boolean)
      .map((x) => path.resolve(x.replace(/^~(?=$|\/)/, process.env.HOME || '~')))
  );
  return { ten, duong };
}

/** Trả về mã thoát (0 = cho phép, 2 = chặn). */
function run(rawBuf) {
  if (process.env.CONFIG_GUARD_DISABLE === '1') {
    canhBao('CONFIG_GUARD_DISABLE=1 — hook tắt, cho phép tất cả');
    return 0;
  }
  if (rawBuf.length > MAX_BYTES) {
    process.stderr.write(
      `BLOCKED: payload hook lớn hơn ${MAX_BYTES} byte — từ chối cho qua vì có thể đã bị cắt.\n` +
        'Thử lại với thao tác sửa nhỏ hơn, hoặc tắt hook một cách có ý thức (CONFIG_GUARD_DISABLE=1).\n'
    );
    return 2;
  }
  const raw = rawBuf.toString('utf8').trim();
  if (!raw) {
    canhBao('payload rỗng — cho qua');
    return 0;
  }
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch (e) {
    canhBao(`payload không phải JSON (${e.message}) — cho qua`);
    return 0;
  }
  if (!payload || typeof payload !== 'object') {
    canhBao('payload không phải object — cho qua');
    return 0;
  }
  const tool = String(payload.tool_name || payload.tool || '');
  if (!TOOL_SUA.has(tool)) return 0; // không phải công cụ sửa tệp

  const { ten: tenThem, duong: duongThem } = themTuMoiTruong();
  for (const p of cacDuongDich(payload.tool_input || {})) {
    const ten = path.basename(p);
    if (!(tenBiBaoVe(ten, tenThem) || duongThem.has(p))) continue;
    const { co, loi } = tonTai(p);
    if (loi) canhBao(loi);
    if (!co) {
      canhBao(`${p}: tệp cấu hình chưa tồn tại — cho phép TẠO MỚI`);
      continue;
    }
    process.stderr.write(
      `BLOCKED: \`${ten}\` là tệp cấu hình kiểm tra và ĐÃ TỒN TẠI (${p}).\n` +
        'Sửa tệp này là HẠ CHUẨN KIỂM TRA cho qua — hãy sửa MÃ (hoặc sửa dữ liệu) cho đúng.\n' +
        'Nếu thật sự cần đổi cấu hình: nhờ người dùng đổi, hoặc tạm đặt CONFIG_GUARD_DISABLE=1 ' +
        'cho phiên đó (và nói rõ lý do).\n'
    );
    return 2;
  }
  return 0;
}

let buf = Buffer.alloc(0);
process.stdin.on('data', (d) => {
  buf = Buffer.concat([buf, d]);
  if (buf.length > MAX_BYTES) {
    // đọc tiếp cho tới EOF nhưng giữ trạng thái quá lớn
  }
});
process.stdin.on('end', () => {
  let ma;
  let chiTiet = {};
  try {
    const p = JSON.parse(buf.toString('utf8') || '{}');
    chiTiet = { tool: p.tool_name || p.tool || null, paths: cacDuongDich(p.tool_input || {}).slice(0, 5) };
  } catch (e) {
    chiTiet = { tool: null, paths: [], note: 'payload khong doc duoc' };
  }
  try {
    ma = run(buf);
  } catch (e) {
    canhBao(`lỗi ngoài dự kiến (${e && e.name}: ${e && e.message}) — cho qua`);
    ma = 0;
  }
  ghiNhatKy(ma, chiTiet);
  process.exit(ma);
});
process.stdin.on('error', (e) => {
  canhBao(`lỗi đọc stdin (${e && e.message}) — cho qua`);
  process.exit(0);
});

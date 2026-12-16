#!/usr/bin/env node
// sokinl-dns.mjs — dựng zone sokinl.io.vn trên Cloudflare, chép nguyên DNS mail của Tino
// và thêm subdomain trỏ vào các tunnel đang chạy cho kimminso.com (chuyển dần, kimminso hết hạn 22/03/2027).
//
// Dùng:  node tools/cf/sokinl-dns.mjs            # chỉ xem (dry-run): trạng thái zone, NS cần đổi, bản ghi thiếu/lệch
//        node tools/cf/sokinl-dns.mjs --apply    # ghi bản ghi thiếu/lệch (không xoá bản ghi lạ)
//        node tools/cf/sokinl-dns.mjs --create   # tạo zone nếu chưa có (token cần quyền Zone:Edit)
// Khoá: CLOUDFLARE_API_TOKEN trong ~/.config/sokinl/secrets.env (Zone:Read + DNS:Edit cho sokinl.io.vn).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSecret } from '../lib/secrets.mjs';

const ZONE = 'sokinl.io.vn';
const API = 'https://api.cloudflare.com/client/v4';
const HERE = dirname(fileURLToPath(import.meta.url));
const args = new Set(process.argv.slice(2));

// Tunnel đang chạy trên Mac mini (~/.cloudflared/*.yml). Subdomain mới trỏ cùng tunnel với bản kimminso.
const TUNNELS = {
  studio: '3ee8c7df-0cea-4891-8f21-335fab86bfc6',
  editor: '3ee8c7df-0cea-4891-8f21-335fab86bfc6',
  // house, dsh (tunnel f21efb97…) có Cloudflare Access: chỉ thêm DNS SAU khi gắn Access cho *.sokinl.io.vn
  // (Access từ chối zone còn pending). Thêm sớm là lộ Agent GUI ra internet.
  framejam: 'ebd634df-d83f-43e2-9bd1-76c405432512',
};

function desiredRecords() {
  const snap = JSON.parse(readFileSync(join(HERE, 'sokinl-tino-snapshot.json'), 'utf8'));
  const tunnelRecs = Object.entries(TUNNELS).map(([sub, id]) => ({
    type: 'CNAME', name: `${sub}.${ZONE}`, content: `${id}.cfargotunnel.com`, proxied: true,
  }));
  return [...snap.records, ...tunnelRecs];
}

async function cf(token, path, init = {}) {
  const res = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });
  const body = await res.json().catch(() => ({}));
  if (!body.success) {
    const msg = (body.errors || []).map((e) => `${e.code} ${e.message}`).join('; ') || res.status;
    throw new Error(`${init.method || 'GET'} ${path}: ${msg}`);
  }
  return body;
}

const norm = (s) => String(s || '').replace(/^"|"$/g, '').replace(/\.$/, '').toLowerCase();
const sameKey = (a, b) => a.type === b.type && norm(a.name) === norm(b.name)
  && (a.type === 'TXT' || a.type === 'MX' ? norm(a.content) === norm(b.content) : true);

async function main() {
  const token = getSecret('CLOUDFLARE_API_TOKEN');
  if (!token) {
    console.error('Thiếu CLOUDFLARE_API_TOKEN trong ~/.config/sokinl/secrets.env');
    process.exit(2);
  }
  let { result: zones } = await cf(token, `/zones?name=${ZONE}`);
  if (!zones.length && args.has('--create')) {
    const { result: accts } = await cf(token, '/accounts');
    const { result: z } = await cf(token, '/zones', {
      method: 'POST', body: JSON.stringify({ name: ZONE, account: { id: accts[0].id }, type: 'full' }),
    });
    zones = [z];
    console.log(`Đã tạo zone ${ZONE}`);
  }
  if (!zones.length) {
    console.error(`Chưa có zone ${ZONE} trong tài khoản của token. Chạy lại với --create.`);
    process.exit(3);
  }
  const zone = zones[0];
  console.log(`ZONE ${ZONE} status=${zone.status} plan=${zone.plan?.name}`);
  console.log(`NS cần đặt ở Tino: ${zone.name_servers.join(', ')}`);

  const { result: existing } = await cf(token, `/zones/${zone.id}/dns_records?per_page=500`);
  let todo = 0;
  for (const want of desiredRecords()) {
    const have = existing.find((r) => sameKey(r, want));
    const differs = have && (norm(have.content) !== norm(want.content)
      || (want.priority != null && have.priority !== want.priority)
      || (want.proxied != null && have.proxied !== want.proxied));
    if (have && !differs) { console.log(`OK    ${want.type} ${want.name}`); continue; }
    todo++;
    const label = have ? 'SỬA ' : 'THÊM';
    console.log(`${label}  ${want.type} ${want.name} -> ${want.content.slice(0, 60)}`);
    if (!args.has('--apply')) continue;
    const body = JSON.stringify({ ttl: 1, ...want });
    if (have) await cf(token, `/zones/${zone.id}/dns_records/${have.id}`, { method: 'PUT', body });
    else await cf(token, `/zones/${zone.id}/dns_records`, { method: 'POST', body });
  }
  const extra = existing.filter((r) => !desiredRecords().some((w) => sameKey(r, w)));
  for (const r of extra) console.log(`LẠ   ${r.type} ${r.name} -> ${String(r.content).slice(0, 60)} (giữ nguyên)`);
  console.log(todo === 0 ? 'DNS đủ.' : args.has('--apply') ? `Đã ghi ${todo} bản ghi.` : `${todo} bản ghi cần ghi (thêm --apply).`);
}

main().catch((e) => { console.error('LỖI', e.message); process.exit(1); });

// Tầng chấm điểm QC-1000. Công thức khoá ở spec §8.3 / §14.2:
// 1 điểm 1 tiêu chí, mẫu số = 1000 - N/A có duyệt, P0 là quyền phủ quyết.
// N/A không có duyệt thì bản chạy KHÔNG HỢP LỆ (exit 2) bất kể điểm.
export const THRESHOLD = 985;

// Trần N/A theo design §8.3 (tổng N/A <= 50). Chỉ báo cáo, không tự đổi kết luận,
// để runner quyết định exit 2 theo hợp đồng của nó.
export const NA_CAP = 50;

function round1(value) {
  return Math.round(value * 10) / 10;
}

export function scoreRun(results = [], criteria = [], signoff = {}) {
  const resultList = Array.isArray(results) ? results.filter(Boolean) : [];
  const criteriaList = Array.isArray(criteria) ? criteria.filter(Boolean) : [];
  const approvedNa = new Set(
    (Array.isArray(signoff?.p0ApprovedNa) ? signoff.p0ApprovedNa : []).map((id) => String(id)),
  );

  const byId = new Map();
  for (const item of resultList) {
    if (item && item.id !== undefined && item.id !== null) byId.set(String(item.id), item);
  }

  // Tiêu chí là nguồn chân lý cho mẫu số; kết quả thiếu thì tính là fail.
  const rows =
    criteriaList.length > 0
      ? criteriaList.map((criterion) => ({
          id: String(criterion.id),
          prio: criterion.prio,
          result: byId.get(String(criterion.id)),
        }))
      : resultList.map((item) => ({ id: String(item.id), prio: undefined, result: item }));

  let pass = 0;
  let na = 0;
  let naApproved = 0;
  let naUnapproved = 0;
  let p0Fail = 0;
  let measuredCount = 0;
  const p0FailIds = [];

  for (const row of rows) {
    const skipped = row.result?.skipped === true;
    const ok = row.result?.ok === true && !skipped;
    const approved = approvedNa.has(row.id);

    if (skipped) {
      na += 1;
      if (approved) naApproved += 1;
      else naUnapproved += 1;
    } else {
      measuredCount += 1;
      if (ok) pass += 1;
    }

    const isP0 = String(row.prio ?? "").toUpperCase() === "P0";
    // P0 được duyệt N/A thì không tính là P0 fail (design §8.3: P0 không được N/A
    // trừ khi có dòng duyệt tay trong qc-signoff.json).
    const excusedBySignoff = skipped && approved;
    if (isP0 && !excusedBySignoff && !ok) {
      p0Fail += 1;
      p0FailIds.push(row.id);
    }
  }

  const total = rows.length;
  const fail = Math.max(0, total - pass - na);
  const denominator = total - naApproved;
  const score = denominator > 0 ? round1((1000 * pass) / denominator) : 0;

  const verdict =
    naUnapproved > 0 ? "KHÔNG HỢP LỆ" : score >= THRESHOLD && p0Fail === 0 ? "ĐẠT" : "KHÔNG ĐẠT";
  const exitCode = naUnapproved > 0 ? 2 : verdict === "ĐẠT" ? 0 : 1;

  return {
    total,
    pass,
    fail,
    na,
    naApproved,
    naUnapproved,
    measuredCount,
    // "points" giữ cho biên bản: 1 điểm 1 tiêu chí, cùng giá trị với score đã chuẩn hoá.
    points: score,
    score,
    p0Fail,
    p0FailIds,
    verdict,
    exitCode,
    threshold: THRESHOLD,
    naCap: NA_CAP,
    naCapExceeded: na > NA_CAP,
  };
}

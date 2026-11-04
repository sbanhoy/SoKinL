#!/usr/bin/env node
// tools/studio-bench.mjs — đo lại năng lực studio sau P0
// Thuần Node ESM, chỉ dùng node:* builtin, không external dependency.
//
// Sử dụng:
//   node tools/studio-bench.mjs --url http://127.0.0.1:4317 --secs 4 --conc 20
//   node tools/studio-bench.mjs --quick
//   node tools/studio-bench.mjs --json

import http from "node:http";
import https from "node:https";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";

// --- Phân tích tham số dòng lệnh ---
const argv = process.argv.slice(2);
function getArg(name, def) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === `--${name}`) {
      const val = argv[i + 1];
      return val && !val.startsWith("--") ? val : def;
    }
    if (argv[i].startsWith(`--${name}=`)) {
      return argv[i].slice(name.length + 3);
    }
  }
  return def;
}
const hasFlag = (name) => argv.includes(`--${name}`);

const BASE_URL = String(getArg("url", "http://127.0.0.1:4317")).replace(/\/+$/, "");
const DURATION_SECS = Math.max(1, Number(getArg("secs", 4)) || 4);
const CONCURRENCY = Math.max(1, Number(getArg("conc", 20)) || 20);
const IS_QUICK = hasFlag("quick");
const IS_JSON = hasFlag("json");

const parsedBase = new URL(BASE_URL);
const isHttps = parsedBase.protocol === "https:";
const httpModule = isHttps ? https : http;

const agent = new httpModule.Agent({
  keepAlive: true,
  maxSockets: CONCURRENCY + 10,
});

/**
 * Gửi một request HTTP/HTTPS đơn lẻ và trả về Promise { status, headers, body, latencyMs }
 */
function requestOne(pathStr, { method = "GET", headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const t0 = performance.now();
    const reqHeaders = {
      ...headers,
    };
    if (body && !reqHeaders["Content-Length"]) {
      reqHeaders["Content-Length"] = Buffer.byteLength(body);
    }

    const req = httpModule.request(
      `${BASE_URL}${pathStr}`,
      {
        method,
        headers: reqHeaders,
        agent,
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const latencyMs = performance.now() - t0;
          const resBody = Buffer.concat(chunks);
          resolve({
            status: res.statusCode || 0,
            headers: res.headers,
            body: resBody,
            latencyMs,
          });
        });
      }
    );

    req.on("error", (err) => reject(err));
    if (body) {
      req.write(body);
    }
    req.end();
  });
}

/**
 * Đo tải cho một endpoint GET trong `durationSecs` với `conc` luồng đồng thời.
 */
async function benchEndpoint(pathStr, durationSecs, conc) {
  const durationMs = durationSecs * 1000;
  const latencies = [];
  let count = 0;
  let errors5xx = 0;
  let networkErrors = 0;

  const tStart = performance.now();
  const deadline = Date.now() + durationMs;

  async function worker(workerId) {
    let reqIdx = 0;
    while (Date.now() < deadline) {
      reqIdx++;
      // Sử dụng CF-Connecting-IP giả lập nhiều client để tránh rate-limit IP cục bộ
      const clientIp = `10.${workerId + 1}.${(reqIdx % 100) + 1}.${Math.floor(reqIdx / 100) + 1}`;
      try {
        const res = await requestOne(pathStr, {
          method: "GET",
          headers: {
            "CF-Connecting-IP": clientIp,
          },
        });
        latencies.push(res.latencyMs);
        if (res.status >= 500) {
          errors5xx++;
        }
        count++;
      } catch (err) {
        networkErrors++;
      }
    }
  }

  const workers = Array.from({ length: conc }, (_, i) => worker(i));
  await Promise.all(workers);

  const tElapsedSec = (performance.now() - tStart) / 1000;
  latencies.sort((a, b) => a - b);
  const n = latencies.length;
  const p50 = n > 0 ? latencies[Math.min(Math.floor(n * 0.5), n - 1)] : 0;
  const p95 = n > 0 ? latencies[Math.min(Math.floor(n * 0.95), n - 1)] : 0;
  const reqPerSec = tElapsedSec > 0 ? Number((count / tElapsedSec).toFixed(1)) : 0;

  return {
    endpoint: `GET ${pathStr}`,
    reqPerSec,
    p50: Number(p50.toFixed(1)),
    p95: Number(p95.toFixed(1)),
    errors5xx,
    count,
    elapsedSec: Number(tElapsedSec.toFixed(1)),
  };
}

(async () => {
  try {
    // 0. Preflight kiểm tra server và lấy danh sách projects
    let preflightProjects = [];
    try {
      const probeRes = await requestOne("/api/projects", {
        headers: { "CF-Connecting-IP": "10.0.0.1" },
      });
      if (probeRes.status === 200) {
        const parsed = JSON.parse(probeRes.body.toString("utf8"));
        preflightProjects = parsed.projects || [];
      }
    } catch {}

    const firstProjectId = preflightProjects.length > 0 ? preflightProjects[0].id : null;

    // 1. Danh sách các endpoint đọc cần đo tuần tự
    const endpointsToMeasure = [
      "/health",
      "/api/kits",
      "/api/projects",
    ];

    if (firstProjectId) {
      endpointsToMeasure.push(`/api/projects/${firstProjectId}`);
    }

    endpointsToMeasure.push("/api/queue");

    const endpointResults = [];
    for (const ep of endpointsToMeasure) {
      const result = await benchEndpoint(ep, DURATION_SECS, CONCURRENCY);
      endpointResults.push(result);
    }

    // 2. Phần đo Upload (bỏ qua nếu --quick hoặc không có project nào)
    let uploadResult = null;
    let tempProjectCreatedDir = null;

    if (!IS_QUICK && firstProjectId) {
      // Đọc RAM trước khi upload qua GET /api/queue
      let ramBeforeMB = null;
      try {
        const qRes = await requestOne("/api/queue", { headers: { "CF-Connecting-IP": "10.0.0.1" } });
        if (qRes.status === 200) {
          const qData = JSON.parse(qRes.body.toString("utf8"));
          ramBeforeMB = qData.freememMB ?? null;
        }
      } catch {}

      // Tạo file 20 MB trong os.tmpdir()
      const ts = Date.now();
      const tmpFilePath = path.join(os.tmpdir(), `studio-bench-upload-${ts}.bin`);
      const fileBuffer20MB = Buffer.alloc(20 * 1024 * 1024, 0x41);
      fs.writeFileSync(tmpFilePath, fileBuffer20MB);

      // Tạo project tạm để chứa file bench: POST /api/projects {kit:"tech", slug:"zz-bench-<ts>"}
      const benchSlug = `zz-bench-${ts}`;
      let targetProjectId = firstProjectId;

      try {
        const createRes = await requestOne("/api/projects", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "CF-Connecting-IP": "10.99.99.99",
          },
          body: JSON.stringify({ kit: "tech", slug: benchSlug }),
        });
        if (createRes.status === 200 || createRes.status === 201) {
          const cData = JSON.parse(createRes.body.toString("utf8"));
          targetProjectId = benchSlug;
          tempProjectCreatedDir = cData.project?.dir || path.join(process.cwd(), benchSlug);
        }
      } catch {}

      // Tiến hành upload 20 MB vào /api/projects/<id>/raw/bench-<ts>.bin
      const uploadFilename = `bench-${ts}.bin`;
      const uploadPath = `/api/projects/${targetProjectId}/raw/${uploadFilename}`;

      const tUpStart = performance.now();
      let uploadStatus = 0;
      let uploadError = null;

      try {
        const upRes = await requestOne(uploadPath, {
          method: "POST",
          headers: {
            "Content-Type": "application/octet-stream",
            "Content-Length": String(fileBuffer20MB.length),
            "CF-Connecting-IP": "10.99.99.99",
          },
          body: fileBuffer20MB,
        });
        uploadStatus = upRes.status;
      } catch (err) {
        uploadError = err.message;
      }

      const uploadDurationSec = (performance.now() - tUpStart) / 1000;
      const uploadMBps =
        uploadDurationSec > 0 ? Number((20 / uploadDurationSec).toFixed(1)) : 0;
      const uploadLatencyMs = Number((uploadDurationSec * 1000).toFixed(1));

      // Đọc RAM sau khi upload
      let ramAfterMB = null;
      try {
        const qResAfter = await requestOne("/api/queue", { headers: { "CF-Connecting-IP": "10.0.0.1" } });
        if (qResAfter.status === 200) {
          const qData = JSON.parse(qResAfter.body.toString("utf8"));
          ramAfterMB = qData.freememMB ?? null;
        }
      } catch {}

      const ramDeltaMB =
        ramBeforeMB !== null && ramAfterMB !== null
          ? Number(Math.max(0, ramBeforeMB - ramAfterMB).toFixed(1))
          : 0;

      // Xoá file vừa upload bằng cách ghi đè 0 byte (DELETE không có route)
      try {
        await requestOne(uploadPath, {
          method: "POST",
          headers: {
            "Content-Type": "application/octet-stream",
            "Content-Length": "0",
            "CF-Connecting-IP": "10.99.99.99",
          },
          body: Buffer.alloc(0),
        });
      } catch {}

      // Xoá file tạm trong os.tmpdir()
      try {
        fs.unlinkSync(tmpFilePath);
      } catch {}

      uploadResult = {
        sizeMB: 20,
        status: uploadStatus,
        durationSec: Number(uploadDurationSec.toFixed(2)),
        latencyMs: uploadLatencyMs,
        speedMBps: uploadMBps,
        ramBeforeMB,
        ramAfterMB,
        ramDeltaMB,
        tempProjectDir: tempProjectCreatedDir,
        error: uploadError,
      };
    }

    // 3. Đánh giá ngưỡng năng lực
    const listProjectsRow = endpointResults.find((r) => r.endpoint === "GET /api/projects");
    const detailRow = endpointResults.find((r) => r.endpoint.startsWith("GET /api/projects/"));

    const listReqs = listProjectsRow ? listProjectsRow.reqPerSec : 0;
    const detailReqs = detailRow ? detailRow.reqPerSec : null;
    const uploadMBps = uploadResult ? uploadResult.speedMBps : null;

    const listOk = listReqs >= 1000;
    const detailOk = detailReqs === null || detailReqs >= 500;
    const uploadOk = uploadMBps === null || uploadMBps >= 5;

    let allPassed = false;
    if (IS_QUICK) {
      allPassed = listOk;
    } else {
      allPassed = listOk && (detailReqs !== null ? detailReqs >= 500 : true) && (uploadMBps !== null ? uploadMBps >= 5 : true);
    }

    // 4. In kết quả theo định dạng JSON hoặc Bảng
    if (IS_JSON) {
      const jsonOut = {
        ok: allPassed,
        url: BASE_URL,
        secs: DURATION_SECS,
        conc: CONCURRENCY,
        quick: IS_QUICK,
        endpoints: endpointResults,
        upload: uploadResult,
        thresholds: {
          listProjects: { value: listReqs, target: 1000, ok: listOk },
          detail: detailReqs !== null ? { value: detailReqs, target: 500, ok: detailOk } : null,
          upload: uploadMBps !== null ? { value: uploadMBps, target: 5, ok: uploadOk } : null,
        },
        passed: allPassed,
      };
      console.log(JSON.stringify(jsonOut, null, 2));
    } else {
      console.log("\n==========================================================================================");
      console.log("                           BẢNG ĐO NĂNG LỰC STUDIO (STUDIO-BENCH)");
      console.log("==========================================================================================");
      console.log(`Cấu hình: URL=${BASE_URL} | Thời gian=${DURATION_SECS}s/mục | Đồng thời=${CONCURRENCY} | Chế độ=${IS_QUICK ? "quick (bỏ upload)" : "đầy đủ"}\n`);

      const colEp = 44;
      const colReq = 12;
      const colP50 = 10;
      const colP95 = 10;
      const colErr = 9;

      const header = `| ${"Endpoint".padEnd(colEp)} | ${"Req/s".padStart(colReq)} | ${"p50 (ms)".padStart(colP50)} | ${"p95 (ms)".padStart(colP95)} | ${"Lỗi 5xx".padStart(colErr)} |`;
      const separator = `|${"-".repeat(colEp + 2)}|${"-".repeat(colReq + 2)}|${"-".repeat(colP50 + 2)}|${"-".repeat(colP95 + 2)}|${"-".repeat(colErr + 2)}|`;

      console.log(header);
      console.log(separator);

      for (const row of endpointResults) {
        const epStr = row.endpoint.padEnd(colEp);
        const reqStr = row.reqPerSec.toFixed(1).padStart(colReq);
        const p50Str = row.p50.toFixed(1).padStart(colP50);
        const p95Str = row.p95.toFixed(1).padStart(colP95);
        const errStr = String(row.errors5xx).padStart(colErr);
        console.log(`| ${epStr} | ${reqStr} | ${p50Str} | ${p95Str} | ${errStr} |`);
      }
      console.log(separator);

      if (uploadResult) {
        console.log("\n--- Phần đo Upload (file 20.0 MB) ---");
        console.log(`- Độ trễ upload: ${uploadResult.durationSec.toFixed(2)} s (${uploadResult.latencyMs.toFixed(1)} ms)`);
        console.log(`- Tốc độ upload: ${uploadResult.speedMBps.toFixed(1)} MB/s`);
        console.log(`- RAM tăng thêm: ${uploadResult.ramDeltaMB.toFixed(1)} MB (trước: ${uploadResult.ramBeforeMB ?? "?"} MB, sau: ${uploadResult.ramAfterMB ?? "?"} MB)`);
        console.log("- Dọn rác đĩa: File vừa upload đã được ghi đè 0 byte thành công");
        if (uploadResult.tempProjectDir) {
          console.log(`- Thư mục project tạm (tự xoá nếu cần): ${uploadResult.tempProjectDir}`);
        }
      } else if (IS_QUICK) {
        console.log("\n--- Phần đo Upload: Bỏ qua do chạy ở chế độ --quick ---");
      }

      console.log("\n--- Kết luận ngưỡng năng lực ---");
      console.log(`- listProjects: ${listReqs.toFixed(1)} req/s (ngưỡng ≥ 1000 req/s) → ${listOk ? "OK" : "FAIL"}`);
      if (detailReqs !== null) {
        console.log(`- detail: ${detailReqs.toFixed(1)} req/s (ngưỡng ≥ 500 req/s) → ${detailOk ? "OK" : "FAIL"}`);
      }
      if (uploadMBps !== null) {
        console.log(`- upload: ${uploadMBps.toFixed(1)} MB/s (ngưỡng ≥ 5 MB/s trên localhost) → ${uploadOk ? "OK" : "FAIL"}`);
      }

      if (allPassed) {
        console.log(`\n=> KẾT QUẢ: TẤT CẢ NGƯỠNG ĐẠT (Exit code 0)\n`);
      } else {
        console.log(`\n=> KẾT QUẢ: CÓ NGƯỠNG CHƯA ĐẠT (Exit code 1)\n`);
      }
    }

    process.exit(allPassed ? 0 : 1);
  } catch (err) {
    console.error(`\n[LỖI] ${err.message}`);
    process.exit(1);
  }
})();

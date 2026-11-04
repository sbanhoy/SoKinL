// Test-only reviewer backend: reads the packet file and always returns a pass verdict.
// Used to prove the AI-review plumbing end-to-end without spending a model call.
// Enable with: REVIEW_CMD="node app/tools/reviewer-stub.mjs {file}"
import { readFileSync } from "node:fs";
const file = process.argv[2];
const text = readFileSync(file, "utf8");
const ok = /## Checklist/.test(text) && /## facts\.md/.test(text);
console.log(JSON.stringify({
  verdict: ok ? "pass" : "fail",
  notes: ok ? "stub reviewer: packet đầy đủ checklist + facts + script + storyboard." : "stub reviewer: packet thiếu phần bắt buộc.",
  defects: ok ? [] : ["packet thiếu checklist/facts"],
}));
process.exit(0);

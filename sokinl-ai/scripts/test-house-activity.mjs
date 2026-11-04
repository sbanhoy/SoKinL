import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { emitHouseActivity, deptForProject, projectName } from '../app/house-activity.mjs';

const testFile = process.env.HOUSE_ACTIVITY_FILE || '/tmp/house-editor-test.jsonl';
process.env.HOUSE_ACTIVITY_FILE = testFile;

try {
  if (fs.existsSync(testFile)) {
    fs.unlinkSync(testFile);
  }
} catch {}

console.log('--- TEST HOUSE ACTIVITY (EDITOR) ---');

try {
  // Test 1: emit 2 events vào file
  const ok1 = emitHouseActivity({
    task: 'Tạo project promo-test',
    phase: 'khởi tạo',
    progress: 0,
    project: 'promo-test',
    dept: 'p1',
    state: 'working',
  });
  assert.strictEqual(ok1, true, 'emitHouseActivity event 1 phải thành công');

  const ok2 = emitHouseActivity({
    task: 'Tạo project promo-test',
    phase: 'khởi tạo',
    progress: 100,
    project: 'promo-test',
    dept: 'p1',
    state: 'idle',
  });
  assert.strictEqual(ok2, true, 'emitHouseActivity event 2 phải thành công');

  assert.strictEqual(fs.existsSync(testFile), true, 'File test JSONL phải được tạo');

  const content = fs.readFileSync(testFile, 'utf8').trim();
  const lines = content.split('\n').filter(Boolean);
  assert.strictEqual(lines.length, 2, 'File phải chứa đúng 2 dòng JSONL');

  const line1 = JSON.parse(lines[0]);
  assert.strictEqual(line1.source, 'editor', 'Line 1 source phải là editor');
  assert.ok(line1.ts, 'Line 1 phải có ts');
  assert.ok(line1.event_id, 'Line 1 phải có event_id');
  assert.strictEqual(line1.dept, 'p1');
  assert.strictEqual(line1.state, 'working');
  assert.strictEqual(line1.task, 'Tạo project promo-test');
  assert.strictEqual(line1.progress, 0);

  const line2 = JSON.parse(lines[1]);
  assert.strictEqual(line2.source, 'editor', 'Line 2 source phải là editor');
  assert.ok(line2.ts, 'Line 2 phải có ts');
  assert.ok(line2.event_id, 'Line 2 phải có event_id');
  assert.strictEqual(line2.state, 'idle');
  assert.strictEqual(line2.progress, 100);

  console.log('PASS 1: emitHouseActivity ghi đúng 2 dòng JSONL chuẩn schema (source=editor)');

  // Test 2: Đường dẫn không hợp lệ / không thể tạo -> no-op không throw
  process.env.HOUSE_ACTIVITY_FILE = '/dev/null/forbidden/cannot/write/activity.jsonl';
  let threw = false;
  try {
    const res = emitHouseActivity({ task: 'Test error path' });
    assert.strictEqual(res, false, 'Khi path lỗi phải trả false');
  } catch {
    threw = true;
  }
  assert.strictEqual(threw, false, 'emitHouseActivity không được throw khi gặp lỗi path');
  console.log('PASS 2: Path không tồn tại / lỗi -> no-op không throw');

  // Test 3: projectName và deptForProject helpers
  assert.strictEqual(projectName('/tmp/test-project'), 'test-project');
  assert.strictEqual(deptForProject('/tmp/nonexistent-project-dir'), 'p1');
  console.log('PASS 3: Helpers projectName và deptForProject hoạt động đúng');

  console.log('ALL PASS: test-house-activity.mjs hoàn thành xuất sắc.');
  process.exit(0);
} catch (err) {
  console.error('FAIL test-house-activity.mjs:', err);
  process.exit(1);
} finally {
  try {
    if (fs.existsSync(testFile)) {
      fs.unlinkSync(testFile);
    }
  } catch {}
}

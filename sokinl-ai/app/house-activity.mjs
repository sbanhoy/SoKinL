import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SOKINL_AI_ROOT = path.resolve(__dirname, '..');

// Xác định đường dẫn file activity.jsonl (tôn trọng HOUSE_ACTIVITY_FILE)
export function getHouseActivityFilePath() {
  if (process.env.HOUSE_ACTIVITY_FILE) {
    return path.resolve(process.env.HOUSE_ACTIVITY_FILE);
  }
  return path.resolve(SOKINL_AI_ROOT, '..', 'sokinl-house', 'data', 'activity.jsonl');
}

// Lấy tên project từ thư mục
export function projectName(dir) {
  if (!dir) return 'unknown';
  return path.basename(dir);
}

// Đọc metadata project nếu có
export function projectMeta(projectDir) {
  if (!projectDir) return null;
  try {
    const candidates = [
      path.join(projectDir, 'project.json'),
      path.join(projectDir, 'meta.json'),
      path.join(projectDir, 'data', 'project.json'),
    ];
    for (const p of candidates) {
      if (fs.existsSync(p)) {
        return JSON.parse(fs.readFileSync(p, 'utf8'));
      }
    }
  } catch {
    // bỏ qua lỗi đọc file
  }
  return null;
}

// Lấy department của project (mặc định p1 - studio video)
export function deptForProject(projectDir) {
  const meta = projectMeta(projectDir);
  if (meta && meta.dept) {
    const norm = String(meta.dept).toLowerCase().trim();
    if (norm) return norm;
  }
  return 'p1';
}

// Ghi event vào bus activity của house (append JSONL, source=editor, không bao giờ throw)
export function emitHouseActivity(event) {
  try {
    if (!event || typeof event !== 'object') return false;
    const targetPath = getHouseActivityFilePath();
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      try {
        fs.mkdirSync(dir, { recursive: true });
      } catch {
        return false;
      }
    }

    const payload = {
      ts: event.ts || new Date().toISOString(),
      source: event.source || 'editor',
      dept: event.dept || 'p1',
      event_id: event.event_id || randomUUID(),
      ...event,
    };

    fs.appendFileSync(targetPath, JSON.stringify(payload) + '\n', 'utf8');
    return true;
  } catch {
    // Không bao giờ throw
    return false;
  }
}

export default {
  getHouseActivityFilePath,
  projectName,
  projectMeta,
  deptForProject,
  emitHouseActivity,
};

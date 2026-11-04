// rules.mjs — Danh sách rule kiểm tra GSAP cho studio engine theo GSAP-CONTRACT.md
// Đủ 16 mã kiểm tra tĩnh cho HyperFrames/CDP renderer

/**
 * Tìm vị trí đóng ngoặc tương ứng (bỏ qua string và comment)
 */
function findClosingParen(str, openIdx) {
  let depth = 0;
  let inStr = null;
  for (let i = openIdx; i < str.length; i++) {
    const ch = str[i];
    const prev = i > 0 ? str[i - 1] : "";
    if (inStr) {
      if (ch === inStr && prev !== "\\") inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Tách danh sách đối số ở depth 0
 */
function splitArgs(argsStr) {
  const args = [];
  let cur = "";
  let parenDepth = 0;
  let braceDepth = 0;
  let bracketDepth = 0;
  let inStr = null;

  for (let i = 0; i < argsStr.length; i++) {
    const ch = argsStr[i];
    const prev = i > 0 ? argsStr[i - 1] : "";
    if (inStr) {
      cur += ch;
      if (ch === inStr && prev !== "\\") inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      cur += ch;
      continue;
    }
    if (ch === "(") parenDepth++;
    else if (ch === ")") parenDepth--;
    else if (ch === "{") braceDepth++;
    else if (ch === "}") braceDepth--;
    else if (ch === "[") bracketDepth++;
    else if (ch === "]") bracketDepth--;

    if (ch === "," && parenDepth === 0 && braceDepth === 0 && bracketDepth === 0) {
      args.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}

/**
 * Tìm phạm vi các khối thân hàm renderAt hoặc hàm animate (t)
 */
function findAnimateFunctionBodies(content) {
  const bodies = [];
  // Tìm window.renderAt hoặc renderAt
  // hoặc function animate(t), (t) =>, function(t)
  const animFuncRegex = /(?:window\.)?renderAt\s*=\s*(?:async\s*)?(?:function\s*)?\([^)]*\)\s*=>|(?:window\.)?renderAt\s*=\s*async\s*function\s*\([^)]*\)|function\s+renderAt\s*\([^)]*\)|(?:async\s*)?function\s*\w*\s*\(\s*t\b[^)]*\)|(?:async\s*)?\(\s*t\b[^)]*\)\s*=>/g;
  let match;
  while ((match = animFuncRegex.exec(content)) !== null) {
    const startIdx = content.indexOf("{", match.index);
    if (startIdx === -1) continue;
    let depth = 0;
    let inStr = null;
    let endIdx = -1;
    for (let i = startIdx; i < content.length; i++) {
      const ch = content[i];
      const prev = i > 0 ? content[i - 1] : "";
      if (inStr) {
        if (ch === inStr && prev !== "\\") inStr = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        inStr = ch;
        continue;
      }
      if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) {
          endIdx = i;
          break;
        }
      }
    }
    if (endIdx !== -1) {
      bodies.push({ start: startIdx, end: endIdx, isRenderAt: /renderAt/.test(match[0]) });
    }
  }
  return bodies;
}

/**
 * Tính số dòng từ index ký tự
 */
function getLineFromIndex(content, index) {
  let line = 1;
  for (let i = 0; i < index && i < content.length; i++) {
    if (content[i] === "\n") line++;
  }
  return line;
}

export const RULES = [
  {
    id: "G-SEEK-01",
    severity: "error",
    re: /\b(?:Date\.now|performance\.now|new\s+Date)\b/,
    message: "Không dùng Date.now(), performance.now() hoặc new Date() trong engine",
    hint: "dùng mốc từ TIMING/SCENES để đảm bảo render tất định",
  },
  {
    id: "G-SEEK-02",
    severity: "error",
    re: /\bMath\.random\s*\(/,
    message: "Không dùng Math.random() không seed trong engine",
    hint: "dùng kit.rng(seed) hoặc gsap.utils.random(..., seedFn)",
  },
  {
    id: "G-SEEK-03",
    severity: "error",
    message: "gsap.timeline() phải có paused: true để renderer seek từng frame",
    hint: "thêm { paused: true } vào config khởi tạo timeline",
    test: (content, lines) => {
      const findings = [];
      const regex = /\bgsap\.timeline\s*\(/g;
      let match;
      while ((match = regex.exec(content)) !== null) {
        const openParen = match.index + match[0].length - 1;
        const closeParen = findClosingParen(content, openParen);
        const argsStr = closeParen !== -1 ? content.slice(openParen + 1, closeParen).trim() : "";
        if (!argsStr || !/\bpaused\s*:\s*(?:true|!0)\b/.test(argsStr)) {
          const line = getLineFromIndex(content, match.index);
          findings.push({ line, snippet: lines[line - 1].trim() });
        }
      }
      return findings;
    },
  },
  {
    id: "G-SEEK-04",
    severity: "error",
    message: "File engine không có window.__timelines và không có renderAt",
    hint: "đăng ký window.__timelines.main = tl hoặc định nghĩa window.renderAt(t)",
    test: (content, lines, filePath) => {
      // Chỉ áp dụng cho file thật sự dựng timeline (file scene phụ do MotionKit điều khiển thì bỏ qua)
      if (filePath && filePath.endsWith(".css")) return [];
      if (!/gsap\s*\.\s*timeline\s*\(/.test(content)) return [];
      const hasTimeline = /(?:window\.)?__timelines\b/.test(content);
      const hasRenderAt = /(?:window\.)?renderAt\b/.test(content);
      if (!hasTimeline && !hasRenderAt) {
        return [{ line: 1, snippet: lines[0] ? lines[0].trim() : "" }];
      }
      return [];
    },
  },
  {
    id: "G-SEEK-05",
    severity: "error",
    re: /\bsetInterval\s*\(/,
    message: "Không dùng setInterval() trong engine; driver frame do renderer điều khiển",
    hint: "dùng timeline GSAP hoặc object đếm + onUpdate",
  },
  {
    id: "G-SEEK-06",
    severity: "warn",
    message: "requestAnimationFrame() ngoài window.renderAt gây lệch nhịp frame",
    hint: "chỉ dùng rAF trong thân hàm window.renderAt để chờ paint",
    test: (content, lines) => {
      const findings = [];
      const bodies = findAnimateFunctionBodies(content).filter((b) => b.isRenderAt);
      const regex = /\brequestAnimationFrame\s*\(/g;
      let match;
      while ((match = regex.exec(content)) !== null) {
        const pos = match.index;
        const insideRenderAt = bodies.some((b) => pos >= b.start && pos <= b.end);
        if (!insideRenderAt) {
          const line = getLineFromIndex(content, pos);
          findings.push({ line, snippet: lines[line - 1].trim() });
        }
      }
      return findings;
    },
  },
  {
    id: "G-SEEK-07",
    severity: "error",
    re: /\bgsap\.(?:ticker|globalTimeline)\b/,
    message: "Không cấu hình hoặc sửa đổi gsap.ticker / gsap.globalTimeline",
    hint: "bỏ ticker/globalTimeline để renderer chủ động điều khiển thời gian",
  },
  {
    id: "G-TL-01",
    severity: "warn",
    re: /\bdelay\s*:\s*(?:[0-9.]+|["'][^"']+["'])/,
    message: "Không dùng delay: trong tween của timeline; dùng position parameter",
    hint: "chuyển delay thành position parameter như '+=0.2' hoặc 'label+=0.2'",
  },
  {
    id: "G-TL-02",
    severity: "warn",
    message: "fromTo() ở mốc thời gian > 0 thiếu immediateRender: false trong toVars",
    hint: "thêm immediateRender: false vào vars thứ hai (toVars) của fromTo",
    test: (content, lines) => {
      const findings = [];
      const regex = /\b(?:\w+\.)?fromTo\s*\(/g;
      let match;
      while ((match = regex.exec(content)) !== null) {
        const openParen = match.index + match[0].length - 1;
        const closeParen = findClosingParen(content, openParen);
        if (closeParen === -1) continue;
        const argsStr = content.slice(openParen + 1, closeParen);
        const args = splitArgs(argsStr);
        // Signature: fromTo(target, fromVars, toVars, position)
        if (args.length >= 4) {
          const toVars = args[2];
          const pos = args[3].trim();
          // Mốc 0 hoặc "0" thì không báo lỗi
          const isZero = pos === "0" || pos === '"0"' || pos === "'0'";
          if (!isZero) {
            if (!/\bimmediateRender\b/.test(toVars)) {
              const line = getLineFromIndex(content, match.index);
              findings.push({ line, snippet: lines[line - 1].trim() });
            }
          }
        }
      }
      return findings;
    },
  },
  {
    id: "G-COMP-01",
    severity: "warn",
    re: /@keyframes\b|\banimation\s*:\s*[^;\n]+/i,
    message: "Không dùng CSS @keyframes hoặc animation: trong engine",
    hint: "chuyển sang GSAP timeline để seek chính xác theo frame",
  },
  {
    id: "G-COMP-02",
    severity: "warn",
    message: "Ghi style.width/height/top/left trong hàm animate gây layout thrashing",
    hint: "dùng transform (x, y, scaleX, scaleY) thay thế style hình học",
    test: (content, lines) => {
      const findings = [];
      const bodies = findAnimateFunctionBodies(content);
      if (bodies.length === 0) return [];
      const regex = /\.style\.(?:width|height|top|left)\s*=/g;
      let match;
      while ((match = regex.exec(content)) !== null) {
        const pos = match.index;
        const insideAnimate = bodies.some((b) => pos >= b.start && pos <= b.end);
        if (insideAnimate) {
          const line = getLineFromIndex(content, pos);
          findings.push({ line, snippet: lines[line - 1].trim() });
        }
      }
      return findings;
    },
  },
  {
    id: "G-COMP-03",
    severity: "info",
    message: "will-change xuất hiện trên > 6 selector; chỉ đặt trên phần tử animate",
    hint: "giới hạn will-change trên các layer chính để tránh tốn GPU memory",
    test: (content, lines) => {
      const matches = [];
      const regex = /\bwill-change\s*:/gi;
      let match;
      while ((match = regex.exec(content)) !== null) {
        const line = getLineFromIndex(content, match.index);
        matches.push({ line, snippet: lines[line - 1].trim() });
      }
      if (matches.length > 6) {
        return matches;
      }
      return [];
    },
  },
  {
    id: "G-PLUG-01",
    severity: "error",
    message: "Dùng plugin GSAP nhưng chưa gọi gsap.registerPlugin(...)",
    hint: "thêm gsap.registerPlugin(PluginName) trước khi dùng plugin",
    test: (content, lines) => {
      const findings = [];
      const plugins = [
        { name: "SplitText", re: /\bSplitText\b/ },
        { name: "MotionPathPlugin", re: /\bMotionPathPlugin\b|\bmotionPath\s*:/ },
        { name: "DrawSVGPlugin", re: /\bDrawSVGPlugin\b|\bdrawSVG\s*:/ },
        { name: "MorphSVGPlugin", re: /\bMorphSVGPlugin\b|\bmorphSVG\s*:/ },
        { name: "Flip", re: /\bFlip\.(?:to|from|getState|fit)\b/ },
        { name: "CustomEase", re: /\bCustomEase\b/ },
      ];

      // Tìm các plugin đã đăng ký
      const regRegex = /gsap\.registerPlugin\s*\(([^)]+)\)/g;
      const registered = new Set();
      let rMatch;
      while ((rMatch = regRegex.exec(content)) !== null) {
        const names = rMatch[1].split(",").map((s) => s.trim());
        for (const n of names) registered.add(n);
      }

      for (const p of plugins) {
        if (registered.has(p.name)) continue;
        let match;
        const re = new RegExp(p.re.source, "g");
        while ((match = re.exec(content)) !== null) {
          // Bỏ qua nếu xuất hiện trong comment hoặc chính dòng registerPlugin
          const line = getLineFromIndex(content, match.index);
          const lineText = lines[line - 1] || "";
          if (lineText.includes("registerPlugin")) continue;
          findings.push({
            line,
            snippet: lineText.trim(),
            message: `Dùng ${p.name} mà chưa gọi gsap.registerPlugin(${p.name})`,
          });
          break; // 1 báo lỗi/plugin là đủ
        }
      }
      return findings;
    },
  },
  {
    id: "G-UTIL-01",
    severity: "info",
    re: /(?:function\s+|(?:const|let|var)\s+)(?:clamp01|mapRange|easeOutExpo)\b/,
    message: "Tự viết hàm clamp01/mapRange/easeOutExpo; nên dùng gsap.utils.*",
    hint: "dùng gsap.utils.clamp, gsap.utils.mapRange hoặc GSAP eases có sẵn",
  },
  {
    id: "G-PERF-01",
    severity: "info",
    re: /\b(?:gsap\.config|gsap\.defaults)\s*\(\s*\{[^}]*\bforce3D\s*:\s*true\b/,
    message: "force3D: true toàn cục có thể gây tốn bộ nhớ GPU; chỉ bật khi cần",
    hint: "bật force3D trên từng tween hoặc phần tử chuyển động cụ thể",
  },
  {
    id: "G-RULE-01",
    severity: "warn",
    re: /\/\/\s*gsap-gate:\s*allow\s+[A-Z0-9-]+\s*$/,
    message: "Comment miễn trừ // gsap-gate: allow thiếu lý do sau mã rule",
    hint: "thêm lý do sau mã rule, ví dụ: // gsap-gate: allow [MÃ] lý do cụ thể",
  },
];

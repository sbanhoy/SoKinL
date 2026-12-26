// ChuyenCanh.tsx: nối hai clip thô bất kỳ bằng chuyển cảnh kiểu @melissaortarealtor.
//   <ChuyenCanh kieu="mirror-edge-whip-pan" a={{ video: "x/a.mp4" }} b={{ video: "x/b.mp4" }} bd={40} huong="trai" />
// Trước bd hiện cảnh a, từ bd tới bd + dai là hiệu ứng, sau đó là cảnh b. Clip ngang tự cắt giữa cho vừa khung; `lech` dời điểm cắt.
// Chữ đặt SAU component này trong cây (nằm trên) thì đứng yên và nét suốt cú chuyển, đúng cách cô ấy làm.
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, OffthreadVideo, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CHUYEN, type Huong, TEN_CHUYEN, type TrangThai, luc } from "./nhip";
import { DINH, MANH } from "./mau.glsl";

/** `lech` 0..1: điểm giữ lại khi cắt clip ngang thành dọc, 0,5 = giữa. */
export type Nguon = ({ video: string; /** khung bắt đầu trong clip */ tuKhung?: number } | { anh: string }) & { lech?: number };
export type ChuyenCanhProps = { kieu: string; a: Nguon; b: Nguon; /** khung bắt đầu hiệu ứng */ bd: number; huong?: Huong };

const coNguon = (s: CanvasImageSource): [number, number] => {
  const x = s as HTMLImageElement & HTMLVideoElement & HTMLCanvasElement;
  return [x.naturalWidth || x.videoWidth || x.width, x.naturalHeight || x.videoHeight || x.height];
};
/** Lớp nguồn ẩn: giao điểm ảnh của khung hiện tại cho WebGL. */
const LayKhung: React.FC<{ n: Nguon; nhan: (s: CanvasImageSource) => void }> = ({ n, nhan }) => {
  const anh = "anh" in n ? n.anh : null;
  useLayoutEffect(() => {
    if (!anh) return;
    const cho = delayRender(`nạp ${anh}`);
    const i = new Image();
    i.onload = () => { nhan(i); continueRender(cho); };
    i.onerror = () => cancelRender(new Error(`ChuyenCanh: không mở được ${anh}`));
    i.src = staticFile(anh);
    return () => continueRender(cho);
  }, [anh, nhan]);
  return "video" in n ? <OffthreadVideo src={staticFile(n.video)} trimBefore={n.tuKhung} muted onVideoFrame={nhan} style={{ position: "absolute", width: 2, height: 2, opacity: 0 }} /> : null;
};

const TEN_BIEN = ["A", "B", "khung", "m0", "m1", "moi", "sang", "mau", "net", "tim", "ro", "rem", "giay", "tan", "hat", "luotNhoe"] as const;
type May = { gl: WebGL2RenderingContext; bien: Record<(typeof TEN_BIEN)[number], WebGLUniformLocation | null>; anh: [WebGLTexture, WebGLTexture]; phu: CanvasRenderingContext2D };
const dungMay = (c: HTMLCanvasElement): May => {
  const gl = c.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false });
  if (!gl) throw new Error("ChuyenCanh: máy này không mở được WebGL2 (thử --gl=angle hoặc --gl=swangle)");
  const dich = (loai: number, ma: string) => { const s = gl.createShader(loai)!; gl.shaderSource(s, ma); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`shader: ${gl.getShaderInfoLog(s)}`); return s; };
  const p = gl.createProgram()!;
  gl.attachShader(p, dich(gl.VERTEX_SHADER, DINH)); gl.attachShader(p, dich(gl.FRAGMENT_SHADER, MANH)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`shader: ${gl.getProgramInfoLog(p)}`);
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(p, "p")); gl.vertexAttribPointer(gl.getAttribLocation(p, "p"), 2, gl.FLOAT, false, 0, 0);
  const tao = (so: number) => {
    const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0 + so); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const d of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, d, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  };
  const bien = Object.fromEntries(TEN_BIEN.map((n) => [n, gl.getUniformLocation(p, n)])) as May["bien"];
  const anh: May["anh"] = [tao(0), tao(1)];
  gl.uniform1i(bien.A, 0); gl.uniform1i(bien.B, 1);
  const phu = document.createElement("canvas"); phu.width = c.width; phu.height = c.height;
  return { gl, bien, anh, phu: phu.getContext("2d")! };
};
const napAnh = ({ gl, phu }: May, so: number, s: CanvasImageSource, lech: number) => {
  const { width: W, height: H } = phu.canvas; const [w, h] = coNguon(s); const k = Math.max(W / w, H / h);
  phu.drawImage(s, (W - w * k) * lech, (H - h * k) / 2, w * k, h * k);
  gl.activeTexture(gl.TEXTURE0 + so); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, phu.canvas);
};
const rad = (d: number) => (d * Math.PI) / 180;
/** Trục y của shader hướng lên, của khung hình hướng xuống. */
const vecMay = (s: TrangThai): [number, number, number, number] => [s.x, -s.y, s.ti, rad(s.xoay)];

export const ChuyenCanh: React.FC<ChuyenCanhProps> = ({ kieu, a, b, bd, huong = "trai" }) => {
  const H = CHUYEN[kieu];
  if (!H) throw new Error(`Không có chuyển cảnh «${kieu}». Có: ${TEN_CHUYEN.join(", ")}`);
  const { width, height, fps } = useVideoConfig();
  const f = useCurrentFrame();
  const k = ((f - bd) * 30) / fps;
  const canvas = useRef<HTMLCanvasElement>(null); const may = useRef<May | null>(null);
  const [ka, datA] = useState<CanvasImageSource | null>(null); const [kb, datB] = useState<CanvasImageSource | null>(null);
  const nhanA = useCallback((s: CanvasImageSource) => datA(() => s), []); const nhanB = useCallback((s: CanvasImageSource) => datB(() => s), []);
  const dang = k >= 0 && k < H.dai;
  useLayoutEffect(() => {
    if (!dang || !canvas.current || !ka || !kb) return;
    try {
      const m = (may.current ??= dungMay(canvas.current)); const { gl, bien } = m;
      napAnh(m, 0, ka, a.lech ?? 0.5); napAnh(m, 1, kb, b.lech ?? 0.5);
      // cửa trập mở trước mốc khung; không bao giờ trung bình lẫn máy của cảnh cũ với cảnh mới
      const s1 = luc(kieu, k, huong); const kTruoc = k >= H.doi ? Math.max(H.doi, k - H.trap) : Math.max(0, k - H.trap);
      let s0 = luc(kieu, kTruoc, huong);
      let s2 = s1;
      if (H.trap && k >= H.doi && k - H.doi < 0.01) { const s = luc(kieu, k + 1, huong); s0 = { ...s1, x: 2 * s1.x - s.x, y: 2 * s1.y - s.y, ti: s1.ti * (s1.ti / s.ti), xoay: 2 * s1.xoay - s.xoay }; s2 = s1; }
      const v0 = vecMay(s0); const v1 = vecMay(s2);
      const di = Math.hypot((v1[0] - v0[0]) * width, (v1[1] - v0[1]) * height) + Math.abs(v1[2] - v0[2]) * height * 0.5 + Math.abs(v1[3] - v0[3]) * height * 0.5;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(bien.khung, width, height); gl.uniform4f(bien.m0, ...v0); gl.uniform4f(bien.m1, ...v1);
      for (const t of ["moi", "sang", "mau", "net", "tim", "ro", "rem", "giay", "tan"] as const) gl.uniform1f(bien[t], s1[t]);
      gl.uniform1f(bien.hat, (f % 97) * 0.137); gl.uniform1f(bien.luotNhoe, H.trap && di > 1.5 ? Math.min(96, Math.max(12, Math.ceil(di / 6))) : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
    } catch (e) { cancelRender(e); }
  });
  const phang = (n: Nguon) => { const st: React.CSSProperties = { position: "absolute", inset: 0, width, height, objectFit: "cover", objectPosition: `${(n.lech ?? 0.5) * 100}% 50%` }; return "video" in n ? <OffthreadVideo src={staticFile(n.video)} trimBefore={n.tuKhung} muted style={st} /> : <img src={staticFile(n.anh)} style={st} />; };
  if (!dang) return <AbsoluteFill>{phang(k < 0 ? a : b)}</AbsoluteFill>;
  return (
    <AbsoluteFill>
      <LayKhung n={a} nhan={nhanA} /><LayKhung n={b} nhan={nhanB} />
      <canvas ref={canvas} width={width} height={height} style={{ position: "absolute", inset: 0 }} />
    </AbsoluteFill>
  );
};

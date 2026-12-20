// Dây chuyền lắp ráp drone 650 mm (khung carbon, 4 động cơ, mạch bay), 400 chiếc/ngày, 2 ca.
// Pro Việt hoá từ examples/drone-line của AirsupHQ/factory-skill (MIT), 19/12/2026. Số liệu do bộ DES tính.
FactorySkill.define({
  id: 'drone-line-vi',
  prompt: 'dây chuyền lắp ráp drone',
  title: 'Dây chuyền lắp ráp drone',
  product: { name: 'drone', unit: 'chiếc', perToken: 1 },
  demand: { perDay: 400 },
  calendar: { shifts: 2, hoursPerShift: 8, startHour: 7 },
  sizing: { targetUtil: 0.85 },
  release: 'capacity',
  seed: 3,
  stations: [
    { id: 'kit', name: 'Soạn bộ khung', machine: 'kitting', ct: 95, cv: 0.15, buffer: 6, stage: 'frame', input: 'tote', note: 'tấm carbon, tay đỡ, cột, ốc' },
    { id: 'arms', name: 'Lắp tay + đế động cơ', machine: 'bench', ct: 310, cv: 0.15, buffer: 6, after: ['kit'], stage: 'motors', note: '16 ốc, keo khoá ren, 4 động cơ' },
    { id: 'smt', name: 'Dán linh kiện mạch bay', machine: 'smt', ct: 48, cv: 0.04, buffer: 10, mtbf: 8 * 3600, mttr: 20 * 60, stage: 'pcb', input: 'pcbraw', length: 7 },
    { id: 'flash', name: 'Nạp firmware + thử mạch', machine: 'tester', ct: 75, cv: 0.08, buffer: 8, after: ['smt'], yield: 0.98, stage: 'pcb' },
    { id: 'wire', name: 'Đi dây điện tử', machine: 'bench', ct: 420, cv: 0.18, buffer: 6, after: ['arms', 'flash'], stage: 'wired', note: 'ESC, mạch nguồn, cột GPS, bó dây' },
    { id: 'props', name: 'Lắp cánh + pin', machine: 'bench', ct: 130, cv: 0.12, buffer: 6, stage: 'drone' },
    { id: 'cal', name: 'Hiệu chỉnh IMU + la bàn', machine: 'turntable', ct: 190, cv: 0.1, buffer: 6, mtbf: 20 * 3600, mttr: 10 * 60, stage: 'drone' },
    { id: 'fly', name: 'Lồng bay thử', machine: 'cage', ct: 260, cv: 0.15, buffer: 6, yield: 0.97, stage: 'drone', note: 'treo, xoay, failsafe, 4 phút' },
    { id: 'pack', name: 'Đóng hộp', machine: 'packer', ct: 45, cv: 0.1, buffer: 8, stage: 'box' },
  ],
  stages: {
    tote: { shape: 'tote', color: '#3e6ea6' },
    frame: { shape: 'frame', color: '#2b2d31' },
    motors: { shape: 'frame', color: '#2b2d31', motors: true },
    pcbraw: { shape: 'pcb', color: '#2f6b3d' },
    pcb: { shape: 'pcb', color: '#2f6b3d' },
    wired: { shape: 'drone', color: '#2b2d31', props: false },
    drone: { shape: 'drone', color: '#2b2d31' },
    box: { shape: 'box', color: '#e9e4d8' },
  },
})

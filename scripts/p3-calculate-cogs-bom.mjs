import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_FILE = path.join(ROOT_DIR, 'data', 'rnd', 'p3-cogs-bom-report.json');

// Đơn giá vật tư tiêu chuẩn (VND) - Cập nhật 2026
const UNIT_PRICES = {
  PLA_TOUGH_KG: 380000,      // 380k/kg
  PETG_KG: 420000,           // 420k/kg
  ABS_KG: 450000,            // 450k/kg
  RESIN_CLEAR_L: 750000,     // 750k/lít
  KWH_ELECTRICITY: 3500,     // 3.5k/kWh điện sản xuất
  MACHINE_DEPRECIATION_PER_HOUR: 12000, // Khấu hao máy in/giờ
  FINISHING_LABOR_PER_HOUR: 50000,      // Nhân công xử lý hậu kỳ/giờ
};

const PRODUCTS = [
  {
    id: 'hard-case',
    name: 'Vali Chống Sốc Cơ Khí (Hard Case)',
    dept: 'p3',
    sku: 'SKU-HC-2026-01',
    dimensions_mm: { x: 260, y: 190, z: 95 },
    technology: 'FDM (Fused Deposition Modeling)',
    material: 'PETG Technical Grade',
    weight_grams: 450,
    print_time_hours: 12.5,
    power_kw: 0.28,
    post_processing_hours: 0.5,
    hardware: [
      { item: 'Chốt bản lề Inox 304', qty: 4, unit_cost: 6000 },
      { item: 'Khóa gài trợ lực', qty: 2, unit_cost: 15000 },
      { item: 'Gioăng silicon chống nước IP67', qty: 1, unit_cost: 25000 },
      { item: 'Mút xốp chống sốc cắt laser định hình', qty: 1, unit_cost: 45000 }
    ],
    target_margin_pct: 45,
  },
  {
    id: 'tech-gadget',
    name: 'Vỏ Thiết Bị IoT & Cảm Biến Thông Minh',
    dept: 'p3',
    sku: 'SKU-TG-2026-02',
    dimensions_mm: { x: 140, y: 90, z: 45 },
    technology: 'FDM Precision',
    material: 'PLA Tough V2',
    weight_grams: 125,
    print_time_hours: 4.2,
    power_kw: 0.18,
    post_processing_hours: 0.25,
    hardware: [
      { item: 'Tán ren đồng cấy nhiệt M3', qty: 4, unit_cost: 2500 },
      { item: 'Vít lục giác chìm Inox M3x12', qty: 4, unit_cost: 1500 },
      { item: 'Đệm chân cao su chống trượt', qty: 4, unit_cost: 2000 }
    ],
    target_margin_pct: 50,
  },
  {
    id: 'cosmetic-bottle',
    name: 'Chai Mỹ Phẩm Mẫu Cao Cấp Ergonomic',
    dept: 'p3',
    sku: 'SKU-CB-2026-03',
    dimensions_mm: { x: 65, y: 65, z: 175 },
    technology: 'SLA / DLP Resin Photopolymer',
    material: 'Resin Engineering Clear & White',
    weight_grams: 85,
    print_time_hours: 5.5,
    power_kw: 0.12,
    post_processing_hours: 0.75, // Rửa cồn siêu âm + sấy UV + đánh bóng nano
    hardware: [
      { item: 'Đầu bơm vòi xịt serum mạ kim loại', qty: 1, unit_cost: 18000 },
      { item: 'Dung dịch cồn IPA & dung môi rửa', qty: 1, unit_cost: 12000 }
    ],
    target_margin_pct: 55,
  },
  {
    id: 'parametric-crystal',
    name: 'Khối Tinh Thể Khúc Xạ Nghệ Thuật Tham Số',
    dept: 'p3',
    sku: 'SKU-PC-2026-04',
    dimensions_mm: { x: 80, y: 80, z: 120 },
    technology: 'SLA High Precision 0.05mm',
    material: 'Optical Clear Tough Resin',
    weight_grams: 110,
    print_time_hours: 6.8,
    power_kw: 0.12,
    post_processing_hours: 0.8, // Đánh bóng quang học độ bóng cao
    hardware: [
      { item: 'Đế gỗ óc chó tích hợp đèn LED RGB 5V', qty: 1, unit_cost: 45000 },
      { item: 'Chất phủ bóng bảo vệ UV Nano', qty: 1, unit_cost: 15000 }
    ],
    target_margin_pct: 60,
  }
];

function calculateItem(prod) {
  // 1. Chi phí vật liệu chính
  let rawMaterialCost = 0;
  if (prod.material.includes('Resin')) {
    rawMaterialCost = (prod.weight_grams / 1000) * UNIT_PRICES.RESIN_CLEAR_L;
  } else if (prod.material.includes('PETG')) {
    rawMaterialCost = (prod.weight_grams / 1000) * UNIT_PRICES.PETG_KG;
  } else if (prod.material.includes('ABS')) {
    rawMaterialCost = (prod.weight_grams / 1000) * UNIT_PRICES.ABS_KG;
  } else {
    rawMaterialCost = (prod.weight_grams / 1000) * UNIT_PRICES.PLA_TOUGH_KG;
  }

  // 2. Chi phí linh kiện phần cứng (Hardware BOM)
  const hardwareCost = prod.hardware.reduce((sum, h) => sum + (h.qty * h.unit_cost), 0);

  // 3. Chi phí năng lượng (Điện)
  const electricityKwh = prod.power_kw * prod.print_time_hours;
  const electricityCost = electricityKwh * UNIT_PRICES.KWH_ELECTRICITY;

  // 4. Khấu hao máy in
  const machineDepreciationCost = prod.print_time_hours * UNIT_PRICES.MACHINE_DEPRECIATION_PER_HOUR;

  // 5. Chi phí nhân công hoàn thiện & QC
  const laborCost = prod.post_processing_hours * UNIT_PRICES.FINISHING_LABOR_PER_HOUR;

  // Tổng giá vốn COGS (Cost of Goods Sold)
  const totalCogs = Math.round(rawMaterialCost + hardwareCost + electricityCost + machineDepreciationCost + laborCost);

  // Giá bán đề xuất theo biên lợi nhuận
  const marginMultiplier = 1 / (1 - (prod.target_margin_pct / 100));
  const suggestedRetailPrice = Math.round((totalCogs * marginMultiplier) / 5000) * 5000;
  const grossProfit = suggestedRetailPrice - totalCogs;
  const actualMarginPct = Number(((grossProfit / suggestedRetailPrice) * 100).toFixed(1));

  return {
    ...prod,
    cost_breakdown: {
      raw_material_vnd: Math.round(rawMaterialCost),
      hardware_bom_vnd: hardwareCost,
      electricity_vnd: Math.round(electricityCost),
      machine_depreciation_vnd: Math.round(machineDepreciationCost),
      labor_and_qc_vnd: Math.round(laborCost),
      total_cogs_vnd: totalCogs,
    },
    pricing_strategy: {
      suggested_retail_price_vnd: suggestedRetailPrice,
      gross_profit_vnd: grossProfit,
      actual_margin_pct: actualMarginPct,
      b2b_batch_10_discount_10pct: Math.round((suggestedRetailPrice * 0.9) / 1000) * 1000,
      b2b_batch_50_discount_20pct: Math.round((suggestedRetailPrice * 0.8) / 1000) * 1000,
    }
  };
}

const evaluatedProducts = PRODUCTS.map(calculateItem);

const summaryReport = {
  department: 'P3 — Sản phẩm, R&D & Vận hành',
  head_of_department: 'Đức Long',
  generated_at: new Date().toISOString(),
  engine: 'Local Deterministic Script Engine (0đ API token)',
  products_analyzed: evaluatedProducts.length,
  average_margin_pct: Number((evaluatedProducts.reduce((sum, p) => sum + p.pricing_strategy.actual_margin_pct, 0) / evaluatedProducts.length).toFixed(1)),
  total_hardware_skus: evaluatedProducts.reduce((sum, p) => sum + p.hardware.length, 0),
  products: evaluatedProducts,
  operational_recommendations: [
    'Thiết lập hàng tồn kho tối thiểu cho tán ren đồng M3 và vít lục giác Inox để tối ưu thời gian giao hàng P3.',
    'Đối với Vali Chống Sốc (PETG 450g), gom in theo lô 2 chiếc/máy để tiết kiệm 15% thời gian gia nhiệt bàn in.',
    'Chai mỹ phẩm và Khối tinh thể SLA cần quy trình rửa cồn IPA 2 cấp để giảm hao mòn dung môi và tăng độ trong suốt bề mặt.'
  ]
};

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(summaryReport, null, 2), 'utf8');
console.log(`[P3-RND] Đã xuất báo cáo COGS & BOM thành công tại: ${OUTPUT_FILE}`);

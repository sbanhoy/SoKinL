// Gate A validation for food-recipe kit.
// Throws Error on any violation.
export const VAGUE_QUANTITY_REGEX = /^(một ít|vừa đủ|chút|xíu)$/i;
export const FORBIDDEN_CLAIMS_REGEX = /(chữa bệnh|trị bệnh|thay thế thuốc|giảm cân|giảm mỡ|thải độc|detox|bổ máu|bổ não|phòng ung thư|100% an toàn)/i;

/**
 * Validates a recipe data object according to Gate A specifications.
 * @param {object} recipe 
 * @throws {Error} if validation fails
 */
export function validateRecipe(recipe) {
  if (!recipe || typeof recipe !== "object") {
    throw new Error("Gate A: recipe data is required and must be an object");
  }

  // 1. Kiểm tra dish
  if (!recipe.dish || typeof recipe.dish !== "string" || !recipe.dish.trim()) {
    throw new Error("Gate A: recipe.dish là bắt buộc và không được để trống");
  }

  // 2. Kiểm tra photos[]
  if (!recipe.photos || !Array.isArray(recipe.photos) || recipe.photos.length === 0) {
    throw new Error("Gate A: thiếu photos[] (phải có ít nhất 1 đường dẫn ảnh món thành phẩm)");
  }
  for (const p of recipe.photos) {
    if (typeof p !== "string" || !p.trim()) {
      throw new Error("Gate A: mỗi phần tử trong photos[] phải là đường dẫn ảnh hợp lệ");
    }
  }

  // 3. Kiểm tra steps.length === 3
  if (!recipe.steps || !Array.isArray(recipe.steps) || recipe.steps.length !== 3) {
    throw new Error(`Gate A: steps.length !== 3 (yêu cầu đúng 3 bước, hiện có ${recipe.steps?.length ?? 0})`);
  }

  // 4. Kiểm tra claim cấm trên toàn bộ object recipe
  function scanForbidden(val, path = "recipe") {
    if (typeof val === "string") {
      const match = val.match(FORBIDDEN_CLAIMS_REGEX);
      if (match) {
        throw new Error(`Gate A: Phát hiện claim cấm "${match[0]}" tại ${path}: "${val}"`);
      }
    } else if (Array.isArray(val)) {
      val.forEach((item, idx) => scanForbidden(item, `${path}[${idx}]`));
    } else if (val && typeof val === "object") {
      for (const [k, v] of Object.entries(val)) {
        scanForbidden(v, `${path}.${k}`);
      }
    }
  }
  scanForbidden(recipe);

  // 5. Kiểm tra từng bước: quantity và time
  recipe.steps.forEach((step, idx) => {
    const stepNum = step.n ?? (idx + 1);
    if (!step.text || typeof step.text !== "string" || !step.text.trim()) {
      throw new Error(`Gate A: Bước ${stepNum} thiếu mô tả text`);
    }

    if (!step.quantity || typeof step.quantity !== "string" || !step.quantity.trim()) {
      throw new Error(`Gate A: Bước ${stepNum} thiếu quantity (phải có số + đơn vị)`);
    }

    const trimmedQty = step.quantity.trim();
    if (VAGUE_QUANTITY_REGEX.test(trimmedQty)) {
      throw new Error(`Gate A: Bước ${stepNum} có quantity "${trimmedQty}" - phải có số + đơn vị`);
    }

    if (!step.time || typeof step.time !== "string" || !step.time.trim()) {
      throw new Error(`Gate A: Bước ${stepNum} thiếu thông tin thời gian (time)`);
    }
  });

  return true;
}

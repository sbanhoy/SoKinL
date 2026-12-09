// Gate A validation for book-summary kit.
// Throws Error on any violation.
export const FORBIDDEN_CLAIMS_REGEX = /(đổi đời|giàu sau 1 đêm|chữa bệnh|100% hiệu quả|bí quyết thành công duy nhất)/i;

/**
 * Validates a book data object according to Gate A specifications.
 * @param {object} book
 * @throws {Error} if validation fails
 */
export function validateBook(book) {
  if (!book || typeof book !== "object") {
    throw new Error("Gate A: book data is required and must be an object");
  }

  // 1. Kiểm tra title
  if (!book.title || typeof book.title !== "string" || !book.title.trim()) {
    throw new Error("Gate A: book.title là bắt buộc và không được để trống");
  }

  // 2. Kiểm tra author (Đ25.2 Luật SHTT)
  if (!book.author || typeof book.author !== "string" || !book.author.trim()) {
    throw new Error("Gate A: thiếu author (Đ25.2 Luật SHTT bắt buộc phải ghi tên tác giả)");
  }

  // 3. Kiểm tra số lượng trích dẫn (số trích > 2 -> dừng, schema chuẩn là 1)
  if (Array.isArray(book.quotes) && book.quotes.length > 2) {
    throw new Error(`Gate A: số trích dẫn vượt quá 2 (hiện có ${book.quotes.length}, schema chuẩn là 1)`);
  }
  if (Array.isArray(book.quote) && book.quote.length > 2) {
    throw new Error(`Gate A: số trích dẫn vượt quá 2 (hiện có ${book.quote.length}, schema chuẩn là 1)`);
  }

  // 4. Kiểm tra quote
  const quoteObj = Array.isArray(book.quote) ? book.quote[0] : (book.quote || (Array.isArray(book.quotes) ? book.quotes[0] : null));
  if (!quoteObj || typeof quoteObj !== "object") {
    throw new Error("Gate A: thiếu quote object ({ text, chapter|page })");
  }

  if (!quoteObj.text || typeof quoteObj.text !== "string" || !quoteObj.text.trim()) {
    throw new Error("Gate A: quote.text là bắt buộc và không được để trống");
  }

  const wordCount = quoteObj.text.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount > 25) {
    throw new Error(`Gate A: quote.text vượt quá 25 từ (hiện có ${wordCount} từ: "${quoteObj.text}")`);
  }

  const hasChapter = quoteObj.chapter != null && String(quoteObj.chapter).trim() !== "";
  const hasPage = quoteObj.page != null && String(quoteObj.page).trim() !== "";
  if (!hasChapter && !hasPage) {
    throw new Error("Gate A: thiếu chapter hoặc page trong quote (Đ25.2 Luật SHTT bắt buộc phải có nguồn gốc cụ thể)");
  }

  // 5. Kiểm tra stakes (nỗi đau người xem, 1 câu)
  if (!book.stakes || typeof book.stakes !== "string" || !book.stakes.trim()) {
    throw new Error("Gate A: book.stakes là bắt buộc (nỗi đau người xem, 1 câu)");
  }

  // 6. Kiểm tra ideas.length === 3
  if (!book.ideas || !Array.isArray(book.ideas) || book.ideas.length !== 3) {
    throw new Error(`Gate A: ideas.length !== 3 (yêu cầu đúng 3 ý, hiện có ${book.ideas?.length ?? 0})`);
  }

  // Kiểm tra từng ý (khái niệm, ví dụ, việc làm)
  book.ideas.forEach((idea, idx) => {
    const num = idx + 1;
    if (!idea || typeof idea !== "object") {
      throw new Error(`Gate A: Ý ${num} phải là một object { concept, example, action }`);
    }
    if (!idea.concept || typeof idea.concept !== "string" || !idea.concept.trim()) {
      throw new Error(`Gate A: Ý ${num} thiếu concept (khái niệm 1 câu)`);
    }
    if (!idea.example || typeof idea.example !== "string" || !idea.example.trim()) {
      throw new Error(`Gate A: Ý ${num} thiếu example (ví dụ 1 câu)`);
    }
    if (!idea.action || typeof idea.action !== "string" || !idea.action.trim()) {
      throw new Error(`Gate A: Ý ${num} thiếu action (việc làm 1 câu)`);
    }
  });

  // 7. Kiểm tra doThis
  if (!book.doThis || typeof book.doThis !== "string" || !book.doThis.trim()) {
    throw new Error("Gate A: book.doThis là bắt buộc (1 việc làm được trong 24h + CTA lưu)");
  }

  // 8. Quét claim cấm
  function scanForbidden(val, path = "book") {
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
  scanForbidden(book);

  return true;
}

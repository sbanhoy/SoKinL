import assert from "node:assert/strict";
import test from "node:test";
import { formatPrice, ghostWord, originalImageUrl, parsePrice, productImages, productTitle, shopLogo, shortDescription, slugify } from "../lib/extract-products-helpers.mjs";

const PAGE = "https://shop.mysapo.net/giay-nike-streakfly";
const HTML = `<html><head>
<title>Giày Nike Streakfly | EGA Sneaker</title>
<meta property="og:title" content="Giày Nike Streakfly - EGA Sneaker">
<meta property="og:image" content="https://bizweb.dktcdn.net/thumb/grande/100/1/2/products/dj-1.jpg?v=1">
<meta property="og:image:secure_url" content="https://bizweb.dktcdn.net/thumb/grande/100/1/2/products/dj-1.jpg?v=1">
<meta property="og:image" content="https://bizweb.dktcdn.net/thumb/grande/100/1/2/products/dj-vn.jpg?v=1">
<meta property="og:price:amount" content="2.580.000">
</head><body>
<img class="header-logo" src="//bizweb.dktcdn.net/100/1/2/themes/9/assets/logo.png?123" alt="logo">
<div class="product-gallery"><img src="//bizweb.dktcdn.net/thumb/small/100/1/2/products/dj-1.jpg">
<img data-src="//bizweb.dktcdn.net/100/1/2/products/dj-2.jpg"> <img srcset="//bizweb.dktcdn.net/thumb/large/100/1/2/products/dj-3.jpg 2x, //bizweb.dktcdn.net/thumb/large/100/1/2/products/dj-3.jpg 1x">
<img src="//bizweb.dktcdn.net/100/1/2/themes/9/assets/banner.jpg"><img src="https://i.ytimg.com/vi/abc/oardefault.jpg"></div>
<section class="section-related-products"><img src="//bizweb.dktcdn.net/100/1/2/products/other-1.jpg"></section>
</body></html>`;

test("productTitle strips a trailing shop name only", () => {
  assert.equal(productTitle(HTML, "EGA Sneaker"), "Giày Nike Streakfly");
  assert.equal(productTitle(HTML, "Other Shop"), "Giày Nike Streakfly - EGA Sneaker");
  assert.equal(productTitle("<title>Vỏ chăn | EGA Bed</title>", "EGA Bed"), "Vỏ chăn");
});

test("price parsing and display", () => {
  assert.equal(parsePrice("2.580.000"), 2580000);
  assert.equal(parsePrice("2,580,000"), 2580000);
  assert.equal(parsePrice("2580000.00"), 2580000);
  assert.equal(parsePrice("2.580.000đ"), 2580000);
  assert.equal(parsePrice(""), null);
  assert.equal(parsePrice("0"), null);
  assert.equal(parsePrice("9.99", "USD"), 9.99, "decimals are kept outside the zero-decimal currencies");
  assert.equal(parsePrice("9.99"), 9, "VND has no decimals");
  assert.equal(formatPrice(9.99, "USD"), "9.99 USD");
  assert.equal(formatPrice(1299, "USD"), "1,299 USD");
  assert.equal(formatPrice(2580000), "2.580.000đ");
  assert.equal(formatPrice(950000, "VND"), "950.000đ");
});

test("slugify folds Vietnamese diacritics and caps length at a word", () => {
  assert.equal(slugify("Vỏ Chăn Cotton Vân Nổi Kingsley"), "vo-chan-cotton-van-noi-kingsley");
  assert.equal(slugify("Đệm Đẹp!"), "dem-dep");
  assert.ok(slugify("a ".repeat(60).trim(), 20).length <= 20);
  assert.equal(slugify("***"), "product");
});

test("ghostWord picks the last distinctive word, upper-case, <= 14 chars", () => {
  assert.equal(ghostWord("Giày Chạy Bộ Nam Nike Zoomx Streakfly - Trắng"), "STREAKFLY");
  assert.equal(ghostWord("Vỏ Chăn Cotton Vân Nổi Kingsley"), "KINGSLEY");
  assert.ok(ghostWord("Supercalifragilisticexpialidocious Pro").length <= 14);
});

test("shortDescription trims at a word boundary", () => {
  const d = shortDescription("từ ".repeat(200), 50);
  assert.ok(d.length <= 52 && d.endsWith("…"));
  assert.equal(shortDescription("Ngắn &amp; gọn"), "Ngắn & gọn");
});

test("originalImageUrl drops /thumb/<size> and the query", () => {
  assert.equal(originalImageUrl("//bizweb.dktcdn.net/thumb/grande/100/1/2/products/a.jpg?v=9", PAGE), "https://bizweb.dktcdn.net/100/1/2/products/a.jpg");
  assert.equal(originalImageUrl("//bizweb.dktcdn.net/100/1/2/products/a.jpg", PAGE), "https://bizweb.dktcdn.net/100/1/2/products/a.jpg");
  assert.equal(originalImageUrl("data:image/png;base64,AAA", PAGE), null);
});

test("productImages keeps og + gallery images, originals, deduped, in order, without related/junk/foreign hosts", () => {
  const base = "https://bizweb.dktcdn.net/100/1/2/products/";
  assert.deepEqual(productImages(HTML, PAGE), [`${base}dj-1.jpg`, `${base}dj-vn.jpg`, `${base}dj-2.jpg`, `${base}dj-3.jpg`]);
});

test("productImages without a gallery marker falls back to og-prefixed file names", () => {
  const html = `<meta property="og:image" content="//cdn.x.com/p/duvet-kingsley-1.jpg">
<img src="//cdn.x.com/p/duvet-kingsley-2.jpg"><img src="//cdn.x.com/p/something-else.jpg">`;
  assert.deepEqual(productImages(html, PAGE), ["https://cdn.x.com/p/duvet-kingsley-1.jpg", "https://cdn.x.com/p/duvet-kingsley-2.jpg"]);
});

test("shopLogo finds the header logo and ignores the footer copy", () => {
  assert.equal(shopLogo(HTML, PAGE), "https://bizweb.dktcdn.net/100/1/2/themes/9/assets/logo.png");
  assert.equal(shopLogo('<img class="footer-logo" src="/assets/logo-footer.png">', PAGE), null);
});

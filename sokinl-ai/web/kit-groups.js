/* kit-groups.js — C13-C: gộp 48 kiểu dựng thành 11 VIỆC ở tầng trình bày (20/12/2026 thêm nhóm "Mô phỏng 3D & cơ chế").
   Nạp TRƯỚC studio-next.js. Không đụng mã kit, không đổi id: đây chỉ là bảng nhóm để
   trang chủ bày 10 thẻ việc thay vì 41 kỹ thuật dựng.
   Kit đầu danh sách = kiểu MẶC ĐỊNH của nhóm (mở khi bấm thẻ).
   Nhóm "lab" (Thử nghiệm) không tính vào 11 thẻ, chỉ nằm trong khối #labKits. */
(function () {
  "use strict";

  var GROUPS = [
    { key: "sell", name: "Bán sản phẩm", when: "có ảnh món hàng, muốn chốt đơn",
      members: ["product-promo", "farm", "unboxing", "product-launch", "app-teardown"] },
    { key: "explain", name: "Giải thích ngắn", when: "trả lời một câu hỏi trong 30–60 giây",
      members: ["option-compare", "tech", "myth-busting", "life-problem", "cinematic-explain"] },
    { key: "lecture", name: "Bài giảng & sơ đồ", when: "dạy một ý bằng hình vẽ dần",
      members: ["animated-lecture", "whiteboard-draw", "system-decode", "niche-explainer", "math-formula", "science-paper", "explainer", "big-canvas", "seecode-diagram", "tinycharts-video"] },
    { key: "sim3d", name: "Mô phỏng 3D & cơ chế", when: "máy móc, nhà máy, vật thể kỹ thuật, cơ chế khoa học bằng hình 3D",
      members: ["factory-sim-3d", "machine-sim-3d", "machine-teardown-3d", "anatomy-3d", "anima-science"] },
    { key: "learn", name: "Dạy & học", when: "tiếng Anh, sách, lộ trình, truyện cho bé, món ăn",
      members: ["english-learning", "english-listening", "book-summary", "learning-path", "kids-story", "food-recipe"] },
    { key: "story", name: "Kể chuyện bằng ảnh", when: "có bộ ảnh thật, muốn kể thành bản tin/phim ngắn",
      members: ["news-reel", "documentary", "paper-collage", "woodcut-film", "travel-spot"] },
    { key: "brand", name: "Thương hiệu & ra mắt", when: "giới thiệu mình, ra mắt cái mới",
      members: ["comic", "profile-intro", "mascot-3d"] },
    { key: "realestate", name: "Bất động sản", when: "vị trí, review dự án, căn hộ",
      members: ["review", "property"] },
    { key: "motion", name: "Chữ & nhạc", when: "câu nói, số liệu chạy theo nhịp",
      members: ["beat-motion", "kinetic-type"] },
    { key: "digital", name: "Phần mềm & website", when: "demo app, trang web",
      members: ["saas-demo", "website-build-reel"] },
    { key: "hiring", name: "Tuyển dụng", when: "đăng tin tuyển một vị trí",
      members: ["hiring"] },
    { key: "lab", name: "Thử nghiệm", when: "chưa ổn định, dùng thử",
      members: ["footage-bum", "stickman-meme"] }
  ];

  /* Tự kiểm lúc nạp: kit nào trong TYPES chưa thuộc nhóm nào thì tự xếp vào "lab" + cảnh báo.
     studio-next.js gọi window.checkKitGroups(TYPES) ngay sau khi dựng xong danh sách kiểu. */
  function checkKitGroups(ids) {
    var list = Array.isArray(ids) ? ids.slice() : [];
    var lab = GROUPS[GROUPS.length - 1];
    var known = Object.create(null);
    GROUPS.forEach(function (g) {
      g.members = (g.members || []).filter(function (id) {
        if (known[id]) return false;         // một kit chỉ thuộc đúng 1 nhóm
        if (list.length && list.indexOf(id) === -1) return false; // kit đã bị ẩn
        known[id] = g.key;
        return true;
      });
    });
    var stray = list.filter(function (id) { return !known[id]; });
    if (stray.length) {
      lab.members = lab.members.concat(stray);
      console.warn("[kit-groups] Kit chưa thuộc nhóm nào, đã xếp vào Thử nghiệm: " + stray.join(", "));
    }
    return GROUPS;
  }

  window.KIT_GROUPS = GROUPS;
  window.checkKitGroups = checkKitGroups;
})();

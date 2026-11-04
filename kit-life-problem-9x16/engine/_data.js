window.__DATA__ = {
 "meta": {
  "id": "metro-1-14-ga",
  "title": "Metro số 1: 19,7 km mà có tới 14 ga — đếm ga là biết tuyến tàu phục vụ ai",
  "total": 30.52,
  "bannerVariant": "ticket"
 },
 "theme": {
  "$schema": "./data/theme.schema.json",
  "kit": "life-problem",
  "name": "Kit giải thích vấn đề cuộc sống",
  "voice": {
   "default": "Thiện Minh",
   "profiles": [
    "life-problem",
    "documentary",
    "explainer"
   ],
   "style": "nam, kể chuyện, hơi cà khịa, không lên gân — như người ngồi cà phê nói cho bạn nghe"
  },
  "frame": {
   "width": 1080,
   "height": 1920,
   "fps": 30,
   "safeTop": 200,
   "safeBottom": 330,
   "bannerY": 236,
   "captionY": 1478
  },
  "palette": {
   "bg": "#060B12",
   "land": "#0C151E",
   "block": "#152230",
   "blockEdge": "#1E2E3D",
   "street": "#22323E",
   "water": "#05202F",
   "waterHi": "#0A3348",
   "ink": "#0A0C10",
   "cream": "#F5F0E4",
   "accent": "#FF6A1A",
   "accent2": "#2FA8E0",
   "warn": "#FFC21A",
   "paper": "#E9E3D4",
   "dim": "#5A6672",
   "white": "#FFFFFF"
  },
  "font": {
   "display": "Be Vietnam Pro 800",
   "label": "Be Vietnam Pro 600",
   "mono": "JetBrains Mono 700",
   "files": {
    "display": "assets/fonts/be-vietnam-pro-800.ttf",
    "label": "assets/fonts/be-vietnam-pro-600.ttf",
    "mono": "assets/fonts/jetbrains-mono-700.ttf"
   }
  },
  "banner": {
   "variants": {
    "ticket": {
     "label": "VÉ",
     "bg": "cream",
     "ink": "ink",
     "tab": "accent",
     "why": "chuyện đi lại, tuyến, ga, giao thông, dịch vụ công"
    },
    "hazard": {
     "label": "CÔNG TRƯỜNG",
     "bg": "warn",
     "ink": "ink",
     "tab": "ink",
     "why": "chuyện thi công, rào chắn, quy hoạch đang làm"
    },
    "doc": {
     "label": "HỒ SƠ",
     "bg": "paper",
     "ink": "ink",
     "tab": "accent2",
     "why": "chuyện hợp đồng, giấy tờ, phí, lương, bảo hiểm"
    },
    "bill": {
     "label": "HOÁ ĐƠN",
     "bg": "white",
     "ink": "ink",
     "tab": "accent",
     "why": "chuyện tiền: giá, phí, hoá đơn, lãi vay"
    }
   }
  },
  "motion": {
   "enter": 0.42,
   "exit": 0.26,
   "easeInOut": "0.16, 1, 0.3, 1",
   "cameraDrift": 0.045,
   "beatPaceTarget": [
    2.8,
    3.6
   ]
  },
  "captions": {
   "enabled": true,
   "maxWords": 6,
   "case": "upper",
   "align": "center",
   "note": "caption chỉ để đọc theo, không được che banner, pill hay mascot"
  },
  "disclaimer": {
   "text": "HÌNH MINH HOẠ — KHÔNG PHẢI BẢN ĐỒ THẬT",
   "note": "bắt buộc hiện suốt video khi hình là bản đồ/sơ đồ dựng lại, không phải ảnh chụp thật"
  }
 },
 "route": {
  "points": [
   [
    214,
    1520
   ],
   [
    352,
    1400
   ],
   [
    468,
    1272
   ],
   [
    560,
    1146
   ],
   [
    636,
    1010
   ],
   [
    700,
    860
   ],
   [
    752,
    700
   ],
   [
    800,
    540
   ],
   [
    846,
    392
   ]
  ],
  "stations": [
   {
    "at": 0,
    "label": "Bến Thành",
    "kind": "ngam"
   },
   {
    "at": 0.085,
    "label": "Nhà hát Thành phố",
    "kind": "ngam"
   },
   {
    "at": 0.17,
    "label": "Ba Son",
    "kind": "ngam"
   },
   {
    "at": 0.235,
    "label": "Công viên Văn Thánh",
    "kind": "cao"
   },
   {
    "at": 0.3,
    "label": "Tân Cảng",
    "kind": "cao"
   },
   {
    "at": 0.365,
    "label": "Thảo Điền",
    "kind": "cao"
   },
   {
    "at": 0.43,
    "label": "An Phú",
    "kind": "cao"
   },
   {
    "at": 0.5,
    "label": "Rạch Chiếc",
    "kind": "cao"
   },
   {
    "at": 0.565,
    "label": "Phước Long",
    "kind": "cao"
   },
   {
    "at": 0.63,
    "label": "Bình Thái",
    "kind": "cao"
   },
   {
    "at": 0.695,
    "label": "Thủ Đức",
    "kind": "cao"
   },
   {
    "at": 0.76,
    "label": "Khu Công nghệ cao",
    "kind": "cao"
   },
   {
    "at": 0.825,
    "label": "Đại học Quốc gia",
    "kind": "cao"
   },
   {
    "at": 0.895,
    "label": "Bến xe Suối Tiên",
    "kind": "cao"
   }
  ]
 },
 "beats": [
  {
   "id": "hook",
   "t0": 0,
   "t1": 3.92,
   "banner": {
    "text": "MẤY GA?",
    "tab": "ĐỐ",
    "variant": "ticket"
   },
   "camera": {
    "cx": 540,
    "cy": 1010,
    "s": 0.94
   },
   "routeReveal": 0.34,
   "mode": "map",
   "annotations": [
    {
     "type": "stat",
     "x": 286,
     "y": 1180,
     "value": "?",
     "size": 250,
     "color": "#FF6A1A"
    }
   ],
   "mascot": null,
   "big": null
  },
  {
   "id": "so-ga",
   "t0": 3.92,
   "t1": 7.36,
   "banner": {
    "text": "14 GA TRONG 19,7 KM",
    "tab": "SỐ"
   },
   "camera": {
    "cx": 540,
    "cy": 980,
    "s": 0.9
   },
   "routeReveal": 1,
   "mode": "map",
   "annotations": [
    {
     "type": "pill",
     "x": 300,
     "y": 900,
     "text": "≈1,4 KM",
     "sub": "MỘT GA — TRUNG BÌNH",
     "tone": "cream",
     "size": 58,
     "delay": 0.2
    },
    {
     "type": "arrow",
     "x1": 500,
     "y1": 930,
     "x2": 600,
     "y2": 985,
     "delay": 0.7
    }
   ],
   "mascot": null,
   "big": null
  },
  {
   "id": "ngam-vs-cao",
   "t0": 7.36,
   "t1": 10.56,
   "banner": {
    "text": "3 NGẦM · 11 TRÊN CAO",
    "tab": "GA"
   },
   "camera": {
    "cx": 430,
    "cy": 1290,
    "s": 1.32
   },
   "routeReveal": 1,
   "mode": "map",
   "annotations": [
    {
     "type": "pill",
     "x": 252,
     "y": 1320,
     "text": "3 GA NGẦM",
     "tone": "accent",
     "size": 46,
     "delay": 0.12
    },
    {
     "type": "pill",
     "x": 716,
     "y": 902,
     "text": "11 GA TRÊN CAO",
     "tone": "blue",
     "size": 44,
     "delay": 0.55
    }
   ],
   "mascot": null,
   "big": null
  },
  {
   "id": "vi-sao",
   "t0": 10.56,
   "t1": 14.22,
   "banner": {
    "text": "CHỈ CHÔN KHÚC ĐÔNG",
    "tab": "LÝ DO"
   },
   "camera": {
    "cx": 540,
    "cy": 960,
    "s": 1
   },
   "routeReveal": 1,
   "mode": "cutaway",
   "annotations": [
    {
     "type": "pill",
     "x": 540,
     "y": 610,
     "text": "GA NGẦM ĐẮT HƠN GA TRÊN CAO",
     "tone": "cream",
     "size": 40,
     "delay": 0.15
    }
   ],
   "mascot": null,
   "big": null
  },
  {
   "id": "ba-ga",
   "t0": 14.22,
   "t1": 17.38,
   "banner": {
    "text": "3 GA NGẦM",
    "tab": "TÊN"
   },
   "camera": {
    "cx": 352,
    "cy": 1452,
    "s": 1.42
   },
   "routeReveal": 1,
   "mode": "map",
   "annotations": [
    {
     "type": "station",
     "index": 0,
     "dx": 72,
     "dy": 70,
     "text": "BẾN THÀNH",
     "delay": 0.1
    },
    {
     "type": "station",
     "index": 1,
     "dx": 72,
     "dy": -16,
     "text": "NHÀ HÁT TP",
     "delay": 0.32
    },
    {
     "type": "station",
     "index": 2,
     "dx": 72,
     "dy": -96,
     "text": "BA SON",
     "delay": 0.54
    }
   ],
   "mascot": null,
   "big": null
  },
  {
   "id": "ra-ngoai-thanh",
   "t0": 17.38,
   "t1": 20.38,
   "banner": {
    "text": "RA NGOẠI THÀNH",
    "tab": "GA"
   },
   "camera": {
    "cx": 760,
    "cy": 700,
    "s": 1.42
   },
   "routeReveal": 1,
   "mode": "map",
   "annotations": [
    {
     "type": "station",
     "index": 10,
     "dx": -230,
     "dy": -30,
     "text": "THỦ ĐỨC",
     "delay": 0.12
    },
    {
     "type": "station",
     "index": 12,
     "dx": -260,
     "dy": -20,
     "text": "ĐH QUỐC GIA",
     "delay": 0.34
    },
    {
     "type": "station",
     "index": 13,
     "dx": -250,
     "dy": -40,
     "text": "BX SUỐI TIÊN",
     "delay": 0.56
    }
   ],
   "mascot": null,
   "big": null
  },
  {
   "id": "cach-doc",
   "t0": 20.38,
   "t1": 22.94,
   "banner": {
    "text": "GA DÀY ≠ GA THƯA",
    "tab": "ĐỌC"
   },
   "camera": {
    "cx": 540,
    "cy": 980,
    "s": 0.92
   },
   "routeReveal": 1,
   "mode": "map",
   "annotations": [
    {
     "type": "pill",
     "x": 380,
     "y": 1218,
     "text": "GA DÀY → GOM KHÁCH",
     "tone": "accent",
     "size": 42,
     "delay": 0.1
    },
    {
     "type": "pill",
     "x": 644,
     "y": 860,
     "text": "GA THƯA → NỐI 2 ĐẦU",
     "tone": "blue",
     "size": 40,
     "delay": 0.45
    }
   ],
   "mascot": null,
   "big": null
  },
  {
   "id": "chot",
   "t0": 22.94,
   "t1": 25.5,
   "banner": {
    "text": "",
    "tab": ""
   },
   "camera": {
    "cx": 540,
    "cy": 1020,
    "s": 1.02
   },
   "routeReveal": 1,
   "mode": "map",
   "annotations": [],
   "mascot": {
    "delay": 0.6
   },
   "big": {
    "line1": "ĐẾM GA\nLÀ BIẾT",
    "line2": "Số ga và vị trí ga cho biết tuyến tàu phục vụ ai — không cần đọc hồ sơ dự án."
   }
  },
  {
   "id": "nhac",
   "t0": 25.5,
   "t1": 30.52,
   "banner": {
    "text": "14 GA · 3 NGẦM",
    "tab": "NHỚ"
   },
   "camera": {
    "cx": 540,
    "cy": 980,
    "s": 0.9
   },
   "routeReveal": 1,
   "mode": "map",
   "annotations": [],
   "mascot": null,
   "big": null
  }
 ],
 "captions": [
  {
   "t0": 0,
   "t1": 1.038,
   "text": "METRO SỐ 1 DÀI"
  },
  {
   "t0": 0.938,
   "t1": 2.46,
   "text": "GẦN HAI MƯƠI CÂY SỐ."
  },
  {
   "t0": 2.56,
   "t1": 3.209,
   "text": "ĐỐ BẠN,"
  },
  {
   "t0": 3.109,
   "t1": 3.94,
   "text": "CÓ MẤY GA?"
  },
  {
   "t0": 4.04,
   "t1": 5.02,
   "text": "MƯỜI BỐN GA."
  },
  {
   "t0": 5.12,
   "t1": 6.9479999999999995,
   "text": "TRUNG BÌNH MỘT PHẨY BỐN CÂY SỐ"
  },
  {
   "t0": 6.848,
   "t1": 7.38,
   "text": "MỘT GA."
  },
  {
   "t0": 7.4799999999999995,
   "t1": 8.373000000000001,
   "text": "NHƯNG CHỈ BA GA"
  },
  {
   "t0": 8.273000000000001,
   "t1": 9.1,
   "text": "NẰM DƯỚI ĐẤT."
  },
  {
   "t0": 9.200000000000001,
   "t1": 10.58,
   "text": "MƯỜI MỘT GA TRÊN CAO."
  },
  {
   "t0": 10.680000000000001,
   "t1": 11.74,
   "text": "CHÔN GA TỐN HƠN"
  },
  {
   "t0": 11.64,
   "t1": 12.620000000000001,
   "text": "LÀM TRÊN CAO,"
  },
  {
   "t0": 12.620000000000001,
   "t1": 14.24,
   "text": "NÊN CHỈ CHÔN KHÚC ĐÔNG NHẤT."
  },
  {
   "t0": 14.340000000000002,
   "t1": 15.806000000000001,
   "text": "BA GA NGẦM: BẾN THÀNH,"
  },
  {
   "t0": 15.706000000000001,
   "t1": 16.945,
   "text": "NHÀ HÁT THÀNH PHỐ,"
  },
  {
   "t0": 16.845000000000002,
   "t1": 17.4,
   "text": "BA SON."
  },
  {
   "t0": 17.5,
   "t1": 18.767,
   "text": "RA KHỎI TRUNG TÂM,"
  },
  {
   "t0": 18.667,
   "t1": 20.4,
   "text": "TÀU LÊN CAO TỚI SUỐI TIÊN."
  },
  {
   "t0": 20.5,
   "t1": 21.639999999999997,
   "text": "GA DÀY GOM KHÁCH."
  },
  {
   "t0": 21.740000000000002,
   "t1": 22.959999999999997,
   "text": "GA THƯA NỐI HAI ĐẦU."
  },
  {
   "t0": 23.060000000000002,
   "t1": 24.279999999999998,
   "text": "KHỎI ĐỌC HỒ SƠ."
  },
  {
   "t0": 24.380000000000003,
   "t1": 25.52,
   "text": "ĐẾM GA LÀ BIẾT."
  },
  {
   "t0": 25.62,
   "t1": 27.028,
   "text": "TÓM LẠI: MƯỜI BỐN GA,"
  },
  {
   "t0": 26.928,
   "t1": 27.72,
   "text": "BA GA NGẦM."
  },
  {
   "t0": 27.82,
   "t1": 28.959999999999997,
   "text": "CỨ ĐẾM GA LÀ BIẾT."
  }
 ]
};

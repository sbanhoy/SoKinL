// Nạp TRƯỚC các tệp *.xem.tsx: bật cờ để chúng không tự đăng ký gốc.
(globalThis as { melGomNhom?: boolean }).melGomNhom = true;
export {};

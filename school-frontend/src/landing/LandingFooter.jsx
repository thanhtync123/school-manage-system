import React from "react";
import { motion } from "framer-motion";

export default function LandingFooter() {
return ( <footer className="w-full bg-[#0b6cfb] text-white mt-10 border-t border-white/10"> <div className="max-w-7xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-8">

```
    {/* Logo + mô tả */}
    <div className="space-y-4">
      <div className="flex items-center gap-3">

        {/* SVG LOGO BRAND */}
        <svg
          width="42"
          height="42"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-md"
        >
          <circle cx="50" cy="50" r="48" stroke="white" strokeWidth="4" />
          <path
            d="M25 60 L50 25 L75 60"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 70 H68"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>

        <h2 className="text-xl font-bold tracking-wide">EduMekong</h2>
      </div>

      <p className="text-white/90 leading-relaxed">
        Nền tảng dịch vụ giáo dục số hoá – hỗ trợ tra cứu, xác thực hồ sơ,
        chuyển cấp, chuyển trường và kết nối toàn quốc.
      </p>
    </div>

    {/* Cột liên kết */}
    <div>
      <h3 className="text-lg font-semibold mb-3">Liên kết nhanh</h3>
      <ul className="space-y-2 text-white/90">
        <li><a href="#" className="hover:text-white transition">Tra cứu hồ sơ</a></li>
        <li><a href="#" className="hover:text-white transition">Xác thực văn bằng</a></li>
        <li><a href="#" className="hover:text-white transition">Danh mục trường</a></li>
        <li><a href="#" className="hover:text-white transition">Hỗ trợ – FAQ</a></li>
      </ul>
    </div>

    {/* Thông tin liên hệ */}
    <div>
      <h3 className="text-lg font-semibold mb-3">Thông tin hỗ trợ</h3>
      <p className="text-white/90">Hotline: <strong>1800 1234</strong></p>
      <p className="text-white/90">Email: support@edumekong.vn</p>
      <p className="text-white/90">Thời gian: 8:00 – 17:00 (T2 – T6)</p>
    </div>
  </div>

  <div className="border-t border-white/10 text-center py-4 text-white/80 text-sm">
    © 2025 EduMekong – Bộ Giáo Dục & Đào Tạo. All rights reserved.
  </div>
</footer>


);
}

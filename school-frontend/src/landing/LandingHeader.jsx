import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import DarkModeToggle from "../components/DarkModeToggle";

export default function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="topbar bg-white dark:bg-[#0b1a2a] border-b border-gray-200 dark:border-gray-700">
      <div className="container topbar-inner flex justify-between items-center py-3">

        {/* Left - Logo */}
        <div className="flex items-center gap-3">
          <img src="/logo192.png" alt="logo" className="w-12 h-12" />

          <div>
            <div className="text-[18px] font-bold text-[#0b57d0] dark:text-blue-300">
              Hệ thống Giáo dục Việt Nam
            </div>
            <div className="text-[13px] text-gray-600 dark:text-gray-400 -mt-1">
              Tra cứu – Quản lý – Đồng bộ học bạ điện tử
            </div>
          </div>
        </div>

        {/* Desktop Menu */}
        <nav className="header-menu hidden md:flex items-center gap-6 text-[15px]">
          <Link to="/">Trang chủ</Link>
          <Link to="/tra-cuu">Tra cứu</Link>
          <Link to="/dich-vu">Danh mục</Link>
          <Link to="/huong-dan">Hướng dẫn</Link>
          <Link to="/lien-he">Liên hệ</Link>

          <Link
            to="/login"
            className="ml-3 px-4 py-2 bg-[#0b57d0] text-white rounded-lg hover:bg-blue-700"
          >
            Đăng nhập
          </Link>

          {/* 🌙 DARK MODE TOGGLE */}
          <DarkModeToggle />
        </nav>

        {/* Mobile Button */}
        <div className="md:hidden" onClick={() => setOpen(true)}>
          <FiMenu size={26} className="text-[#0b57d0] dark:text-blue-300" />
        </div>

        {/* MOBILE SIDEBAR */}
        {open && (
          <div
            className="mobile-menu-overlay"
            onClick={() => setOpen(false)}
          >
            <div
              className="mobile-menu"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mobile-menu-header flex justify-between items-center">
                <span>Menu</span>
                <FiX size={28} onClick={() => setOpen(false)} />
              </div>

              <Link to="/" onClick={() => setOpen(false)}>Trang chủ</Link>
              <Link to="/tra-cuu" onClick={() => setOpen(false)}>Tra cứu</Link>
              <Link to="/dich-vu" onClick={() => setOpen(false)}>Danh mục</Link>
              <Link to="/huong-dan" onClick={() => setOpen(false)}>Hướng dẫn</Link>
              <Link to="/lien-he" onClick={() => setOpen(false)}>Liên hệ</Link>

              <Link
                to="/login"
                className="mobile-login"
                onClick={() => setOpen(false)}
              >
                Đăng nhập
              </Link>

              {/* 🌓 Dark Mode trong Mobile */}
              <div className="mt-4">
                <DarkModeToggle />
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

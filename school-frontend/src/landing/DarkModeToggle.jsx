import React from "react";

/**
 * DarkModeToggle.jsx
 * UI mô phỏng nút chuyển chế độ của Cổng Dịch Vụ Công Quốc Gia
 * - Bo tròn lớn (rounded-2xl)
 * - Border mảnh tinh tế
 * - Shadow nhẹ
 * - Hover subtle
 */
export default function DarkModeToggle({ theme, toggleTheme }) {
  return (
    <button
      onClick={toggleTheme}
      className="
        flex items-center gap-2
        px-3 py-2 rounded-2xl
        border border-gray-300 dark:border-gray-600
        bg-gray-100 dark:bg-gray-800
        shadow-sm hover:shadow-md
        transition-all select-none
      "
      title="Chuyển chế độ sáng / tối"
    >
      {theme === "dark" ? (
        <svg
          className="w-5 h-5 text-yellow-300"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
      ) : (
        <svg
          className="w-5 h-5 text-gray-700"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M10 15a5 5 0 100-10 5 5 0 000 10zm0 2a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1z" />
        </svg>
      )}

      <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
        {theme === "dark" ? "Tối" : "Sáng"}
      </span>
    </button>
  );
}
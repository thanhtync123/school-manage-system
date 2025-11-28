/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    // nếu bạn có thư mục khác chứa jsx, thêm vào đây
  ],
  darkMode: "class",   // <— BẮT BUỘC
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {} },
  plugins: [],
  theme: {
    extend: {
      colors: {
        edu: {
          50: "#f0f9ff",
          100: "#e6f6ff",
          200: "#bfecff",
          300: "#8fe0ff",
          400: "#54d1ff",
          500: "#1fb6ff",
          600: "#009eea",
          700: "#0074b5",
          800: "#00507a",
          900: "#003049",
        }
      },
      borderRadius: {
        "xl2": "1rem"
      },
      boxShadow: {
        'soft': '0 6px 18px rgba(2,6,23,0.08)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial'],
        serif: ['Merriweather', 'serif'],
      }
    },
  },
  plugins: [],
}

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Users, GraduationCap, School } from "lucide-react";
import { Link } from "react-router-dom";
import "./LandingHome.css";
import { useAuth } from "../utils/AuthContext";

// ➜ Import hiển thị thời gian
import DateTimeDisplay from "./DateTimeDisplay";

export default function LandingHome() {
const { user } = useAuth();

// Nếu đã đăng nhập → chuyển dashboard
if (user) {
window.location.href = "/dashboard";
}

return ( <div className="landing-container">
{/* ==== HEADER / BANNER ==== */} <section className="landing-hero"> <div className="landing-hero-inner">
<motion.img
src="https://upload.wikimedia.org/wikipedia/commons/a/a3/Emblem_of_Vietnam.svg"
alt="Quốc huy Việt Nam"
className="hero-logo"
initial={{ opacity: 0, y: 15 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.7 }}
/>

      <motion.h1
        className="hero-title"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        CỔNG THÔNG TIN GIÁO DỤC QUỐC GIA
      </motion.h1>

      {/* ➜ CHÈN THỜI GIAN NGAY TẠI ĐÂY */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        style={{ marginTop: "6px", fontSize: "0.9rem" }}
      >
        <DateTimeDisplay />
      </motion.div>

      <motion.p
        className="hero-subtitle"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
      >
        Hệ thống quản lý – tra cứu hồ sơ học sinh toàn quốc
      </motion.p>

      <motion.div
        className="hero-actions"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <Link to="/login" className="hero-btn">
          Đăng nhập <ArrowRight size={18} />
        </Link>

        <Link to="/register" className="hero-btn secondary">
          Đăng ký <ArrowRight size={18} />
        </Link>
      </motion.div>

      <motion.div
        className="hero-browse"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1 }}
      >
        <a href="#services" className="hero-link">
          Khám phá dịch vụ <ArrowRight size={18} />
        </a>
      </motion.div>
    </div>

    <div className="bg-circle circle-a"></div>
    <div className="bg-circle circle-b"></div>
  </section>

  {/* ==== SERVICE CARDS ==== */}
  <section id="services" className="service-section">
    <h2 className="service-heading">Danh mục dịch vụ</h2>

    <div className="service-grid">
      <motion.div whileHover={{ scale: 1.05 }} className="service-card">
        <School size={42} className="service-icon" />
        <h3 className="service-title">Thông tin trường học</h3>
        <p className="service-desc">Tra cứu dữ liệu hệ thống cơ sở giáo dục</p>
      </motion.div>

      <motion.div whileHover={{ scale: 1.05 }} className="service-card">
        <Users size={42} className="service-icon" />
        <h3 className="service-title">Hồ sơ học sinh</h3>
        <p className="service-desc">Xem học bạ, thông tin cá nhân và kết quả</p>
      </motion.div>

      <motion.div whileHover={{ scale: 1.05 }} className="service-card">
        <BookOpen size={42} className="service-icon" />
        <h3 className="service-title">Chương trình học</h3>
        <p className="service-desc">Kế hoạch học tập và phân công giảng dạy</p>
      </motion.div>

      <motion.div whileHover={{ scale: 1.05 }} className="service-card">
        <GraduationCap size={42} className="service-icon" />
        <h3 className="service-title">Kết quả – Xếp loại</h3>
        <p className="service-desc">Báo cáo học tập và tổng hợp điểm rèn luyện</p>
      </motion.div>
    </div>
  </section>
</div>


);
}

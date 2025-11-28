import React, { useState, useEffect } from "react";
import { useAuth } from "../utils/AuthContext";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { findUser } from "../services/userService";
import "react-toastify/dist/ReactToastify.css";
import "./LoginPage.css";   // <--- Thêm dòng này

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Nếu đã đăng nhập → quay lại trang chủ
  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  const handleLogin = async () => {
    if (!username || !password) {
      toast.error("⚠️ Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!");
      return;
    }

    setLoading(true);

    try {
      const foundUser = await findUser(username, password);

      if (!foundUser) {
        toast.error("❌ Sai tên đăng nhập hoặc mật khẩu!");
        return;
      }

      // Lưu vào AuthContext
      login(foundUser);

      toast.success(`🎉 Xin chào ${foundUser.fullName || foundUser.username}!`);

      // Điều hướng theo role
      switch (foundUser.role) {
        case "admin":
          navigate("/admin");
          break;
        case "teacher":
          navigate("/teacher");
          break;
        case "student":
          navigate("/student");
          break;
        case "sogd":
          navigate("/sogd");
          break;
        default:
          navigate("/");
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Đã xảy ra lỗi khi đăng nhập!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-header">
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/a/a3/Emblem_of_Vietnam.svg"
          alt="Quốc huy Việt Nam"
        />
        <h1 className="login-title">CỔNG THÔNG TIN GIÁO DỤC QUỐC GIA</h1>
      </div>

      <div className="login-form-box">
        <h2 className="login-form-title">Đăng nhập hệ thống</h2>

        <input
          className="login-input"
          placeholder="Tên đăng nhập"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          className="login-input"
          type="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="login-btn"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </div>

      <ToastContainer position="top-center" autoClose={2000} />
    </div>
  );
}

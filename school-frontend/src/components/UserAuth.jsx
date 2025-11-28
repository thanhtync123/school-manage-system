import React, { useState } from "react";
import db from "../db";
import { useAuth } from "../utils/AuthContext";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const roles = ["Admin", "Giáo viên", "Học sinh", "Phụ huynh"];

export default function UserAuth() {
  const { user, login, logout } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Học sinh");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  // --- Đăng ký ---
  const handleRegister = async () => {
    if (!username || !password) {
      toast.error("⚠️ Vui lòng nhập đủ tên đăng nhập và mật khẩu!");
      return;
    }

    const existing = await db.users.where("username").equals(username).first();
    if (existing) {
      toast.error("❌ Tên đăng nhập đã tồn tại!");
      return;
    }

    await db.users.add({
      username,
      email,
      password,
      role,
      createdAt: new Date().toISOString(),
    });

    toast.success("✅ Đăng ký thành công! Bạn có thể đăng nhập ngay.");
    setIsRegister(false);
    setUsername("");
    setEmail("");
    setPassword("");
    setRole("Học sinh");
  };

  // --- Đăng nhập ---
  const handleLogin = async () => {
    if (!username || !password) {
      toast.warn("⚠️ Vui lòng nhập tên đăng nhập và mật khẩu!");
      return;
    }

    const dbUser = await db.users.where("username").equals(username).first();
    if (!dbUser || dbUser.password !== password) {
      toast.error("❌ Sai tên đăng nhập hoặc mật khẩu!");
      return;
    }

    login(dbUser);
    toast.success(`🎉 Xin chào ${dbUser.username}!`);
  };

  // --- Nếu đã đăng nhập ---
  if (user) {
    return (
      <div style={loggedInBox}>
        <h2>Xin chào, <b>{user.username}</b></h2>
        <p>Vai trò: <b>{user.role}</b></p>
        <button onClick={logout} style={logoutBtn}>
          🚪 Đăng xuất
        </button>
        <ToastContainer position="top-center" autoClose={2000} />
      </div>
    );
  }

  // --- Form đăng nhập / đăng ký ---
  return (
    <div style={container}>
      {/* Logo + Tiêu đề */}
      <div style={headerBox}>
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/2/21/Coat_of_arms_of_Vietnam.svg"
          alt="Logo Quốc huy Việt Nam"
          style={logo}
        />
        <h1 style={title}>Cổng thông tin Giáo dục quốc gia</h1>
      </div>

      {/* Form */}
      <div style={formBox}>
        <h2 style={{ marginBottom: 20 }}>
          {isRegister ? "📝 Đăng ký tài khoản" : "🔑 Đăng nhập hệ thống"}
        </h2>

        <input
          placeholder="Tên đăng nhập"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={input}
        />

        {isRegister && (
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={input}
          />
        )}

        <input
          type="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={input}
        />

        {isRegister && (
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={input}
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        )}

        {isRegister ? (
          <>
            <button onClick={handleRegister} style={btn}>
              Đăng ký
            </button>
            <p style={switchText}>
              Đã có tài khoản?{" "}
              <a href="#" onClick={() => setIsRegister(false)}>
                Đăng nhập
              </a>
            </p>
          </>
        ) : (
          <>
            <button onClick={handleLogin} style={btn}>
              Đăng nhập
            </button>
            <p style={switchText}>
              Chưa có tài khoản?{" "}
              <a href="#" onClick={() => setIsRegister(true)}>
                Đăng ký
              </a>
            </p>
          </>
        )}
      </div>

      <ToastContainer position="top-center" autoClose={2000} />
    </div>
  );
}

// --- Styles ---
const container = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  background: "linear-gradient(135deg, #6fb1fc, #4364f7, #0052d4)",
  color: "#fff",
  fontFamily: "Segoe UI, Arial, sans-serif",
  textAlign: "center",
  padding: 20,
};

const headerBox = {
  display: "flex",
  alignItems: "center",
  gap: 15,
  marginBottom: 40,
};

const logo = {
  width: 70,
  height: 70,
  background: "#fff",
  borderRadius: "50%",
  padding: 5,
  boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
};

const title = {
  fontSize: "2rem",
  fontWeight: "bold",
  textShadow: "0 2px 6px rgba(0,0,0,0.3)",
};

const formBox = {
  background: "#fff",
  borderRadius: 12,
  boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
  padding: "30px 40px",
  width: "90%",
  maxWidth: 400,
  color: "#333",
};

const input = {
  width: "100%",
  padding: "10px 12px",
  marginBottom: 12,
  borderRadius: 6,
  border: "1px solid #ccc",
  fontSize: 15,
};

const btn = {
  width: "100%",
  padding: "10px",
  backgroundColor: "#0052d4",
  color: "white",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontSize: 16,
  transition: "0.3s",
};

const switchText = {
  marginTop: 10,
  fontSize: "0.9em",
  color: "#333",
};

const loggedInBox = {
  textAlign: "center",
  padding: "50px 20px",
  background: "#fff",
  borderRadius: 12,
  boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
  width: "90%",
  maxWidth: 400,
  margin: "100px auto",
  color: "#333",
};

const logoutBtn = {
  marginTop: 15,
  padding: "8px 16px",
  backgroundColor: "#f44336",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontSize: 15,
};

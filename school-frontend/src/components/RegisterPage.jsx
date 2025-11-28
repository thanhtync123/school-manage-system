import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Copy, RefreshCcw } from "lucide-react";
import { createUser } from "../services/userService";
import "./RegisterPage.css";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    password: "",
    fullName: "",
    role: "student",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState("Weak");

  const handleChange = (e) => {
    const value = e.target.value;
    setForm({ ...form, [e.target.name]: value });

    if (e.target.name === "password") checkStrength(value);
  };

  const generatePassword = () => {
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()";
    let pwd = "";
    for (let i = 0; i < 12; i++) {
      pwd += charset[Math.floor(Math.random() * charset.length)];
    }
    setForm({ ...form, password: pwd });
    checkStrength(pwd);
  };

  const copyPassword = () => {
    navigator.clipboard.writeText(form.password);
    alert("Copied!");
  };

  const checkStrength = (pwd) => {
    let score = 0;
    if (pwd.length > 6) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) setStrength("Weak");
    else if (score === 2) setStrength("Medium");
    else setStrength("Strong");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await createUser(form);
      alert("Đăng ký thành công!");
      navigate("/login");
    } catch (err) {
      alert("Lỗi đăng ký: " + err.message);
    }
  };

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleRegister}>
        <h2>Đăng ký tài khoản</h2>

        <label>Họ và tên</label>
        <input
          name="fullName"
          value={form.fullName}
          onChange={handleChange}
          required
        />

        <label>Tên đăng nhập</label>
        <input
          name="username"
          value={form.username}
          onChange={handleChange}
          required
        />

        <label>Mật khẩu</label>

        <div className="password-tools">
          <button type="button" onClick={copyPassword}>
            <Copy size={18} /> Copy
          </button>

          <button type="button" onClick={generatePassword}>
            <RefreshCcw size={18} /> Generate
          </button>
        </div>

        <div className="password-box">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <div
            className="toggle-eye"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </div>
        </div>

        <div className="strength-line">
          <span>
            Strength:{" "}
            <span
              className={
                strength === "Strong"
                  ? "strong"
                  : strength === "Medium"
                  ? "medium"
                  : "weak"
              }
            >
              {strength}
            </span>
          </span>
        </div>

        <label>Vai trò</label>
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="student">Học sinh</option>
          <option value="teacher">Giáo viên</option>
          <option value="admin">Quản trị trường</option>
          <option value="sogd">Sở GD</option>
        </select>

        <button type="submit" className="submit-btn">
          Đăng ký
        </button>
      </form>
    </div>
  );
}

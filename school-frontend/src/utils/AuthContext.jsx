import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
} from "react";
import db from "../db";

/**
 * AuthContext: cung cấp user + hàm đăng nhập, đăng xuất và kiểm tra quyền.
 */
const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => {},
  logout: () => {},
  refreshUser: async () => {},
  hasRole: () => false,
  hasAnyRole: () => false,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user từ localStorage khi app khởi động
  useEffect(() => {
    try {
      const saved = localStorage.getItem("eduUser");
      if (saved) setUser(JSON.parse(saved));
    } catch (e) {
      console.error("Lỗi load user từ localStorage:", e);
    }
    setLoading(false);
  }, []);

  // Đăng nhập
  const login = async (userObj) => {
    try {
      if (!userObj || !userObj.username || !userObj.role) {
        throw new Error("Thông tin đăng nhập không hợp lệ!");
      }

      localStorage.setItem("eduUser", JSON.stringify(userObj));
      setUser(userObj);
    } catch (e) {
      console.error("Lỗi đăng nhập:", e);
      throw e;
    }
  };

  // Đăng xuất
  const logout = () => {
    try {
      localStorage.removeItem("eduUser");
      setUser(null);
    } catch (e) {
      console.error("Lỗi đăng xuất:", e);
    }
  };

  // Đồng bộ user từ DB (nếu có backend hoặc local DB Dexie)
  const refreshUser = async () => {
    try {
      if (!user?.id) return;
      const latest = await db.users.get(user.id);

      if (!latest) {
        logout();
        return;
      }

      setUser(latest);
      localStorage.setItem("eduUser", JSON.stringify(latest));
    } catch (e) {
      console.error("Lỗi refreshUser:", e);
    }
  };

  // Helper kiểm tra role
  const hasRole = (role) => user?.role === role;
  const hasAnyRole = (roles) => roles.includes(user?.role);

  // Memoize tránh re-render không cần thiết
  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      refreshUser,
      hasRole,
      hasAnyRole,
    }),
    [user, loading]
  );

  // Tránh render UI khi đang load user từ localStorage
  if (loading) return <div>Loading...</div>;

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

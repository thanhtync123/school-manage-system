// App.jsx — chuẩn React Router, không nested <BrowserRouter>
import React, { useState, useEffect, useMemo } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import localforage from "localforage";

import { useAuth } from "./utils/AuthContext";

// Pages
import LandingHome from "./landing/LandingHome";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage"; // ✅ thêm

// Components
import DarkModeToggle from "./landing/DarkModeToggle";
import SearchFilterPanel from "./components/SearchFilterPanel";
import Dashboard from "./components/Dashboard";
import ChartAcademic from "./components/ChartAcademic";
import ChartConduct from "./components/ChartConduct";
import SchoolRanking from "./components/SchoolRanking";
import PromotionDashboard from "./components/PromotionDashboard";
import RoleHome from "./components/RoleHome";

// Services / Utils
import syncService from "./services/syncService";
import { getStudentFullProfile, validateRelations } from "./utils/relationships";

// ======== RequireAuth Component ========
const RequireAuth = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return children;
};

// ======== App Component ========
export default function App() {
  const { user, logout } = useAuth();

  // -------- APP STATE -------- //
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [scores, setScores] = useState([]);
  const [activities, setActivities] = useState([]);
  const [awards, setAwards] = useState([]);
  const [conducts, setConducts] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // ============================
  // LOAD DATA FROM LOCALFORAGE
  // ============================
  const refresh = async () => {
    setLoading(true);
    try {
      const keys = await localforage.keys();
      const allData = await Promise.all(
        keys.map(async (k) => {
          const raw = await localforage.getItem(k);
          try {
            return JSON.parse(raw);
          } catch {
            return null;
          }
        })
      );

      const filter = (t) => allData.filter((i) => i && i.type === t);

      setStudents(filter("student"));
      setTeachers(filter("teacher"));
      setScores(filter("score"));
      setActivities(filter("activity"));
      setAwards(filter("award"));
      setConducts(filter("conduct"));
      setCertificates(filter("certificate"));
      setUsers(filter("user"));

      const errors = validateRelations({
        students: filter("student"),
        teachers: filter("teacher"),
        scores: filter("score"),
        activities: filter("activity"),
        conducts: filter("conduct"),
        awards: filter("award"),
      });

      if (errors.length) console.warn("⚠️ Relation issues:", errors);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  // ============================
  // AUTO SYNC EVERY 5 MIN
  // ============================
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(async () => {
      setSyncing(true);
      try {
        await syncService.syncCollections([
          "student",
          "teacher",
          "score",
          "activity",
          "award",
          "conduct",
          "certificate",
          "school",
          "class",
        ]);
        toast.success("🔄 Đồng bộ tự động hoàn tất!");
        refresh();
      } catch (err) {
        toast.error("❌ Lỗi đồng bộ tự động");
      } finally {
        setSyncing(false);
      }
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [user]);

  // ============================
  // MANUAL SYNC BUTTON
  // ============================
  const handleManualSync = async () => {
    setSyncing(true);
    try {
      await syncService.syncCollections([
        "student",
        "teacher",
        "score",
        "activity",
        "award",
        "conduct",
        "certificate",
        "school",
        "class",
      ]);

      toast.success("✅ Đồng bộ thành công!");
      refresh();
    } catch (err) {
      toast.error("❌ Đồng bộ thất bại");
    } finally {
      setSyncing(false);
    }
  };

  // ============================
  // ROLE FILTERING
  // ============================
  const {
    studentsF,
    teachersF,
    scoresF,
    conductsF,
    activitiesF,
    awardsF,
    certificatesF,
  } = useMemo(() => {
    let s = [...students];
    let t = [...teachers];
    let sc = [...scores];
    let c = [...conducts];
    let act = [...activities];
    let aw = [...awards];
    let cer = [...certificates];

    if (user) {
      switch (user.role) {
        case "Hiệu trưởng":
        case "Phó hiệu trưởng":
          s = s.filter((x) => x.schoolId === user.schoolId);
          t = t.filter((x) => x.schoolId === user.schoolId);
          sc = sc.filter((x) => s.some((st) => st.id === x.studentId));
          c = c.filter((x) => s.some((st) => st.id === x.studentId));
          act = act.filter((x) => s.some((st) => st.id === x.studentId));
          aw = aw.filter((x) => s.some((st) => st.id === x.studentId));
          cer = cer.filter((x) => s.some((st) => st.id === x.studentId));
          break;

        case "GV Bộ môn":
          s = s.filter((x) => x.subject === user.subject);
          t = t.filter((x) => x.subject === user.subject);
          sc = sc.filter((x) => s.some((st) => st.id === x.studentId));
          c = c.filter((x) => s.some((st) => st.id === x.studentId));
          act = act.filter((x) => s.some((st) => st.id === x.studentId));
          aw = aw.filter((x) => s.some((st) => st.id === x.studentId));
          break;
      }
    }

    return {
      studentsF: s,
      teachersF: t,
      scoresF: sc,
      conductsF: c,
      activitiesF: act,
      awardsF: aw,
      certificatesF: cer,
    };
  }, [students, teachers, scores, conducts, activities, awards, certificates, user]);

  // ============================
  // RENDER
  // ============================
  return (
    <>
      <ToastContainer position="top-center" autoClose={2500} />

      <Routes>
        {/* LANDING PAGE */}
        <Route
          path="/"
          element={!user ? <LandingHome /> : <Navigate to="/dashboard" replace />}
        />

        {/* LOGIN PAGE */}
        <Route path="/login" element={<LoginPage />} />

        {/* REGISTER PAGE */}
        <Route path="/register" element={<RegisterPage />} /> {/* ✅ cập nhật */}

        {/* DASHBOARD */}
        <Route
          path="/dashboard/*"
          element={
            <RequireAuth>
              <div className="max-w-[1200px] mx-auto p-6 dark:text-gray-200">
                <div className="flex justify-between items-center mb-6">
                  <h1 className="text-2xl font-bold text-primary dark:text-blue-300">
                    🎓 Quản lý trường học
                  </h1>

                  <div className="flex items-center gap-3">
                    <DarkModeToggle />

                    <button
                      onClick={handleManualSync}
                      disabled={syncing}
                      className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {syncing ? "⏳ Đang đồng bộ..." : "🔄 Đồng bộ"}
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        toast.info("🔒 Đã đăng xuất");
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      Đăng xuất
                    </button>
                  </div>
                </div>

                {loading && <p>Đang tải dữ liệu...</p>}

                <SearchFilterPanel
                  students={studentsF}
                  scores={scoresF}
                  activities={activitiesF}
                  conducts={conductsF}
                />

                <Dashboard
                  students={studentsF}
                  teachers={teachersF}
                  activities={activitiesF}
                />

                <ChartAcademic
                  scores={studentsF.map((s) => {
                    const full = getStudentFullProfile(s, {
                      students: studentsF,
                      teachers: teachersF,
                      scores: scoresF,
                      activities: activitiesF,
                      conducts: conductsF,
                      awards: awardsF,
                      portfolios: certificatesF,
                    });

                    const avg = full.scores.length
                      ? full.scores.reduce((sum, sc) => sum + Number(sc.avgScore), 0) /
                        full.scores.length
                      : 0;

                    return { name: s.fullName || s.name, avg: Number(avg.toFixed(2)) };
                  })}
                />

                <ChartConduct
                  conducts={Object.entries(
                    conductsF.reduce((acc, c) => {
                      const rank = c.rank || "Chưa đánh giá";
                      acc[rank] = (acc[rank] || 0) + 1;
                      return acc;
                    }, {})
                  ).map(([name, value]) => ({ name, value }))}
                />

                <SchoolRanking
                  students={studentsF}
                  scores={scoresF}
                  conducts={conductsF}
                />

                <PromotionDashboard />

                <RoleHome
                  user={user}
                  students={studentsF}
                  teachers={teachersF}
                  scores={scoresF}
                  activities={activitiesF}
                  conducts={conductsF}
                  awards={awardsF}
                  certificates={certificatesF}
                  users={users}
                  refresh={refresh}
                  toast={toast}
                />
              </div>
            </RequireAuth>
          }
        />

        {/* 404 */}
        <Route path="*" element={<div>❌ Trang không tồn tại</div>} />
      </Routes>
    </>
  );
}

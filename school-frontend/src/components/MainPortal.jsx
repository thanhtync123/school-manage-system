// src/components/MainPortal.jsx
import React, { useState, useEffect } from "react";
import localforage from "localforage";
import {
  SchoolForm,
  StudentForm,
  StudentList,
  TeacherForm,
  TeacherList,
  IncidentForm,
  IncidentList,
  ScoreForm,
  ScoreList,
  ActivityForm,
  ActivityList,
  AwardForm,
  AwardList,
  ConductForm,
  ConductList,
  CertificateManager,
  PortfolioView,
  SearchFilterPanel,
  Dashboard,
  ChartAcademic,
  ChartConduct,
  SchoolRanking,
  RoleManager,
  BackupRestore,
  NotificationPanel,
  RequireRole,
} from "./_imports"; // 👈 ta sẽ gom import ở bước 2

import { getStudentFullProfile, validateRelations } from "../utils/relationships";

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, errorInfo) {
    console.error(error, errorInfo);
  }
  render() {
    if (this.state.hasError)
      return <p>Đã có lỗi xảy ra. Vui lòng thử lại.</p>;
    return this.props.children;
  }
}

// --- Hàm load dữ liệu ---
async function loadAllByType(type) {
  const keys = await localforage.keys();
  const all = await Promise.all(
    keys.map(async (k) => {
      const raw = await localforage.getItem(k);
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    })
  );
  return all.filter((i) => i && i.type === type);
}

export default function MainPortal({ user }) {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [scores, setScores] = useState([]);
  const [activities, setActivities] = useState([]);
  const [awards, setAwards] = useState([]);
  const [conducts, setConducts] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const [s, t, i, sc, a, aw, co, ce, u, n] = await Promise.all([
        loadAllByType("student"),
        loadAllByType("teacher"),
        loadAllByType("incident"),
        loadAllByType("score"),
        loadAllByType("activity"),
        loadAllByType("award"),
        loadAllByType("conduct"),
        loadAllByType("certificate"),
        loadAllByType("user"),
        loadAllByType("notification"),
      ]);
      setStudents(s);
      setTeachers(t);
      setIncidents(i);
      setScores(sc);
      setActivities(a);
      setAwards(aw);
      setConducts(co);
      setCertificates(ce);
      setUsers(u);
      setNotifications(n);

      const relationErrors = validateRelations({
        students: s,
        teachers: t,
        scores: sc,
        activities: a,
        conducts: co,
        awards: aw,
      });
      if (relationErrors.length)
        console.warn("⚠️ Relation warnings:", relationErrors);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const [filtered, setFiltered] = useState({
    students,
    scores,
    activities,
    conducts,
  });

  useEffect(() => {
    setFiltered({ students, scores, activities, conducts });
  }, [students, scores, activities, conducts]);

  const [academicData, setAcademicData] = useState([]);
  const [conductData, setConductData] = useState([]);

  useEffect(() => {
    const academic = students.map((s) => {
      const full = getStudentFullProfile(s, {
        students,
        teachers,
        scores,
        activities,
        conducts,
        awards,
        portfolios: certificates,
      });
      const avg = full.scores.length
        ? full.scores.reduce((sum, sc) => sum + Number(sc.avgScore || 0), 0) /
          full.scores.length
        : 0;
      return { name: s.fullName || s.name, avg: parseFloat(avg.toFixed(2)) };
    });
    setAcademicData(academic);

    const counts = conducts.reduce((acc, c) => {
      const rank = c.rank || "Chưa đánh giá";
      acc[rank] = (acc[rank] || 0) + 1;
      return acc;
    }, {});
    const conductArr = Object.keys(counts).map((key) => ({
      name: key,
      value: counts[key],
    }));
    setConductData(conductArr);
  }, [students, scores, conducts, activities, awards, certificates, teachers]);

  return (
    <div style={{ maxWidth: 1200, margin: "auto", padding: 20 }}>
      <h1>🎓 Xin chào, {user.username} ({user.role})</h1>
      {loading && <p>Đang tải dữ liệu...</p>}

      <section style={{ marginBottom: 30 }}>
        <NotificationPanel notifications={notifications} refresh={refresh} />
      </section>

      <section style={{ marginBottom: 40 }}>
        <SearchFilterPanel
          students={students}
          scores={scores}
          activities={activities}
          conducts={conducts}
          onFilter={setFiltered}
        />
        <ErrorBoundary>
          <Dashboard
            students={filtered.students}
            teachers={teachers}
            activities={filtered.activities}
          />
        </ErrorBoundary>
        <ErrorBoundary>
          <ChartAcademic scores={academicData} />
        </ErrorBoundary>
        <ErrorBoundary>
          <ChartConduct conducts={conductData} />
        </ErrorBoundary>
        <ErrorBoundary>
          <SchoolRanking
            students={filtered.students}
            scores={filtered.scores}
            conducts={filtered.conducts}
          />
        </ErrorBoundary>
      </section>

      {/* --- Phân quyền --- */}
      <RequireRole roles={["Admin", "Giáo viên"]}>
        <section>
          <SchoolForm onSaved={refresh} />
          <StudentForm onSaved={refresh} />
          <StudentList students={filtered.students} refresh={refresh} />
          <TeacherForm onSaved={refresh} />
          <TeacherList teachers={teachers} />
          <IncidentForm onSaved={refresh} />
          <IncidentList incidents={incidents} />
          <ScoreForm students={students} onSaved={refresh} />
          <ScoreList scores={scores} students={students} />
          <ConductForm students={students} onSaved={refresh} />
          <ConductList students={students} refresh={refresh} />
          <ActivityForm students={students} onSaved={refresh} />
          <ActivityList activities={activities} students={students} />
          <AwardForm students={students} activities={activities} onSaved={refresh} />
          <AwardList students={students} activities={activities} refresh={refresh} />
          <CertificateManager students={students} refresh={refresh} />
          <PortfolioView students={students} />
        </section>
      </RequireRole>

      <RequireRole roles={["Admin"]}>
        <section>
          <RoleManager users={users} refresh={refresh} />
          <BackupRestore refresh={refresh} />
        </section>
      </RequireRole>
    </div>
  );
}

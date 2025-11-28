// src/components/RoleHome.jsx
import React, { useState } from "react";
import { useAuth } from "../utils/AuthContext";
import Dashboard from "./Dashboard";
import UserForm from "./UserForm";
import UserList from "./UserList";
import StudentForm from "./StudentForm";
import StudentList from "./StudentList";
import TeacherForm from "./TeacherForm";
import TeacherList from "./TeacherList";
import ScoreForm from "./ScoreForm";
import ScoreList from "./ScoreList";
import ConductForm from "./ConductForm";
import ConductList from "./ConductList";
import ActivityForm from "./ActivityForm";
import ActivityList from "./ActivityList";
import AwardForm from "./AwardForm";
import AwardList from "./AwardList";
import CertificateManager from "./CertificateManager";
import PortfolioView from "./PortfolioView";
import { exportAllData, importDataFromJSON } from "../utils/adminHandlers";

export default function RoleHome({
  students, teachers, scores, conducts,
  activities, awards, certificates, users,
  refresh, toast
}) {
  const { user, logout } = useAuth();
  const [importFile, setImportFile] = useState(null);

  if (!user) return <div>Vui lòng đăng nhập!</div>;

  // --- Filter dữ liệu theo role ---
  const studentsFiltered = ["Hiệu trưởng","Phó hiệu trưởng"].includes(user.role)
    ? students.filter(s => s.schoolId === user.schoolId)
    : user.role === "GV Bộ môn"
    ? students.filter(s => s.subject === user.subject)
    : students;

  const teachersFiltered = ["Hiệu trưởng","Phó hiệu trưởng"].includes(user.role)
    ? teachers.filter(t => t.schoolId === user.schoolId)
    : user.role === "GV Bộ môn"
    ? teachers.filter(t => t.subject === user.subject)
    : teachers;

  const scoresFiltered = ["Hiệu trưởng","Phó hiệu trưởng","GV Bộ môn"].includes(user.role)
    ? scores.filter(sc => studentsFiltered.some(s => s.id === sc.studentId))
    : scores;

  const conductsFiltered = ["Hiệu trưởng","Phó hiệu trưởng","GV Bộ môn"].includes(user.role)
    ? conducts.filter(c => studentsFiltered.some(s => s.id === c.studentId))
    : conducts;

  const activitiesFiltered = user.role === "Cán bộ đoàn"
    ? activities
    : ["Hiệu trưởng","Phó hiệu trưởng","GV Bộ môn"].includes(user.role)
    ? activities.filter(a => studentsFiltered.some(s => s.id === a.studentId))
    : activities;

  const awardsFiltered = user.role === "Cán bộ đoàn"
    ? awards
    : ["Hiệu trưởng","Phó hiệu trưởng"].includes(user.role)
    ? awards.filter(a => studentsFiltered.some(s => s.id === a.studentId))
    : awards;

  const certificatesFiltered = ["Văn thư","Học vụ","Hiệu trưởng","Phó hiệu trưởng"].includes(user.role)
    ? certificates.filter(c => studentsFiltered.some(s => s.id === c.studentId))
    : certificates;

  // --- Render các section ---
  const renderAdminSection = () => (
    <>
      <div style={section}>
        <h3>🧭 Quản lý người dùng</h3>
        <UserForm refresh={refresh} />
        <UserList refreshTrigger={users.length} />
      </div>
      <div style={section}>
        <h3>💾 Sao lưu & Phục hồi dữ liệu</h3>
        <button onClick={exportAllData}>Xuất toàn bộ dữ liệu</button>
        <input type="file" accept=".json" onChange={e => setImportFile(e.target.files[0])} />
        <button disabled={!importFile} onClick={() => importDataFromJSON(importFile)}>Phục hồi dữ liệu</button>
      </div>
    </>
  );

  return (
    <div style={container}>
      <h1>👋 Xin chào, {user.username} ({user.role})</h1>

      {/* Dashboard chung cho tất cả role */}
      <Dashboard
        students={studentsFiltered}
        teachers={teachersFiltered}
        conducts={conductsFiltered}
        activities={activitiesFiltered}
        awards={awardsFiltered}
        certificates={certificatesFiltered}
        title="📊 Thống kê trực quan"
        role={user.role}
      />

      {/* Section riêng theo role */}
      {user.role === "Admin" && renderAdminSection()}

      {["Hiệu trưởng","Phó hiệu trưởng"].includes(user.role) && (
        <>
          <StudentForm onSaved={refresh} />
          <StudentList students={studentsFiltered} refresh={refresh} />

          <TeacherForm onSaved={refresh} />
          <TeacherList teachers={teachersFiltered} />

          <ScoreForm students={studentsFiltered} onSaved={refresh} />
          <ScoreList scores={scoresFiltered} students={studentsFiltered} />

          <ConductForm students={studentsFiltered} onSaved={refresh} />
          <ConductList students={studentsFiltered} refresh={refresh} />

          <ActivityForm students={studentsFiltered} onSaved={refresh} />
          <ActivityList activities={activitiesFiltered} students={studentsFiltered} />

          <AwardForm students={studentsFiltered} activities={activitiesFiltered} onSaved={refresh} />
          <AwardList students={studentsFiltered} activities={activitiesFiltered} refresh={refresh} />

          <CertificateManager students={studentsFiltered} refresh={refresh} />
          <PortfolioView students={studentsFiltered} />
        </>
      )}

      {user.role === "GV Bộ môn" && (
        <>
          <ScoreForm students={studentsFiltered} onSaved={refresh} />
          <ScoreList scores={scoresFiltered} students={studentsFiltered} />

          <ConductForm students={studentsFiltered} onSaved={refresh} />
          <ConductList students={studentsFiltered} refresh={refresh} />

          <ActivityList activities={activitiesFiltered} students={studentsFiltered} />
        </>
      )}

      {user.role === "Cán bộ đoàn" && (
        <>
          <ActivityForm students={studentsFiltered} onSaved={refresh} />
          <ActivityList activities={activitiesFiltered} students={studentsFiltered} />
          <AwardForm students={studentsFiltered} activities={activitiesFiltered} onSaved={refresh} />
          <AwardList students={studentsFiltered} activities={activitiesFiltered} refresh={refresh} />
        </>
      )}

      {["Văn thư","Học vụ"].includes(user.role) && (
        <>
          <CertificateManager students={studentsFiltered} refresh={refresh} />
          <PortfolioView students={studentsFiltered} />
        </>
      )}

      {["Khách","Thanh tra"].includes(user.role) && (
        <>
          <p>Số học sinh: {studentsFiltered.length}</p>
          <p>Số giáo viên: {teachersFiltered.length}</p>
          <p>Số bảng điểm: {scoresFiltered.length}</p>
        </>
      )}

      <button style={logoutBtn} onClick={logout}>Đăng xuất</button>
    </div>
  );
}

// --- Styles ---
const container = { padding: 40, fontFamily: "Segoe UI, sans-serif" };
const section = { marginTop: 30, borderTop: "1px solid #ccc", paddingTop: 20 };
const logoutBtn = {
  marginTop: 40,
  background: "#c0392b",
  color: "white",
  border: "none",
  padding: "10px 20px",
  borderRadius: 6,
  cursor: "pointer",
};

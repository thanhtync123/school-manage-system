// src/components/Dashboard.jsx
import React, { memo } from "react";

const StatCard = memo(({ title, value, icon, color }) => (
  <div
    style={{
      flex: 1,
      minWidth: 160,
      padding: 20,
      borderRadius: 8,
      backgroundColor: color || "#f5f5f5",
      display: "flex",
      alignItems: "center",
      gap: 15,
      boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      transition: "transform 0.2s ease, box-shadow 0.2s ease",
      cursor: "default",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "translateY(-4px)";
      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.1)";
    }}
  >
    <div style={{ fontSize: 40, userSelect: "none" }}>{icon}</div>
    <div>
      <div style={{ fontSize: 16, fontWeight: 600, color: "#333" }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: "bold", color: "#111" }}>
        {value ?? "--"}
      </div>
    </div>
  </div>
));

export default function Dashboard({
  students = [],
  teachers = [],
  conducts = [],
  activities = [],
  awards = [],
  certificates = [],
  incidents = 0,
  role = "Admin",
  title = "Tổng quan dữ liệu",
}) {
  const counts = {
    students: students.length,
    teachers: teachers.length,
    incidents: role === "Admin" ? incidents : 0,
    activities: activities.length,
    awards: awards.length,
    conducts: conducts.length,
    certificates: certificates.length,
  };

  const cards = [
    { key: "students", title: "Học sinh", value: counts.students, icon: "👩‍🎓", color: "#a0d8f1" },
    { key: "teachers", title: "Giáo viên", value: counts.teachers, icon: "👨‍🏫", color: "#f7c59f" },
    { key: "incidents", title: "Sự cố", value: counts.incidents, icon: "⚡", color: "#f28c8c" },
    { key: "activities", title: "Hoạt động", value: counts.activities, icon: "🏆", color: "#a0f1c3" },
    { key: "awards", title: "Giải thưởng", value: counts.awards, icon: "🏅", color: "#f2e18f" },
    { key: "conducts", title: "Hạnh kiểm", value: counts.conducts, icon: "📝", color: "#d8a0f1" },
    { key: "certificates", title: "Chứng nhận", value: counts.certificates, icon: "📜", color: "#f1b3a0" },
  ];

  // Lọc card = 0 để role khác không thấy
  const visibleCards = cards.filter(c => c.value > 0 || role === "Admin");

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📊 {title}</h2>
      <div style={styles.grid}>
        {visibleCards.map((card) => (
          <StatCard
            key={card.key}
            title={card.title}
            value={card.value}
            icon={card.icon}
            color={card.color}
          />
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { marginBottom: 30 },
  title: { marginBottom: 15, fontWeight: 700, color: "#333" },
  grid: { display: "flex", flexWrap: "wrap", gap: 15, alignItems: "stretch" },
};

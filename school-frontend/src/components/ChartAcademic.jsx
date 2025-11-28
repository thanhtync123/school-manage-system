// src/components/ChartAcademic.jsx
import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LabelList,
} from "recharts";

/**
 * ChartAcademic
 * @param {*} scores - mảng bảng điểm { studentId, avgScore }
 * @param {*} students - mảng học sinh { id, fullName, name }
 */
export default function ChartAcademic({ scores = [], students = [] }) {
  if (!scores.length || !students.length) {
    return (
      <div
        style={{
          padding: 15,
          border: "1px solid #ccc",
          borderRadius: 8,
          backgroundColor: "#fff",
          marginBottom: 30,
        }}
      >
        <h3 style={{ marginBottom: 15 }}>📊 Điểm trung bình học sinh</h3>
        <p>Chưa có dữ liệu bảng điểm để hiển thị.</p>
      </div>
    );
  }

  // --- Tính điểm trung bình mỗi học sinh ---
  const data = students.map((s) => {
    const sScores = scores.filter((sc) => sc.studentId === s.id);
    const avg = sScores.length
      ? sScores.reduce((sum, sc) => sum + Number(sc.avgScore || 0), 0) /
        sScores.length
      : 0;
    return {
      name: s.fullName || s.name,
      avg: parseFloat(avg.toFixed(2)),
    };
  });

  return (
    <div
      style={{
        width: "100%",
        marginBottom: 30,
        padding: 15,
        border: "1px solid #ccc",
        borderRadius: 8,
        boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
        backgroundColor: "#fff",
      }}
    >
      <h3 style={{ marginBottom: 15 }}>📊 Điểm trung bình học sinh</h3>

      <ResponsiveContainer width="100%" height={350}>
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis
            dataKey="name"
            angle={-45}
            textAnchor="end"
            interval={0}
            height={60}
          />
          <YAxis
            domain={[0, 10]}
            tickCount={11}
            label={{
              value: "Điểm TB",
              angle: -90,
              position: "insideLeft",
              offset: 10,
            }}
          />
          <Tooltip
            formatter={(value) => value}
            cursor={{ fill: "rgba(200,200,200,0.1)" }}
          />
          <Legend verticalAlign="top" height={36} />
          <Bar dataKey="avg" name="Điểm TB" fill="#8884d8">
            <LabelList dataKey="avg" position="top" />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

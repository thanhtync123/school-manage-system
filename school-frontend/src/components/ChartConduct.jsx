// src/components/ChartConduct.jsx
import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

/**
 * ChartConduct
 * @param {*} conducts - mảng hạnh kiểm { studentId, rank: "Tốt"|"Khá"|"Trung bình"|... }
 */
export default function ChartConduct({ conducts = [] }) {
  if (!conducts.length) {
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
        <h3 style={{ marginBottom: 15 }}>📊 Phân bố hạnh kiểm học sinh</h3>
        <p>Chưa có dữ liệu hạnh kiểm để hiển thị.</p>
      </div>
    );
  }

  // --- Đếm số lượng học sinh theo hạnh kiểm ---
  const counts = conducts.reduce((acc, c) => {
    const rank = c.rank || "Chưa đánh giá";
    acc[rank] = (acc[rank] || 0) + 1;
    return acc;
  }, {});

  const data = Object.keys(counts).map((key) => ({
    name: key,
    value: counts[key],
  }));

  const COLORS = ["#4caf50", "#2196f3", "#ff9800", "#f44336", "#9c27b0"];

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
      <h3 style={{ marginBottom: 15 }}>📊 Phân bố hạnh kiểm học sinh</h3>

      <ResponsiveContainer width="100%" height={350}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={120}
            label={({ name, percent, value }) =>
              `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
            }
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [`${value} học sinh`, name]}
          />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

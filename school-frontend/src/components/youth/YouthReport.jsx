// src/components/youth/YouthReport.jsx
import React, { useEffect, useState } from "react";
import localforage from "localforage";

export default function YouthReport() {
  const [stats, setStats] = useState({
    activities: 0,
    volunteers: 0,
    rewards: 0,
    discipline: 0,
  });

  const load = async () => {
    const keys = await localforage.keys();
    let act = 0, vol = 0, rew = 0, dis = 0;

    for (const k of keys) {
      if (k.startsWith("y_activity_")) act++;
      else if (k.startsWith("y_vol_")) vol++;
      else if (k.startsWith("y_reward_")) rew++;
      else if (k.startsWith("y_discipline_")) dis++;
    }

    setStats({ activities: act, volunteers: vol, rewards: rew, discipline: dis });
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div style={box}>
      <h3>📊 Báo cáo tổng hợp hoạt động Đoàn - Đội</h3>
      <table style={table}>
        <tbody>
          <tr><td>Tổng số hoạt động tổ chức</td><td>{stats.activities}</td></tr>
          <tr><td>Số lượt tham gia tình nguyện</td><td>{stats.volunteers}</td></tr>
          <tr><td>Đề xuất khen thưởng</td><td>{stats.rewards}</td></tr>
          <tr><td>Bản ghi vi phạm / kỷ luật</td><td>{stats.discipline}</td></tr>
        </tbody>
      </table>
    </div>
  );
}

const box = { border: "1px solid #ccc", padding: 20, borderRadius: 8, background: "#fff" };
const table = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: 10,
  textAlign: "left",
};

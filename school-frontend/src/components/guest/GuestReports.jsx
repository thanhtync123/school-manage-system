// src/components/guest/GuestReports.jsx
import React from "react";
import SchoolRanking from "../SchoolRanking";
import ChartAcademic from "../ChartAcademic";
import ChartConduct from "../ChartConduct";

export default function GuestReports({ students, scores, conducts, academicData, conductData }) {
  return (
    <div style={{ marginBottom: 40 }}>
      <h3>📊 Báo cáo tổng quan</h3>
      <ChartAcademic scores={academicData} />
      <ChartConduct conducts={conductData} />
      <SchoolRanking students={students} scores={scores} conducts={conducts} />
    </div>
  );
}

import React from "react";

export default function StudentPage({ user }) {
  return (
    <div style={{ textAlign: "center", padding: 40 }}>
      <h1>👩‍🎓 Xin chào {user.username}</h1>
      <p>Bạn đang truy cập vào hồ sơ học sinh của mình.</p>
      <p>Thông tin học tập, hạnh kiểm và hoạt động sẽ hiển thị tại đây sau khi tích hợp.</p>
    </div>
  );
}

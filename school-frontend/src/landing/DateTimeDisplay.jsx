import React, { useEffect, useState } from "react";

const DateTimeDisplay = () => {
  const [timeString, setTimeString] = useState("");
  const [dateString, setDateString] = useState("");

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();

      // Format time in GMT+7 (Vietnam)
      const time = now.toLocaleTimeString("en-GB", {
        hour12: false,
        timeZone: "Asia/Ho_Chi_Minh",
      });

      const date = now.toLocaleDateString("vi-VN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Asia/Ho_Chi_Minh",
      });

      setTimeString(time);
      setDateString(date);
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        position: "absolute",
        top: 10,
        right: 20,
        textAlign: "center",
        fontFamily: "'Orbitron', monospace",
        color: "#eff4ff",
        background: "#000",
        padding: "6px 12px",
        borderRadius: "6px",
        fontSize: "14px",
        boxShadow: "0 0 10px rgba(0,255,150,0.6)",
      }}
    >
      <div style={{ fontSize: "18px", letterSpacing: "1px" }}>
        {timeString}
      </div>
      <div style={{ fontSize: "12px", opacity: 0.9 }}>
        {dateString} (GMT+7)
      </div>
    </div>
  );
};

export default DateTimeDisplay;

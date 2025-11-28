// src/landing/LandingSearchBar.jsx
import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import localforage from "localforage";

/*
  LandingSearchBar
  - Props:
    * onSearch({ keyword, level, province, year, studentId })   // optional callback
  - Features:
    * Keyword input (supports autocomplete by student name / mã số)
    * Select: level (Tiểu học / THCS / THPT)
    * Select: province (list demo; you can replace with API)
    * Select: year (years list)
    * Debounced suggestions (reads students from localforage if available)
    * Keyboard navigation (ArrowUp / ArrowDown / Enter / Esc)
    * Accessible with aria attributes
*/

const DEFAULT_PROVINCES = [
  "Toàn quốc",
  "Hà Nội",
  "Hồ Chí Minh",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
  "Bắc Ninh",
  "Đắk Lắk",
];

const LEVELS = ["", "Tiểu học", "THCS", "THPT"];
const YEARS = ["", "2021-2022", "2022-2023", "2023-2024", "2024-2025"];

export default function LandingSearchBar({ onSearch }) {
  const [keyword, setKeyword] = useState("");
  const [level, setLevel] = useState("");
  const [province, setProvince] = useState("");
  const [year, setYear] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // cache students fetched from localforage (id, fullName, studentCode)
  const studentsRef = useRef([]);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  // load students from localforage once (non-blocking)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const keys = await localforage.keys();
        // attempt to load items with type === 'student'
        const items = await Promise.all(
          keys.map(async (k) => {
            try {
              const raw = await localforage.getItem(k);
              if (!raw) return null;
              // raw might already be object or stringified
              const data = typeof raw === "string" ? JSON.parse(raw) : raw;
              return data && data.type === "student" ? data : null;
            } catch {
              return null;
            }
          })
        );
        if (!mounted) return;
        studentsRef.current = items.filter(Boolean).map((s) => ({
          id: s.id ?? s.studentId ?? s._id ?? Math.random().toString(36).slice(2, 9),
          name: (s.fullName || s.name || s.displayName || "").trim(),
          code: s.code || s.studentCode || s.studentId || "",
          meta: { schoolId: s.schoolId || s.school || null, raw: s },
        }));
      } catch (err) {
        // ignore; studentsRef stays empty
        console.warn("Could not load students for autocomplete:", err);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Hide suggestions when clicking outside
  useEffect(() => {
    function onDocClick(e) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
        setHighlightIndex(-1);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  // handle keyboard navigation
  const onKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightIndex >= 0 && highlightIndex < suggestions.length) {
        selectSuggestion(suggestions[highlightIndex]);
      } else {
        handleSearch(); // fallback - perform search by keyword
      }
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setHighlightIndex(-1);
    }
  };

  // select suggestion
  const selectSuggestion = (s) => {
    setKeyword(s.name || s.code || "");
    setShowSuggestions(false);
    setHighlightIndex(-1);
    // trigger search with studentId to prefer exact match
    handleSearch({ studentId: s.id, keyword: s.name || s.code });
  };

  // perform search (calls parent's callback if provided)
  const handleSearch = (extra = {}) => {
    const payload = {
      keyword: keyword.trim(),
      level,
      province,
      year,
      ...extra,
    };
    onSearch?.(payload);
  };

  // generate suggestions from studentsRef based on keyword
  const computeSuggestions = (q) => {
    if (!q || q.trim().length < 2) return [];
    const term = q.trim().toLowerCase();
    const list = studentsRef.current;
    // prioritize code startsWith, then name includes
    const byCode = list.filter((s) => s.code && s.code.toLowerCase().startsWith(term));
    const byName = list.filter((s) => s.name && s.name.toLowerCase().includes(term) && !byCode.includes(s));
    const merged = [...byCode, ...byName].slice(0, 8);
    return merged;
  };

  // debounced suggestion fetch
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!keyword || keyword.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      setHighlightIndex(-1);
      return;
    }
    setLoadingSuggestions(true);
    debounceRef.current = setTimeout(() => {
      try {
        const s = computeSuggestions(keyword);
        setSuggestions(s);
        setShowSuggestions(s.length > 0);
        setHighlightIndex(-1);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 220);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword]);

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      ref={containerRef}
      aria-live="polite"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <label style={{ display: "block", fontSize: 13, color: "#555", marginBottom: 6 }}>Mã số học sinh / Từ khóa</label>
            <div style={{ position: "relative" }}>
              <input
                ref={inputRef}
                aria-label="Tìm kiếm học sinh theo tên hoặc mã số"
                placeholder="Nhập họ tên, mã số học sinh, mã hồ sơ..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={onKeyDown}
                onFocus={() => { if (suggestions.length) setShowSuggestions(true); }}
                style={{ paddingRight: 42 }}
              />
              {/* Search icon */}
              <button
                aria-label="Tìm kiếm"
                onClick={() => handleSearch()}
                title="Tìm kiếm"
                style={{
                  position: "absolute",
                  right: 6,
                  top: 6,
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  padding: 6,
                }}
              >
                {/* simple magnifier svg */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M21 21l-4.35-4.35" stroke="#0b57d0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="11" cy="11" r="6" stroke="#0b57d0" strokeWidth="2" />
                </svg>
              </button>

              {/* suggestions dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div
                  role="listbox"
                  aria-label="Gợi ý học sinh"
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    marginTop: 8,
                    background: "#fff",
                    borderRadius: 8,
                    boxShadow: "0 8px 28px rgba(17,24,39,0.08)",
                    zIndex: 40,
                    maxHeight: 260,
                    overflow: "auto",
                    border: "1px solid #eef2f6",
                  }}
                >
                  {suggestions.map((s, idx) => (
                    <div
                      key={s.id || idx}
                      role="option"
                      aria-selected={highlightIndex === idx}
                      onMouseDown={(e) => { e.preventDefault(); selectSuggestion(s); }}
                      onMouseEnter={() => setHighlightIndex(idx)}
                      style={{
                        padding: "10px 12px",
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                        background: highlightIndex === idx ? "rgba(11,87,208,0.06)" : "transparent",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, color: "#0b57d0" }}>
                          {s.name || s.code || "—"}
                        </div>
                        <div style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>
                          {s.code ? `Mã: ${s.code}` : ""} {s.meta?.schoolId ? ` • Trường: ${s.meta.schoolId}` : ""}
                        </div>
                      </div>
                      <div style={{ color: "#9ca3af", fontSize: 13 }}>
                        Chọn
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={{ width: 180 }}>
            <label style={{ display: "block", fontSize: 13, color: "#555", marginBottom: 6 }}>Cấp học</label>
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((lv, i) => (
                <option key={i} value={lv}>{lv === "" ? "Tất cả" : lv}</option>
              ))}
            </select>
          </div>

          <div style={{ width: 220 }}>
            <label style={{ display: "block", fontSize: 13, color: "#555", marginBottom: 6 }}>Tỉnh / Thành</label>
            <select value={province} onChange={(e) => setProvince(e.target.value)}>
              {DEFAULT_PROVINCES.map((p, i) => (
                <option key={i} value={p === "Toàn quốc" ? "" : p}>{p}</option>
              ))}
            </select>
          </div>

          <div style={{ width: 160 }}>
            <label style={{ display: "block", fontSize: 13, color: "#555", marginBottom: 6 }}>Năm học</label>
            <select value={year} onChange={(e) => setYear(e.target.value)}>
              {YEARS.map((y, i) => (
                <option key={i} value={y}>{y === "" ? "Tất cả" : y}</option>
              ))}
            </select>
          </div>
        </div>

        {/* actions row */}
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 6 }}>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setKeyword("");
              setLevel("");
              setProvince("");
              setYear("");
              setSuggestions([]);
              setShowSuggestions(false);
            }}
            aria-label="Xóa bộ lọc"
          >
            Xóa
          </button>

          <button
            className="btn"
            onClick={() => handleSearch()}
            aria-label="Thực hiện tìm kiếm"
            style={{ minWidth: 120 }}
          >
            Tìm kiếm
          </button>
        </div>

        {/* small helper */}
        <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="small">Gợi ý: nhập mã học sinh hoặc họ tên (tối thiểu 2 ký tự) để hiển thị gợi ý</div>
          <div className="sync-status">{loadingSuggestions ? "Đang tìm..." : ""}</div>
        </div>
      </div>
    </motion.div>
  );
}

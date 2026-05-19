import { useState, useEffect } from "react";

const DEPARTMENTS = ["CSE", "ECE", "Mechanical", "Civil", "Physics", "Chemistry", "Mathematics"];

const initialBooks = [
  { id: "BK001", title: "Introduction to Algorithms", author: "Cormen et al.", dept: "CSE", copies: 5, issued: 0, issueDate: "", returnDate: "" },
  { id: "BK002", title: "Digital Electronics", author: "Morris Mano", dept: "ECE", copies: 3, issued: 1, issueDate: "2026-05-01", returnDate: "2026-05-20" },
  { id: "BK003", title: "Fluid Mechanics", author: "Frank White", dept: "Mechanical", copies: 2, issued: 0, issueDate: "", returnDate: "" },
  { id: "BK004", title: "Calculus", author: "James Stewart", dept: "Mathematics", copies: 4, issued: 2, issueDate: "2026-05-10", returnDate: "2026-05-24" },
  { id: "BK005", title: "Physics for Scientists", author: "Serway", dept: "Physics", copies: 3, issued: 0, issueDate: "", returnDate: "" },
];

const emptyForm = { id: "", title: "", author: "", dept: "CSE", copies: 1, issueDate: "", returnDate: "" };

function today() {
  return new Date().toISOString().slice(0, 10);
}
function twoWeeks() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

// ── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, type, visible }) {
  const colors = { success: "#0f6e56", error: "#a32d2d", info: "#185fa5" };
  return (
    <div style={{
      position: "fixed", top: 20, right: 20, zIndex: 9999,
      background: "#fff", border: `1.5px solid ${colors[type] || "#888"}`,
      borderRadius: 10, padding: "10px 20px", fontSize: 13,
      color: colors[type] || "#333", fontWeight: 500,
      boxShadow: "0 2px 12px rgba(0,0,0,0.10)",
      opacity: visible ? 1 : 0, transition: "opacity 0.3s",
      pointerEvents: "none",
    }}>
      {message}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
function Badge({ children, color }) {
  const styles = {
    green:  { background: "#eaf3de", color: "#3b6d11" },
    red:    { background: "#fcebeb", color: "#a32d2d" },
    amber:  { background: "#faeeda", color: "#854f0b" },
    blue:   { background: "#e6f1fb", color: "#185fa5" },
  };
  return (
    <span style={{
      display: "inline-block", fontSize: 11, padding: "2px 9px",
      borderRadius: 20, fontWeight: 600, ...styles[color],
    }}>
      {children}
    </span>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, alert }) {
  return (
    <div style={{
      background: "#f7f7f5", borderRadius: 10, padding: "12px 18px", flex: 1, minWidth: 110,
    }}>
      <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 600, color: alert ? "#a32d2d" : "#1a1a1a" }}>{value}</div>
    </div>
  );
}

// ── Books Tab ─────────────────────────────────────────────────────────────────
function BooksTab({ books, onIssue, onReturn, onDelete }) {
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("All");

  const filtered = books.filter(b => {
    const s = search.toLowerCase();
    const matchS = !s || b.id.toLowerCase().includes(s) || b.title.toLowerCase().includes(s) || b.author.toLowerCase().includes(s);
    const matchD = dept === "All" || b.dept === dept;
    return matchS && matchD;
  });

  return (
    <div>
      {/* Search */}
      <input
        type="text"
        placeholder="Search by ID, title or author…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={styles.input}
      />

      {/* Dept filter pills */}
      <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
        {["All", ...DEPARTMENTS].map(d => (
          <button key={d} onClick={() => setDept(d)} style={{
            ...styles.pill,
            background: dept === d ? "#e6f1fb" : "transparent",
            color: dept === d ? "#185fa5" : "#666",
            borderColor: dept === d ? "#b5d4f4" : "#ddd",
            fontWeight: dept === d ? 600 : 400,
          }}>{d}</button>
        ))}
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto", borderRadius: 12, border: "0.5px solid #e5e5e5" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#fafafa" }}>
              {["Book ID", "Title", "Author", "Dept", "Total Copies", "Available", "Issue Date", "Return Date", "Actions"].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: "center", padding: "2.5rem", color: "#aaa", fontSize: 14 }}>No books found</td></tr>
            ) : filtered.map(b => {
              const avail = b.copies - b.issued;
              const overdue = b.issued > 0 && b.returnDate && b.returnDate < today();
              return (
                <tr key={b.id} style={{ borderTop: "0.5px solid #f0f0f0" }}>
                  <td style={{ ...styles.td, fontWeight: 600 }}>{b.id}</td>
                  <td style={styles.td}>{b.title}</td>
                  <td style={{ ...styles.td, color: "#666" }}>{b.author}</td>
                  <td style={styles.td}><Badge color="blue">{b.dept}</Badge></td>
                  <td style={{ ...styles.td, textAlign: "center" }}>{b.copies}</td>
                  <td style={styles.td}>
                    <Badge color={avail <= 0 ? "red" : avail === 1 ? "amber" : "green"}>
                      {avail <= 0 ? "None" : `${avail} left`}
                    </Badge>
                  </td>
                  <td style={{ ...styles.td, color: "#777" }}>{b.issueDate || "—"}</td>
                  <td style={{ ...styles.td, color: overdue ? "#a32d2d" : "#777", fontWeight: overdue ? 600 : 400 }}>
                    {b.returnDate || "—"}{overdue ? " ⚠️" : ""}
                  </td>
                  <td style={{ ...styles.td }}>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                      <button
                        onClick={() => onIssue(b.id)}
                        disabled={avail <= 0}
                        style={{ ...styles.btnSmall, ...styles.btnAmber, opacity: avail <= 0 ? 0.4 : 1 }}
                      >Issue</button>
                      <button
                        onClick={() => onReturn(b.id)}
                        disabled={b.issued <= 0}
                        style={{ ...styles.btnSmall, ...styles.btnGreen, opacity: b.issued <= 0 ? 0.4 : 1 }}
                      >Return</button>
                      <button
                        onClick={() => onDelete(b.id)}
                        style={{ ...styles.btnSmall, ...styles.btnRed }}
                      >Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Add Book Tab ──────────────────────────────────────────────────────────────
function AddBookTab({ onAdd }) {
  const [form, setForm] = useState(emptyForm);
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  function handleSubmit() {
    onAdd(form, () => setForm(emptyForm));
  }

  return (
    <div style={{ background: "#fff", border: "0.5px solid #e5e5e5", borderRadius: 14, padding: "1.5rem" }}>
      <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 18, color: "#1a1a1a" }}>Add New Book</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 18 }}>
        {[
          { label: "Book ID", key: "id", placeholder: "e.g. BK006" },
          { label: "Title", key: "title", placeholder: "Book title" },
          { label: "Author", key: "author", placeholder: "Author name" },
        ].map(({ label, key, placeholder }) => (
          <div key={key}>
            <label style={styles.label}>{label}</label>
            <input style={styles.input} placeholder={placeholder} value={form[key]} onChange={e => set(key, e.target.value)} />
          </div>
        ))}

        <div>
          <label style={styles.label}>Department</label>
          <select style={styles.input} value={form.dept} onChange={e => set("dept", e.target.value)}>
            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>

        <div>
          <label style={styles.label}>Total Copies</label>
          <input style={styles.input} type="number" min={1} value={form.copies} onChange={e => set("copies", +e.target.value)} />
        </div>

        <div>
          <label style={styles.label}>Issue Date (optional)</label>
          <input style={styles.input} type="date" value={form.issueDate} onChange={e => set("issueDate", e.target.value)} />
        </div>

        <div>
          <label style={styles.label}>Return Date (optional)</label>
          <input style={styles.input} type="date" value={form.returnDate} onChange={e => set("returnDate", e.target.value)} />
        </div>
      </div>

      <button onClick={handleSubmit} style={{ ...styles.btnSmall, ...styles.btnGreen, padding: "9px 22px", fontSize: 14 }}>
        + Add Book
      </button>
    </div>
  );
}

// ── History Tab ───────────────────────────────────────────────────────────────
function HistoryTab({ history }) {
  if (!history.length) return (
    <div style={{ textAlign: "center", padding: "3rem", color: "#aaa", fontSize: 14 }}>
      No transactions yet. Issue or return a book to see history.
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {[...history].reverse().map((h, i) => (
        <div key={i} style={{ background: "#fff", border: "0.5px solid #e5e5e5", borderRadius: 10, padding: "11px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <Badge color={h.type === "issue" ? "amber" : h.type === "return" ? "green" : "blue"}>
              {h.type === "issue" ? "Issued" : h.type === "return" ? "Returned" : "Added"}
            </Badge>
            <span style={{ fontWeight: 600, fontSize: 13 }}>{h.title}</span>
            <span style={{ color: "#999", fontSize: 12 }}>({h.bookId})</span>
          </div>
          <div style={{ fontSize: 12, color: "#888" }}>
            {h.time}
            {h.type === "issue" && ` — Return by: ${h.returnDate}`}
            {h.type === "return" && ` — Returned on: ${h.date}`}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [books, setBooks] = useState(initialBooks);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState("books");
  const [toast, setToast] = useState({ message: "", type: "info", visible: false });
  const [clock, setClock] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const t = setInterval(() => setClock(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(t);
  }, []);

  function showToast(message, type = "info") {
    setToast({ message, type, visible: true });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 2500);
  }

  function issueBook(id) {
    setBooks(prev => prev.map(b => {
      if (b.id !== id) return b;
      if (b.copies - b.issued <= 0) { showToast("No copies available!", "error"); return b; }
      const ret = twoWeeks();
      setHistory(h => [...h, { type: "issue", bookId: b.id, title: b.title, time: new Date().toLocaleString(), date: today(), returnDate: ret }]);
      showToast(`Issued: ${b.title}`, "success");
      return { ...b, issued: b.issued + 1, issueDate: b.issueDate || today(), returnDate: ret };
    }));
  }

  function returnBook(id) {
    setBooks(prev => prev.map(b => {
      if (b.id !== id) return b;
      if (b.issued <= 0) { showToast("No copies issued!", "error"); return b; }
      const newIssued = b.issued - 1;
      setHistory(h => [...h, { type: "return", bookId: b.id, title: b.title, time: new Date().toLocaleString(), date: today(), returnDate: b.returnDate }]);
      showToast(`Returned: ${b.title}`, "success");
      return { ...b, issued: newIssued, issueDate: newIssued === 0 ? "" : b.issueDate, returnDate: newIssued === 0 ? "" : b.returnDate };
    }));
  }

  function deleteBook(id) {
    if (!window.confirm("Delete this book?")) return;
    setBooks(prev => prev.filter(b => b.id !== id));
    showToast("Book deleted", "info");
  }

  function addBook(form, reset) {
    if (!form.id || !form.title || !form.author) { showToast("Book ID, Title and Author are required.", "error"); return; }
    if (books.find(b => b.id === form.id)) { showToast("Book ID already exists!", "error"); return; }
    setBooks(prev => [...prev, { ...form, issued: 0 }]);
    setHistory(h => [...h, { type: "add", bookId: form.id, title: form.title, time: new Date().toLocaleString(), date: today(), returnDate: "-" }]);
    showToast(`Added: ${form.title}`, "success");
    reset();
    setTab("books");
  }

  const total = books.length;
  const available = books.filter(b => b.copies - b.issued > 0).length;
  const issuedOut = books.reduce((a, b) => a + b.issued, 0);
  const overdue = books.filter(b => b.issued > 0 && b.returnDate && b.returnDate < today()).length;

  const TABS = [
    { id: "books", label: "📚 Book Catalog" },
    { id: "add", label: "➕ Add Book" },
    { id: "history", label: "🕑 History" },
  ];

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 1100, margin: "0 auto", padding: "1.5rem 1rem", background: "#f9f9f7", minHeight: "100vh" }}>
      <Toast {...toast} />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 28 }}>📖</span>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a1a", margin: 0 }}>Library Management System</h1>
            <p style={{ fontSize: 12, color: "#999", margin: 0 }}>Track books, issues & returns</p>
          </div>
        </div>
        <span style={{ fontSize: 13, color: "#888", fontVariantNumeric: "tabular-nums" }}>{clock}</span>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 10, marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <StatCard label="Total Books" value={total} />
        <StatCard label="Available" value={available} />
        <StatCard label="Issued Out" value={issuedOut} />
        <StatCard label="Overdue" value={overdue} alert={overdue > 0} />
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: "1.25rem", flexWrap: "wrap" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "7px 18px", fontSize: 13, borderRadius: 8,
            border: `0.5px solid ${tab === t.id ? "#b5d4f4" : "#ddd"}`,
            background: tab === t.id ? "#e6f1fb" : "transparent",
            color: tab === t.id ? "#185fa5" : "#555",
            fontWeight: tab === t.id ? 600 : 400, cursor: "pointer",
          }}>{t.label}</button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "books"   && <BooksTab books={books} onIssue={issueBook} onReturn={returnBook} onDelete={deleteBook} />}
      {tab === "add"     && <AddBookTab onAdd={addBook} />}
      {tab === "history" && <HistoryTab history={history} />}
    </div>
  );
}

// ── Shared Styles ─────────────────────────────────────────────────────────────
const styles = {
  input: {
    width: "100%", padding: "8px 11px", fontSize: 13,
    border: "0.5px solid #ddd", borderRadius: 8,
    background: "#fff", color: "#1a1a1a", marginBottom: 10,
    boxSizing: "border-box",
  },
  label: { display: "block", fontSize: 12, color: "#777", marginBottom: 5, fontWeight: 500 },
  th: { padding: "10px 12px", fontWeight: 600, color: "#888", fontSize: 12, textAlign: "left", whiteSpace: "nowrap" },
  td: { padding: "10px 12px", color: "#1a1a1a", verticalAlign: "middle" },
  pill: { padding: "4px 12px", fontSize: 12, borderRadius: 20, border: "0.5px solid #ddd", cursor: "pointer" },
  btnSmall: { padding: "6px 13px", fontSize: 12, borderRadius: 7, border: "none", cursor: "pointer", fontWeight: 600 },
  btnGreen: { background: "#eaf3de", color: "#3b6d11" },
  btnAmber: { background: "#faeeda", color: "#854f0b" },
  btnRed:   { background: "#fcebeb", color: "#a32d2d" },
};

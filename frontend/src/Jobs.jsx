import { useEffect, useState, useRef } from "react"
import axios from "axios"
import { Trash2, Plus, X, ChevronDown } from "lucide-react"

const STATUS_COLORS = {
  applied:   { bg: "#ede9fe", text: "#7c3aed" },
  interview: { bg: "#fef3c7", text: "#d97706" },
  offer:     { bg: "#d1fae5", text: "#059669" },
  rejected:  { bg: "#fee2e2", text: "#dc2626" },
  ghosted:   { bg: "#f3f4f6", text: "#6b7280" },
}

const STATUSES = ["applied", "interview", "offer", "rejected", "ghosted"]

const empty = {
  company: "", role: "", source: "", applied_on: "",
  current_status: "applied", effort_minutes: 0, jd_text: ""
}

function StatusPill({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const color = STATUS_COLORS[value] || STATUS_COLORS.applied

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button onClick={() => setOpen(!open)} style={{
        display: "flex", alignItems: "center", gap: 6,
        padding: "5px 10px 5px 12px", borderRadius: 20, border: "none",
        background: color.bg, color: color.text,
        fontSize: 12, fontWeight: 600, cursor: "pointer",
        transition: "opacity 0.15s"
      }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: color.text, flexShrink: 0 }} />
        {value}
        <ChevronDown size={12} />
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 100,
          background: "#fff", borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
          border: "1px solid #f0f0f0", overflow: "hidden", minWidth: 130
        }}>
          {STATUSES.map(s => {
            const c = STATUS_COLORS[s]
            return (
              <button key={s} onClick={() => { onChange(s); setOpen(false) }} style={{
                display: "flex", alignItems: "center", gap: 8,
                width: "100%", padding: "9px 14px", border: "none",
                background: s === value ? "#f9fafb" : "#fff",
                cursor: "pointer", fontSize: 13, color: "#1a1a1a",
                textAlign: "left", transition: "background 0.1s"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#f4f4f5"}
              onMouseLeave={e => e.currentTarget.style.background = s === value ? "#f9fafb" : "#fff"}
              >
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.text, flexShrink: 0 }} />
                <span style={{ fontWeight: s === value ? 600 : 400 }}>{s}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function daysSince(dateStr) {
  if (!dateStr) return "—"
  const diff = Math.floor((new Date() - new Date(dateStr)) / (1000 * 60 * 60 * 24))
  if (diff === 0) return "Today"
  if (diff === 1) return "1 day ago"
  return `${diff} days ago`
}

function MatchBar({ score }) {
  if (!score || score === 0) return <span style={{ color: "#9ca3af" }}>—</span>
  const pct = Math.round(score * 100)
  const color = pct >= 70 ? "#10b981" : pct >= 40 ? "#f59e0b" : "#ef4444"
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ width: 60, height: 6, background: "#f0f0f0", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: pct + "%", height: "100%", background: color, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: 12, color, fontWeight: 600 }}>{pct}%</span>
    </div>
  )
}

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [form, setForm] = useState(empty)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const fetch = () => axios.get("/api/jobs").then(r => setJobs(r.data))
  useEffect(() => { fetch() }, [])

  const submit = async (e) => {
    e.preventDefault()
    await axios.post("/api/jobs", form)
    fetch(); setForm(empty); setShowForm(false)
  }

  const updateStatus = async (id, status) => {
    await axios.patch(`/api/jobs/${id}`, { current_status: status })
    fetch()
  }

  const deleteJob = async (id) => {
    if (!window.confirm("Delete this application?")) return
    await axios.delete(`/api/jobs/${id}`)
    fetch()
  }

  const filtered = jobs.filter(j => {
    const matchSearch = j.company.toLowerCase().includes(search.toLowerCase()) ||
      j.role.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === "all" || j.current_status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Applications</h1>
          <p style={{ color: "#6b7280", fontSize: 14 }}>{jobs.length} total · {filtered.length} showing</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{
          display: "flex", alignItems: "center", gap: 6, padding: "10px 18px",
          background: "#18181b", color: "#fff", border: "none", borderRadius: 10,
          cursor: "pointer", fontWeight: 500, fontSize: 14
        }}>
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? "Cancel" : "Add Application"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} style={{
          background: "#fff", borderRadius: 14, padding: 24,
          boxShadow: "0 1px 3px rgba(0,0,0,0.06)", marginBottom: 20
        }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>New Application</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            {[["company","Company *"],["role","Role *"],["source","Source"],["applied_on","Applied On (YYYY-MM-DD)"]].map(([key, label]) => (
              <input key={key} placeholder={label} value={form[key]}
                onChange={e => setForm({...form, [key]: e.target.value})}
                required={label.includes("*")}
                style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14, outline: "none" }} />
            ))}
            <select value={form.current_status} onChange={e => setForm({...form, current_status: e.target.value})}
              style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14 }}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <input type="number" placeholder="Effort (minutes)" value={form.effort_minutes}
              onChange={e => setForm({...form, effort_minutes: parseInt(e.target.value) || 0})}
              style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14 }} />
          </div>
          <textarea placeholder="Paste job description here (used for resume matching)..."
            value={form.jd_text} onChange={e => setForm({...form, jd_text: e.target.value})}
            style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14, height: 100, resize: "vertical", marginBottom: 12 }} />
          <button type="submit" style={{
            padding: "10px 24px", background: "#18181b", color: "#fff",
            border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 500, fontSize: 14
          }}>Save Application</button>
        </form>
      )}

      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <input placeholder="Search company or role..." value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, padding: "9px 14px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14, outline: "none" }} />
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 14 }}>
          <option value="all">All statuses</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div style={{ background: "#fff", borderRadius: 14, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", overflow: "hidden" }}>
        <table width="100%" cellPadding={0} cellSpacing={0} style={{ fontSize: 14, borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f9fafb", borderBottom: "1px solid #f0f0f0" }}>
              {["Company","Role","Source","Applied","Status","Effort","Match",""].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 500, color: "#6b7280", fontSize: 12 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>No applications found.</td></tr>
            )}
            {filtered.map(job => (
              <tr key={job.id} style={{ borderBottom: "1px solid #f9fafb" }}>
                <td style={{ padding: "14px 16px", fontWeight: 600 }}>{job.company}</td>
                <td style={{ padding: "14px 16px", color: "#374151" }}>{job.role}</td>
                <td style={{ padding: "14px 16px", color: "#6b7280" }}>{job.source}</td>
                <td style={{ padding: "14px 16px", color: "#6b7280", fontSize: 12 }}>{daysSince(job.applied_on)}</td>
                <td style={{ padding: "14px 16px" }}>
                  <StatusPill value={job.current_status} onChange={status => updateStatus(job.id, status)} />
                </td>
                <td style={{ padding: "14px 16px", color: "#6b7280" }}>{job.effort_minutes}m</td>
                <td style={{ padding: "14px 16px" }}><MatchBar score={job.match_score} /></td>
                <td style={{ padding: "14px 16px" }}>
                  <button onClick={() => deleteJob(job.id)} style={{
                    background: "none", border: "none", cursor: "pointer", color: "#d1d5db", padding: 4
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = "#ef4444"}
                  onMouseLeave={e => e.currentTarget.style.color = "#d1d5db"}
                  ><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
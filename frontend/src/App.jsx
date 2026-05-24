import { useState, useEffect } from "react"
import axios from "axios"

export default function App() {
  const [jobs, setJobs] = useState([])
  const [stats, setStats] = useState(null)
  const [form, setForm] = useState({
    company: "", role: "", source: "",
    applied_on: "", current_status: "applied", effort_minutes: 0, jd_text: ""
  })

  const fetchJobs = () => axios.get("/api/jobs").then(r => setJobs(r.data))
  const fetchStats = () => axios.get("/api/stats").then(r => setStats(r.data))

  useEffect(() => { fetchJobs(); fetchStats() }, [])

  const submit = async (e) => {
    e.preventDefault()
    await axios.post("/api/jobs", form)
    fetchJobs(); fetchStats()
    setForm({ company: "", role: "", source: "", applied_on: "", current_status: "applied", effort_minutes: 0, jd_text: "" })
  }

  const updateStatus = async (id, status) => {
    await axios.patch(`/api/jobs/${id}`, { current_status: status })
    fetchJobs(); fetchStats()
  }

  const deleteJob = async (id) => {
    await axios.delete(`/api/jobs/${id}`)
    fetchJobs(); fetchStats()
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24, fontFamily: "sans-serif" }}>
      <h1>Job Tracker</h1>

      {stats && (
        <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
          {[
            ["Total", stats.total],
            ["Applied", stats.by_status?.applied || 0],
            ["Interview", stats.by_status?.interview || 0],
            ["Offer", stats.by_status?.offer || 0],
            ["Rejected", stats.by_status?.rejected || 0],
            ["Avg Effort", stats.avg_effort_minutes + " min"],
          ].map(([label, val]) => (
            <div key={label} style={{ background: "#f4f4f4", borderRadius: 8, padding: "12px 20px", minWidth: 80 }}>
              <div style={{ fontSize: 22, fontWeight: 600 }}>{val}</div>
              <div style={{ fontSize: 12, color: "#888" }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={submit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 32 }}>
        {[["company","Company"],["role","Role"],["source","Source"],["applied_on","Applied On (YYYY-MM-DD)"]].map(([key, label]) => (
          <input key={key} placeholder={label} value={form[key]}
            onChange={e => setForm({...form, [key]: e.target.value})}
            style={{ padding: 8, borderRadius: 6, border: "1px solid #ddd" }} />
        ))}
        <select value={form.current_status} onChange={e => setForm({...form, current_status: e.target.value})}
          style={{ padding: 8, borderRadius: 6, border: "1px solid #ddd" }}>
          {["applied","interview","offer","rejected","ghosted"].map(s => <option key={s}>{s}</option>)}
        </select>
        <input type="number" placeholder="Effort (minutes)" value={form.effort_minutes}
          onChange={e => setForm({...form, effort_minutes: parseInt(e.target.value)})}
          style={{ padding: 8, borderRadius: 6, border: "1px solid #ddd" }} />
        <textarea placeholder="Paste job description here..." value={form.jd_text}
          onChange={e => setForm({...form, jd_text: e.target.value})}
          style={{ padding: 8, borderRadius: 6, border: "1px solid #ddd", gridColumn: "span 2", height: 80 }} />
        <button type="submit" style={{ gridColumn: "span 2", padding: 10, background: "#2563eb", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}>
          Add Application
        </button>
      </form>

      <table width="100%" cellPadding={10} style={{ borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ background: "#f4f4f4", textAlign: "left" }}>
            {["Company","Role","Source","Applied","Status","Effort","Match","Actions"].map(h => <th key={h}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {jobs.map(job => (
            <tr key={job.id} style={{ borderBottom: "1px solid #eee" }}>
              <td>{job.company}</td>
              <td>{job.role}</td>
              <td>{job.source}</td>
              <td>{job.applied_on}</td>
              <td>
                <select value={job.current_status} onChange={e => updateStatus(job.id, e.target.value)}
                  style={{ padding: 4, borderRadius: 4, border: "1px solid #ddd" }}>
                  {["applied","interview","offer","rejected","ghosted"].map(s => <option key={s}>{s}</option>)}
                </select>
              </td>
              <td>{job.effort_minutes}m</td>
              <td>{job.match_score}</td>
              <td>
                <button onClick={() => deleteJob(job.id)}
                  style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
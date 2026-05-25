import { useEffect, useState } from "react"
import axios from "axios"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { Briefcase, Clock, TrendingUp, Award } from "lucide-react"

const STATUS_COLORS = {
  applied: "#6366f1", interview: "#f59e0b",
  offer: "#10b981", rejected: "#ef4444", ghosted: "#9ca3af"
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [jobs, setJobs] = useState([])

  useEffect(() => {
    axios.get("/api/stats").then(r => setStats(r.data))
    axios.get("/api/jobs").then(r => setJobs(r.data))
  }, [])

  if (!stats) return <div>Loading...</div>

  const chartData = Object.entries(stats.by_status || {}).map(([name, value]) => ({ name, value }))
  const recent = jobs.slice(0, 5)

  const cards = [
    { label: "Total Applied", value: stats.total, icon: Briefcase, color: "#6366f1" },
    { label: "Interviews", value: stats.by_status?.interview || 0, icon: TrendingUp, color: "#f59e0b" },
    { label: "Offers", value: stats.by_status?.offer || 0, icon: Award, color: "#10b981" },
    { label: "Avg Effort", value: stats.avg_effort_minutes + " min", icon: Clock, color: "#8b5cf6" },
  ]

  return (
    <div style={{ maxWidth: 1100 }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Dashboard</h1>
      <p style={{ color: "#6b7280", marginBottom: 28, fontSize: 14 }}>Track your job search at a glance</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} style={{
            background: "#fff", borderRadius: 14, padding: "20px 24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 16
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: color + "18", display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <Icon size={20} color={color} />
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>Applications by Status</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={36}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip cursor={{ fill: "#f4f4f5" }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#6366f1"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Recent Applications</h2>
          {recent.length === 0 && <p style={{ color: "#9ca3af", fontSize: 14 }}>No applications yet</p>}
          {recent.map(job => (
            <div key={job.id} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "10px 0", borderBottom: "1px solid #f4f4f5"
            }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{job.company}</div>
                <div style={{ color: "#6b7280", fontSize: 12 }}>{job.role}</div>
              </div>
              <span style={{
                padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500,
                background: (STATUS_COLORS[job.current_status] || "#6366f1") + "18",
                color: STATUS_COLORS[job.current_status] || "#6366f1"
              }}>
                {job.current_status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
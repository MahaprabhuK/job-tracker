import { useState } from "react"
import { LayoutDashboard, Briefcase, BarChart2, Settings, ChevronRight } from "lucide-react"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", id: "dashboard" },
  { icon: Briefcase, label: "Applications", id: "jobs" },
  { icon: BarChart2, label: "Insights", id: "insights" },
]

export default function Layout({ page, setPage, children }) {
  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <aside style={{
        width: 220, background: "#fff", borderRight: "1px solid #e5e7eb",
        display: "flex", flexDirection: "column", padding: "24px 16px", gap: 4, flexShrink: 0
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px 24px" }}>
          <div style={{
            width: 36, height: 36, background: "#18181b", borderRadius: 10,
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <Briefcase size={18} color="#fff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 15 }}>JobTracker</span>
        </div>

        {navItems.map(({ icon: Icon, label, id }) => (
          <button key={id} onClick={() => setPage(id)} style={{
            display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
            borderRadius: 8, border: "none", cursor: "pointer", width: "100%", textAlign: "left",
            background: page === id ? "#f4f4f5" : "transparent",
            color: page === id ? "#18181b" : "#6b7280",
            fontWeight: page === id ? 600 : 400, fontSize: 14,
            transition: "all 0.15s"
          }}>
            <Icon size={17} />
            {label}
          </button>
        ))}
      </aside>

      <main style={{ flex: 1, overflow: "auto", padding: 32 }}>
        {children}
      </main>
    </div>
  )
}
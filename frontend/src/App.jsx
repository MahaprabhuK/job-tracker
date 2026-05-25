import { useState } from "react"
import Layout from "./Layout"
import Dashboard from "./Dashboard"
import Jobs from "./Jobs"
import "./index.css"

export default function App() {
  const [page, setPage] = useState("dashboard")

  return (
    <Layout page={page} setPage={setPage}>
      {page === "dashboard" && <Dashboard />}
      {page === "jobs" && <Jobs />}
      {page === "insights" && <div><h1 style={{fontSize:26,fontWeight:700}}>Insights</h1><p style={{color:"#6b7280",marginTop:8}}>Coming soon — pattern analysis on your applications.</p></div>}
    </Layout>
  )
}
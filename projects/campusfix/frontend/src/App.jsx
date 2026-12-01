import { useEffect, useState } from "react";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const categories = ["account", "timetable", "course_material", "technical", "other"];

export default function App() {
  const [issues, setIssues] = useState([]);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/issues`)
      .then((response) => {
        if (!response.ok) throw new Error("The issue service returned an error.");
        return response.json();
      })
      .then((data) => {
        if (active) setIssues(data.issues ?? []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load issues.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const visibleIssues = status === "all"
    ? issues
    : issues.filter((issue) => issue.status === status);

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/">campus<span>fix</span></a>
        <span className="topbar-note">Student support, without the chaos.</span>
      </header>

      <section className="intro">
        <p className="eyebrow">CAMPUS SUPPORT DESK</p>
        <h1>Every issue has<br />a next step.</h1>
        <p className="intro-copy">A clear place to report campus-platform problems and follow their progress.</p>
      </section>

      <section className="dashboard" aria-label="Issue dashboard">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LIVE QUEUE</p>
            <h2>Reported issues</h2>
          </div>
          <label className="filter">
            <span>Filter</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </label>
        </div>

        {loading && <p className="notice">Loading the issue queue…</p>}
        {error && <p className="notice error" role="alert">{error}</p>}
        {!loading && !error && visibleIssues.length === 0 && (
          <div className="empty">
            <span className="empty-mark">0</span>
            <h3>No issues in this view</h3>
            <p>Try another status filter or add the first report through the API.</p>
          </div>
        )}

        <div className="issue-list">
          {visibleIssues.map((issue) => (
            <article className="issue-card" key={issue.id}>
              <div className="issue-main">
                <span className={`status status-${issue.status}`}>{issue.status.replace("_", " ")}</span>
                <h3>{issue.title}</h3>
                <p>{issue.description}</p>
                <small>{issue.category.replace("_", " ")} · #{issue.id}</small>
              </div>
              <span className={`priority priority-${issue.priority}`}>{issue.priority}</span>
            </article>
          ))}
        </div>
      </section>

      <footer>CampusFix · Portfolio project · Uses synthetic demo data only</footer>
    </main>
  );
}

export { categories };

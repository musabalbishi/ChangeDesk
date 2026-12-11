"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  ChevronDown,
  FileText,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import MetricCards from "./metricCards";
import Footer from "./shared/footer";
type Row = {
  id: number;
  cr_number: string;
  title: string;
  requester: string;
  priority: string;
  status: string;
  target_date: string;
  target_release: string;
  estimate_hours: number | null;
  document_count: number;
  open_questions: number;
  updated_at: string;
};
const statuses = [
  "All CRs",
  "Received",
  "Under analysis",
  "Clarification needed",
  "Estimated",
  "Approved",
  "In development",
  "Testing",
  "Ready to deploy",
  "Deployed",
  "On hold",
  "Rejected",
];
const color = (s: string) =>
  s === "Deployed"
    ? "green"
    : s === "In development" || s === "Testing"
      ? "blue"
      : s === "Clarification needed" || s === "On hold"
        ? "amber"
        : s === "Rejected"
          ? "red"
          : s === "Approved" || s === "Ready to deploy"
            ? "purple"
            : "slate";
export default function Dashboard() {
  //
  const [rows, setRows] = useState<Row[]>([]),
    [query, setQuery] = useState(""),
    [status, setStatus] = useState("All CRs"),
    [loading, setLoading] = useState(true);

  //
  useEffect(() => {
    setLoading(true);
    fetch(
      `/api/cr?q=${encodeURIComponent(query)}${status !== "All CRs" ? `&status=${encodeURIComponent(status)}` : ""}`,
    )
      .then((r) => r.json())
      .then(setRows)
      .finally(() => setLoading(false));
  }, [query, status]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      active: rows.filter((r) => !["Deployed", "Rejected"].includes(r.status))
        .length,
      awaiting: rows.filter((r) =>
        ["Clarification needed", "Estimated"].includes(r.status),
      ).length,
      effort: rows.reduce((a, r) => a + (r.estimate_hours || 0), 0),
    }),
    [rows],
  );
  return (
    <main className="shell">
      <section className="main-area">
        <div className="content">
          {/* page heading - title + button */}
          <div className="page-heading">
            <div>
              <div className="eyebrow">CHANGE CONTROL</div>
              <h1>Dashboard</h1>
              <p className="subheading">
                A clear view from incoming request to deployment.
              </p>
            </div>
            <Link className="button primary" href="/newRequest">
              New request
            </Link>
          </div>
          {/*  */}
          {/*  */}
          <MetricCards counts={counts} />
          {/*  */}
          <div className="table-card">
            <div className="table-heading">
              <div>
                <h2>All requests</h2>
                <p>Keep an eye on status, ownership and upcoming delivery.</p>
              </div>
              <button className="button quiet">
                <SlidersHorizontal size={15} /> Filters{" "}
                <ChevronDown size={14} />
              </button>
            </div>
            <div className="toolbar">
              <div className="searchbox">
                <Search size={16} />
                <input
                  placeholder="Search CR number, title or requester..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="filter-tabs">
                {[
                  "All CRs",
                  "Under analysis",
                  "In development",
                  "Ready to deploy",
                ].map((s) => (
                  <button
                    key={s}
                    className={status === s ? "active" : ""}
                    onClick={() => setStatus(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="select-wrap">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s === "All CRs" ? "Every status" : s}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </div>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>
                      REQUEST <ArrowDownUp size={12} />
                    </th>
                    <th>PRIORITY</th>
                    <th>STATUS</th>
                    <th>ESTIMATE</th>
                    <th>TARGET</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="empty-state">
                        Loading your requests…
                      </td>
                    </tr>
                  ) : rows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="empty-state">
                        <div className="empty-mark">
                          <FileText size={21} />
                        </div>
                        <b>No change requests yet</b>
                        <span>
                          Create your first CR to start tracking documents,
                          estimates and deployment plans.
                        </span>
                        <Link href="/new" className="button primary">
                          <Plus size={15} /> Create a CR
                        </Link>
                      </td>
                    </tr>
                  ) : (
                    rows.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <Link className="request-cell" href={`/cr/${r.id}`}>
                            <span className="doc-icon">
                              <FileText size={16} />
                            </span>
                            <span>
                              <strong>{r.title}</strong>
                              <small>
                                {r.cr_number} <i>·</i>{" "}
                                {r.requester || "No requester"}
                              </small>
                            </span>
                          </Link>
                        </td>
                        <td>
                          <span
                            className={`priority ${r.priority.toLowerCase()}`}
                          >
                            <i />
                            {r.priority}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${color(r.status)}`}>
                            <i />
                            {r.status}
                          </span>
                        </td>
                        <td>
                          <span className="effort">
                            {r.estimate_hours != null
                              ? `${r.estimate_hours} h`
                              : "—"}
                          </span>
                          <small className="subcell">
                            {r.document_count} docs
                            {r.open_questions
                              ? ` · ${r.open_questions} open Q`
                              : ""}
                          </small>
                        </td>
                        <td>
                          <span className="target-date">
                            {r.target_date
                              ? new Date(
                                  `${r.target_date}T00:00:00`,
                                ).toLocaleDateString("en-GB", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "—"}
                          </span>
                          <small className="subcell">
                            {r.target_release || "No release set"}
                          </small>
                        </td>
                        <td>
                          <Link
                            href={`/cr/${r.id}`}
                            className="row-arrow"
                            aria-label={`Open ${r.cr_number}`}
                          >
                            <ArrowRight size={16} />
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>
                Showing <b>{rows.length}</b>{" "}
                {rows.length === 1 ? "request" : "requests"}
              </span>
              <span>
                Updated automatically <span className="footer-dot">·</span>{" "}
                Local data
              </span>
            </div>
          </div>
          {/*  */}
        </div>
      </section>
    </main>
  );
}

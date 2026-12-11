"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardList,
  Download,
  FilePlus2,
  FileText,
  Layers3,
  MessageSquareText,
  Plus,
  Save,
  Send,
  Server,
  ShieldCheck,
  Trash2,
} from "lucide-react";
type Data = {
  cr: any;
  documents: any[];
  clarifications: any[];
  breakdown: any[];
  estimate: any;
  estimateItems: any[];
  impacts: any[];
  deployments: any[];
  deploymentSteps: any[];
  history: any[];
};
const statusList = [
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
const cls = (s: string) =>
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
export default function CrDetail({ id }: { id: string }) {
  const [data, setData] = useState<Data | null>(null),
    [error, setError] = useState(""),
    [toast, setToast] = useState("");
  const load = useCallback(
    () =>
      fetch(`/api/cr/${id}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then(setData)
        .catch(() => setError("This change request could not be found.")),
    [id],
  );
  useEffect(() => {
    load();
  }, [load]);
  async function post(kind: string, body: Record<string, any>) {
    const r = await fetch(`/api/cr/${id}/data`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, ...body }),
    });
    const d = await r.json();
    if (!r.ok) {
      setToast(d.error || "Could not save.");
      return false;
    }
    setToast("Saved");
    setTimeout(() => setToast(""), 2200);
    await load();
    return true;
  }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form).entries());
    const r = await fetch(`/api/cr/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (r.ok) {
      setToast("Changes saved");
      setTimeout(() => setToast(""), 2200);
      load();
    }
  }
  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const r = await fetch(`/api/cr/${id}/documents`, {
      method: "POST",
      body: new FormData(form),
    });
    const d = await r.json();
    if (r.ok) {
      form.reset();
      await load();
    } else setToast(d.error || "Upload failed");
  }
  if (error)
    return (
      <main className="not-found">
        <Link href="/" className="back-link">
          <ArrowLeft size={15} /> Back to requests
        </Link>
        <h1>Request not found</h1>
        <p>{error}</p>
      </main>
    );
  if (!data) return <div className="loading-page">Opening change request…</div>;
  const cr = data.cr;
  return (
    <main className="shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <span className="brand-mark">C</span>
          <span>
            change<span className="brand-light">desk</span>
            <small>PERSONAL WORKSPACE</small>
          </span>
        </Link>
        <div className="nav-caption">WORKSPACE</div>
        <Link className="nav-item" href="/">
          <FileText size={16} /> Change requests
        </Link>
        <div className="nav-caption section-nav">THIS REQUEST</div>
        <a className="nav-item" href="#overview">
          <ClipboardList size={16} /> Overview
        </a>
        <a className="nav-item" href="#analysis">
          <MessageSquareText size={16} /> Analysis
        </a>
        <a className="nav-item" href="#technical">
          <Layers3 size={16} /> Technical impact
        </a>
        <a className="nav-item" href="#delivery">
          <ShieldCheck size={16} /> Delivery & deployment
        </a>
        <div className="sidebar-card">
          <span className="badge slate">
            <i /> {cr.status}
          </span>
          <b>{cr.cr_number}</b>
          <p>
            Keep this record current as the CR moves through review and
            delivery.
          </p>
        </div>
        <div className="sidebar-foot">
          <span className="status-dot" /> Local workspace <span>·</span> No
          login
        </div>
      </aside>
      <section className="main-area">
        <header className="topbar">
          <div className="crumb">
            <Link href="/">Workspace</Link>
            <span>/</span>
            <Link href="/">Change requests</Link>
            <span>/</span>
            {cr.cr_number}
          </div>
          <div className="top-right">
            <span className="local-pill">
              <i /> Saved on this device
            </span>
            <span className="avatar">ME</span>
          </div>
        </header>
        <div className="content detail-content">
          <Link href="/" className="back-link">
            <ArrowLeft size={15} /> All requests
          </Link>
          <div className="detail-heading">
            <div>
              <div className="eyebrow">
                {cr.cr_number} <span>·</span> RECEIVED{" "}
                {new Date(cr.created_at).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </div>
              <h1>{cr.title}</h1>
              <p className="subheading">
                {cr.summary || "No request summary has been added yet."}
              </p>
            </div>
            <div className="heading-actions">
              <span className={`badge ${cls(cr.status)}`}>
                <i />
                {cr.status}
              </span>
              <span className={`priority ${cr.priority.toLowerCase()}`}>
                <i />
                {cr.priority}
              </span>
            </div>
          </div>
          <div className="workflow">
            <div className="workflow-top">
              <span>WORKFLOW STATUS</span>
              <span>Move the CR forward as it progresses</span>
            </div>
            <div className="workflow-track">
              {[
                "Received",
                "Under analysis",
                "Estimated",
                "Approved",
                "In development",
                "Testing",
                "Ready to deploy",
                "Deployed",
              ].map((s, i) => {
                const index = [
                  "Received",
                  "Under analysis",
                  "Clarification needed",
                  "Estimated",
                  "Approved",
                  "In development",
                  "Testing",
                  "Ready to deploy",
                  "Deployed",
                ].indexOf(cr.status);
                const done = index >= i;
                return (
                  <div
                    className={`workflow-step ${done ? "done" : ""} ${cr.status === s ? "current" : ""}`}
                    key={s}
                  >
                    <span>
                      {done && i < index ? <Check size={11} /> : i + 1}
                    </span>
                    <small>{s}</small>
                  </div>
                );
              })}
            </div>
            <div className="workflow-select">
              <label>Current status</label>
              <select
                value={cr.status}
                onChange={(e) =>
                  fetch(`/api/cr/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ...cr,
                      status: e.target.value,
                      status_note: "Moved from request page",
                    }),
                  }).then(load)
                }
              >
                {statusList.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <ChevronDown size={14} />
            </div>
          </div>
          <div className="detail-grid">
            <div className="left-column">
              <section className="detail-card" id="overview">
                <div className="card-title">
                  <div className="title-icon lilac">
                    <ClipboardList size={16} />
                  </div>
                  <div>
                    <h2>Request overview</h2>
                    <p>Source details and scope</p>
                  </div>
                  <span className="section-label">EDITABLE</span>
                </div>
                <form onSubmit={save}>
                  <div className="form-grid compact">
                    <label className="field wide">
                      <span>Title</span>
                      <input name="title" defaultValue={cr.title} required />
                    </label>
                    <label className="field">
                      <span>Requester</span>
                      <input name="requester" defaultValue={cr.requester} />
                    </label>
                    <label className="field">
                      <span>Business area</span>
                      <input
                        name="business_area"
                        defaultValue={cr.business_area}
                      />
                    </label>
                    <label className="field">
                      <span>Priority</span>
                      <select name="priority" defaultValue={cr.priority}>
                        {["Low", "Medium", "High", "Critical"].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>Target release</span>
                      <input
                        name="target_release"
                        defaultValue={cr.target_release}
                      />
                    </label>
                    <label className="field">
                      <span>Target date</span>
                      <input
                        name="target_date"
                        type="date"
                        defaultValue={cr.target_date}
                      />
                    </label>
                    <label className="field wide">
                      <span>Summary</span>
                      <textarea
                        name="summary"
                        rows={3}
                        defaultValue={cr.summary}
                      />
                    </label>
                    <label className="field wide">
                      <span>Scope in</span>
                      <textarea
                        name="scope_in"
                        rows={2}
                        defaultValue={cr.scope_in}
                        placeholder="What is included in this change?"
                      />
                    </label>
                    <label className="field wide">
                      <span>Scope out</span>
                      <textarea
                        name="scope_out"
                        rows={2}
                        defaultValue={cr.scope_out}
                        placeholder="What is explicitly out of scope?"
                      />
                    </label>
                    <label className="field wide">
                      <span>Assumptions</span>
                      <textarea
                        name="assumptions"
                        rows={2}
                        defaultValue={cr.assumptions}
                        placeholder="Constraints, assumptions or dependencies"
                      />
                    </label>
                  </div>
                  <div className="form-actions">
                    <span>
                      Last updated{" "}
                      {new Date(cr.updated_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </span>
                    <button className="button primary small">
                      <Save size={14} /> Save changes
                    </button>
                  </div>
                </form>
              </section>
              <section className="detail-card" id="analysis">
                <div className="card-title">
                  <div className="title-icon blue-bg">
                    <FileText size={16} />
                  </div>
                  <div>
                    <h2>Source documents</h2>
                    <p>
                      BRD, SRS and supporting files{" "}
                      <span className="count-chip">
                        {data.documents.length}
                      </span>
                    </p>
                  </div>
                </div>
                <form className="upload-row" onSubmit={upload}>
                  <div className="upload-file">
                    <FilePlus2 size={17} />
                    <input type="file" name="file" required />
                    <span>Max 25 MB</span>
                  </div>
                  <select name="document_type">
                    <option>BRD</option>
                    <option>SRS</option>
                    <option>Business rules</option>
                    <option>Meeting notes</option>
                    <option>Test evidence</option>
                    <option>Other</option>
                  </select>
                  <input name="version" placeholder="Version" />
                  <button className="button outline small">Upload</button>
                </form>
                {data.documents.length ? (
                  <div className="document-list">
                    {data.documents.map((d: any) => (
                      <div className="document-row" key={d.id}>
                        <span className="doc-icon">
                          <FileText size={16} />
                        </span>
                        <div className="doc-meta">
                          <b>{d.file_name}</b>
                          <small>
                            {d.document_type}
                            {d.version ? ` · ${d.version}` : ""} ·{" "}
                            {new Date(d.created_at).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </small>
                        </div>
                        <a
                          className="icon-button"
                          href={`/api/documents/${d.id}`}
                          title="Download"
                        >
                          <Download size={15} />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="inline-empty">
                    No documents attached. Add the BRD or SRS to keep the source
                    with this request.
                  </div>
                )}
                <div className="subsection">
                  <div className="subheading-row">
                    <div>
                      <h3>Clarifications & decisions</h3>
                      <p>Capture BA questions and answers as they happen.</p>
                    </div>
                    <span className="count-chip">
                      {
                        data.clarifications.filter((x) => x.status === "Open")
                          .length
                      }{" "}
                      open
                    </span>
                  </div>
                  <ClarificationList
                    items={data.clarifications}
                    onAnswer={(item_id, answer) =>
                      post("answer", { item_id, answer })
                    }
                  />
                  <AddClarification
                    onAdd={(body) => post("clarification", body)}
                  />
                </div>
              </section>
              <section className="detail-card">
                <div className="card-title">
                  <div className="title-icon amber-bg">
                    <ClipboardList size={16} />
                  </div>
                  <div>
                    <h2>Breakdown & estimate</h2>
                    <p>Work items, estimate assumptions and approval</p>
                  </div>
                </div>
                <div className="subsection first-sub">
                  <div className="subheading-row">
                    <div>
                      <h3>Work breakdown</h3>
                      <p>Split the change into reviewable tasks.</p>
                    </div>
                  </div>
                  {data.breakdown.length ? (
                    <div className="breakdown-list">
                      {data.breakdown.map((x: any) => (
                        <div className="breakdown-row" key={x.id}>
                          <span className="task-square">
                            <Check size={12} />
                          </span>
                          <div>
                            <b>{x.title}</b>
                            <small>
                              {x.item_type}
                              {x.description ? ` · ${x.description}` : ""}
                            </small>
                          </div>
                          <span className="tiny-status">{x.status}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="inline-empty">No breakdown items yet.</div>
                  )}
                  <AddBreakdown onAdd={(body) => post("breakdown", body)} />
                </div>
                <div className="subsection">
                  <div className="subheading-row">
                    <div>
                      <h3>Effort estimate</h3>
                      <p>Each saved estimate creates a new version.</p>
                    </div>
                    {data.estimate && (
                      <span className="version-chip">
                        v{data.estimate.version}
                      </span>
                    )}
                  </div>
                  {data.estimate ? (
                    <div className="estimate-summary">
                      <div className="estimate-total">
                        <strong>{data.estimate.total_effort}</strong>
                        <span>hours</span>
                      </div>
                      <div className="estimate-lines">
                        {data.estimateItems.map((x: any) => (
                          <div key={x.id}>
                            <span>
                              {x.task_name}{" "}
                              {x.role && <small>· {x.role}</small>}
                            </span>
                            <b>
                              {x.effort} {x.effort_unit}
                            </b>
                          </div>
                        ))}
                      </div>
                      <div className="estimate-state">
                        <span
                          className={`badge ${data.estimate.status === "Approved" ? "green" : "slate"}`}
                        >
                          <i />
                          {data.estimate.status}
                        </span>
                        {data.estimate.status !== "Approved" && (
                          <button
                            type="button"
                            className="button outline small"
                            onClick={() => {
                              const approved_by = window.prompt("Approved by?");
                              if (approved_by)
                                post("estimate_status", {
                                  estimate_id: data.estimate.id,
                                  status: "Approved",
                                  approved_by,
                                });
                            }}
                          >
                            Mark approved
                          </button>
                        )}
                      </div>
                      {data.estimate.approved_by && (
                        <small className="approval-note">
                          Approved by {data.estimate.approved_by} ·{" "}
                          {new Date(
                            data.estimate.approved_at,
                          ).toLocaleDateString("en-GB")}
                        </small>
                      )}
                    </div>
                  ) : (
                    <div className="inline-empty">
                      No estimate recorded yet.
                    </div>
                  )}
                  <AddEstimate onAdd={(body) => post("estimate", body)} />
                </div>
              </section>
            </div>
            <div className="right-column">
              <section className="detail-card" id="technical">
                <div className="card-title">
                  <div className="title-icon green-bg">
                    <Layers3 size={16} />
                  </div>
                  <div>
                    <h2>Technical impact</h2>
                    <p>Applications and modules touched</p>
                  </div>
                </div>
                {data.impacts.length ? (
                  <div className="impact-list">
                    {data.impacts.map((x: any) => (
                      <div className="impact-row" key={x.id}>
                        <span className="app-square">
                          <Server size={14} />
                        </span>
                        <div>
                          <b>
                            {x.application_name}
                            {x.module_name ? ` / ${x.module_name}` : ""}
                          </b>
                          <small>
                            {x.impact_type}
                            {x.impact_notes ? ` · ${x.impact_notes}` : ""}
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="inline-empty">
                    No affected applications or modules recorded.
                  </div>
                )}
                <AddImpact onAdd={(body) => post("impact", body)} />
              </section>
              <section className="detail-card" id="delivery">
                <div className="card-title">
                  <div className="title-icon purple-bg">
                    <ShieldCheck size={16} />
                  </div>
                  <div>
                    <h2>Deployment plan</h2>
                    <p>Release steps and rollback notes</p>
                  </div>
                </div>
                {data.deployments.length ? (
                  data.deployments.map((x: any) => (
                    <div className="deployment-card" key={x.id}>
                      <div className="deployment-head">
                        <b>{x.environment}</b>
                        <span
                          className={`badge ${x.status === "Deployed" ? "green" : "slate"}`}
                        >
                          <i />
                          {x.status}
                        </span>
                      </div>
                      <small>
                        {x.release_version || "No release version"}
                        {x.planned_at
                          ? ` · ${new Date(x.planned_at).toLocaleDateString("en-GB")}`
                          : ""}
                      </small>
                      {data.deploymentSteps
                        .filter((s: any) => s.deployment_id === x.id)
                        .map((s: any) => (
                          <div className="deploy-step" key={s.id}>
                            <span />
                            {s.title}
                          </div>
                        ))}
                      {x.rollback_plan && (
                        <div className="plan-note">
                          <b>Rollback</b>
                          <p>{x.rollback_plan}</p>
                        </div>
                      )}
                      {x.post_deployment_checks && (
                        <div className="plan-note">
                          <b>Post-deployment checks</b>
                          <p>{x.post_deployment_checks}</p>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="inline-empty">No deployment planned yet.</div>
                )}
                <AddDeployment onAdd={(body) => post("deployment", body)} />
              </section>
              <section className="detail-card">
                <div className="card-title">
                  <div className="title-icon slate-bg">
                    <MessageSquareText size={16} />
                  </div>
                  <div>
                    <h2>Status history</h2>
                    <p>Recent workflow changes</p>
                  </div>
                </div>
                {data.history.length ? (
                  <div className="history-list">
                    {data.history.map((x: any) => (
                      <div className="history-row" key={x.id}>
                        <span className="history-node" />
                        <div>
                          <b>{x.to_status}</b>
                          <small>
                            {x.note || "Status updated"} ·{" "}
                            {new Date(x.changed_at).toLocaleDateString(
                              "en-GB",
                              { day: "2-digit", month: "short" },
                            )}
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="inline-empty">
                    No status changes recorded.
                  </div>
                )}
              </section>
            </div>
          </div>
          <footer className="page-footer">
            Change Desk <span>·</span> Local workspace for your change workflow
          </footer>
        </div>
      </section>
      {toast && (
        <div className="toast">
          <Check size={15} />
          {toast}
        </div>
      )}
    </main>
  );
}
function AddClarification({ onAdd }: { onAdd: (x: any) => Promise<boolean> }) {
  return (
    <MiniForm
      label="Add question"
      button="Add question"
      onSubmit={onAdd}
      fields={[
        {
          name: "question",
          placeholder: "Question for the BA…",
          wide: true,
          required: true,
        },
        { name: "asked_to", placeholder: "Asked to" },
        { name: "decision_owner", placeholder: "Decision owner" },
      ]}
    />
  );
}
function ClarificationList({
  items,
  onAnswer,
}: {
  items: any[];
  onAnswer: (id: number, a: string) => Promise<boolean>;
}) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  return items.length ? (
    <div className="question-list">
      {items.map((x) => (
        <div className="question-card" key={x.id}>
          <div className="question-head">
            <b>{x.question}</b>
            <span
              className={`badge ${x.status === "Answered" ? "green" : "amber"}`}
            >
              <i />
              {x.status}
            </span>
          </div>
          {x.asked_to && (
            <small>
              Asked to {x.asked_to}
              {x.decision_owner ? ` · Decision: ${x.decision_owner}` : ""}
            </small>
          )}
          {x.status === "Answered" ? (
            <p className="answer-text">{x.answer}</p>
          ) : (
            <div className="answer-row">
              <input
                placeholder="Record the BA's answer…"
                value={answers[x.id] || ""}
                onChange={(e) =>
                  setAnswers({ ...answers, [x.id]: e.target.value })
                }
              />
              <button
                className="icon-button"
                type="button"
                onClick={async () => {
                  if (await onAnswer(x.id, answers[x.id] || ""))
                    setAnswers({ ...answers, [x.id]: "" });
                }}
              >
                <Send size={14} />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  ) : null;
}
function MiniForm({
  label,
  button,
  onSubmit,
  fields,
}: {
  label: string;
  button: string;
  onSubmit: (x: any) => Promise<boolean>;
  fields: {
    name: string;
    placeholder: string;
    wide?: boolean;
    required?: boolean;
  }[];
}) {
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false);
  return (
    <div className="mini-form-wrap">
      {!open ? (
        <button
          type="button"
          className="text-action"
          onClick={() => setOpen(true)}
        >
          <Plus size={14} />
          {label}
        </button>
      ) : (
        <form
          className="mini-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const form = e.currentTarget;
            if (
              await onSubmit(Object.fromEntries(new FormData(form).entries()))
            ) {
              form.reset();
              setOpen(false);
            }
            setBusy(false);
          }}
        >
          {fields.map((f) => (
            <input
              key={f.name}
              name={f.name}
              placeholder={f.placeholder}
              required={f.required}
              className={f.wide ? "wide" : ""}
            />
          ))}
          <div className="mini-actions">
            <button
              type="button"
              className="text-action muted"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button className="button outline small" disabled={busy}>
              {busy ? "Saving…" : button}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
function AddBreakdown({ onAdd }: { onAdd: (x: any) => Promise<boolean> }) {
  return (
    <MiniForm
      label="Add work item"
      button="Add item"
      onSubmit={onAdd}
      fields={[
        { name: "title", placeholder: "Task name", required: true },
        { name: "item_type", placeholder: "Type (e.g. Development)" },
        {
          name: "description",
          placeholder: "Details or dependency",
          wide: true,
        },
      ]}
    />
  );
}
function AddImpact({ onAdd }: { onAdd: (x: any) => Promise<boolean> }) {
  return (
    <MiniForm
      label="Add application / module"
      button="Add impact"
      onSubmit={onAdd}
      fields={[
        {
          name: "application_name",
          placeholder: "Application",
          required: true,
        },
        { name: "module_name", placeholder: "Module" },
        { name: "impact_type", placeholder: "Impact (Changed, New, Retired)" },
        { name: "impact_notes", placeholder: "Impact notes", wide: true },
      ]}
    />
  );
}
function AddEstimate({ onAdd }: { onAdd: (x: any) => Promise<boolean> }) {
  return (
    <MiniForm
      label="Add estimate version"
      button="Save estimate"
      onSubmit={onAdd}
      fields={[
        {
          name: "task_name",
          placeholder: "Estimate line item",
          required: true,
        },
        { name: "role", placeholder: "Role" },
        { name: "effort", placeholder: "Effort in hours", required: true },
        { name: "assumptions", placeholder: "Assumptions", wide: true },
      ]}
    />
  );
}
function AddDeployment({ onAdd }: { onAdd: (x: any) => Promise<boolean> }) {
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false);
  return !open ? (
    <button type="button" className="text-action" onClick={() => setOpen(true)}>
      <Plus size={14} />
      Add deployment plan
    </button>
  ) : (
    <form
      className="mini-form deployment-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const f = e.currentTarget,
          body = Object.fromEntries(new FormData(f).entries());
        if (
          await onAdd({
            ...body,
            steps: [
              {
                title: body.step_title,
                instructions: body.step_instructions,
                owner: body.owner,
              },
            ],
          })
        ) {
          f.reset();
          setOpen(false);
        }
        setBusy(false);
      }}
    >
      <label className="field">
        <span>Environment</span>
        <select name="environment">
          <option>Production</option>
          <option>UAT</option>
          <option>Staging</option>
        </select>
      </label>
      <label className="field">
        <span>Release version</span>
        <input name="release_version" placeholder="e.g. R2026.04" />
      </label>
      <label className="field">
        <span>Planned date</span>
        <input type="date" name="planned_at" />
      </label>
      <label className="field wide">
        <span>Deployment step</span>
        <input name="step_title" placeholder="e.g. Apply database migration" />
      </label>
      <label className="field wide">
        <span>Rollback plan</span>
        <textarea
          name="rollback_plan"
          rows={2}
          placeholder="How to revert if deployment fails"
        />
      </label>
      <label className="field wide">
        <span>Post-deployment checks</span>
        <textarea
          name="post_deployment_checks"
          rows={2}
          placeholder="What to verify after deployment"
        />
      </label>
      <div className="mini-actions">
        <button
          type="button"
          className="text-action muted"
          onClick={() => setOpen(false)}
        >
          Cancel
        </button>
        <button className="button outline small" disabled={busy}>
          {busy ? "Saving…" : "Save plan"}
        </button>
      </div>
    </form>
  );
}

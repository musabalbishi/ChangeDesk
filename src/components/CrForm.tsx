"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, FileText, Save } from "lucide-react";

export default function CrForm() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  // Submit
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const body = Object.fromEntries(f.entries());
    const res = await fetch("/api/cr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    //
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not create CR");
      setBusy(false);
      return;
    }
    window.location.href = `/cr/${data.id}`;
  }
  return (
    <main className="shell">
      {/*
       TODO:- Add Breadcrumb
      */}
      <section className="main-area">
        <div className="content narrow">
          {/*  */}
          <Link href="/" className="back-link">
            <ArrowLeft size={15} /> Back to requests
          </Link>
          {/*  */}

          {/*  */}
          <div className="page-heading">
            <div>
              <div className="eyebrow">REQUEST INTAKE</div>
              <h1>New change request</h1>
              <p className="subheading">
                Capture the request first; add the analysis and delivery details
                as you go.
              </p>
            </div>
          </div>
          {/*  */}
          <form className="form-card" onSubmit={submit}>
            <div className="form-section-title">
              <div>
                <span className="section-icon">
                  <FileText size={16} />
                </span>
              </div>
              <div>
                <h2>Request overview</h2>
                <p>Basic information from the BRD, SRS or requestor.</p>
              </div>
            </div>
            {error && <div className="error-box">{error}</div>}
            <div className="form-grid">
              {/* Request Type */}
              <label className="field wide">
                <span>
                  Request Type <b>*</b>
                </span>
                <select
                  name="Request Type"
                  defaultValue="Change Request"
                  required
                >
                  <option>Change/Feature Request</option>
                  <option>Enhancement</option>
                  <option>Bug Fix</option>
                  <option>New Service</option>
                  <option>Other</option>
                </select>
              </label>
              {/* title */}
              <label className="field wide">
                <span>
                  Title <b>*</b>
                </span>
                <input
                  name="title"
                  required
                  autoFocus
                  placeholder="e.g. Add bulk payment approval"
                />
              </label>
              {/*  */}

              <label className="field">
                <span>
                  Department <b>*</b>
                </span>
                <input
                  name="requester"
                  placeholder="Business  owner/ Stakeholder"
                  required
                />
              </label>
              {/*  */}
              <label className="field">
                <span>Priority</span>
                <select name="priority" defaultValue="Medium">
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </label>
              {/*  */}
              <label className="field wide">
                <span>Request summary</span>
                <textarea
                  name="summary"
                  rows={4}
                  placeholder="What is changing and why? Keep the original request context here."
                />
              </label>
            </div>
            <div className="form-bottom">
              <span>
                <b>*</b> Required field
              </span>
              <div>
                <Link className="button quiet" href="/">
                  Cancel
                </Link>
                <button className="button primary" disabled={busy}>
                  {busy ? (
                    "Creating…"
                  ) : (
                    <>
                      <Save size={15} /> Create request <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

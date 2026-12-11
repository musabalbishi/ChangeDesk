import { LayoutDashboard, Target } from "lucide-react";
import Link from "next/link";

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <Link href="/" className="brand">
        <span className="brand-mark">C</span>
        <span>
          change<span className="brand-light">desk</span>
          <small>PERSONAL WORKSPACE</small>
        </span>
      </Link>
      <div className="nav-caption">WORKSPACE</div>
      <Link className="nav-item selected" href="/">
        <LayoutDashboard size={16} /> Change requests
      </Link>
      <div className="sidebar-card">
        <div className="mini-icon">
          <Target size={16} />
        </div>
        <b>One place for every change.</b>
        <p>
          Track the decisions, effort and delivery details that usually end up
          scattered across documents.
        </p>
      </div>
      <div className="sidebar-foot">
        <span className="status-dot" /> Local workspace <span>·</span> No login
      </div>
    </aside>
  );
};

export default Sidebar;

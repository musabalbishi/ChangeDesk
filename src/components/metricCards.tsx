import { CircleHelp, Clock3, FileText, TrendingUp } from "lucide-react";

type MetricCounts = {
  all: number;
  active: number;
  awaiting: number;
  effort: number;
};

const MetricCards = ({ counts }: { counts: MetricCounts }) => {
  return (
    <div className="metric-grid">
      <div className="metric-card">
        <div className="metric-top">
          <span>Total requests</span>
          <span className="metric-icon lavender">
            <FileText size={16} />
          </span>
        </div>
        <strong>{counts.all}</strong>
        <small>In your workspace</small>
      </div>
      <div className="metric-card">
        <div className="metric-top">
          <span>Active work</span>
          <span className="metric-icon blue-bg">
            <TrendingUp size={16} />
          </span>
        </div>
        <strong>{counts.active}</strong>
        <small>Not yet completed</small>
      </div>
      <div className="metric-card">
        <div className="metric-top">
          <span>Need attention</span>
          <span className="metric-icon amber-bg">
            <CircleHelp size={16} />
          </span>
        </div>
        <strong>{counts.awaiting}</strong>
        <small>Clarification or estimate</small>
      </div>
      <div className="metric-card">
        <div className="metric-top">
          <span>Estimated effort</span>
          <span className="metric-icon green-bg">
            <Clock3 size={16} />
          </span>
        </div>
        <strong>
          {counts.effort}
          <em>h</em>
        </strong>
        <small>Latest estimate per request</small>
      </div>
    </div>
  );
};

export default MetricCards;

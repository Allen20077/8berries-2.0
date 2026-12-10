import { useEffect, useMemo, useState } from "react";
import "./Analytics.css";

const STORAGE_KEY = "8berries-activity-center";

function readActivities() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function isValidDate(value) {
  return Number.isFinite(new Date(value).getTime());
}

function formatDate(date) {
  return date.toLocaleDateString("en", {
    month: "short",
    day: "numeric"
  });
}

function getLastDays(count) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (count - 1 - index));
    return date;
  });
}

export default function Analytics() {
  const [activities, setActivities] = useState(readActivities);
  const [range, setRange] = useState("7");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lastUpdated, setLastUpdated] = useState(new Date());

  function refreshAnalytics() {
    setActivities(readActivities());
    setLastUpdated(new Date());
  }

  useEffect(() => {
    const handleStorage = () => refreshAnalytics();

    window.addEventListener("storage", handleStorage);

    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const validActivities = useMemo(
    () => activities.filter((item) => isValidDate(item.timestamp)),
    [activities]
  );

  const filteredActivities = useMemo(() => {
    const now = new Date();

    return validActivities.filter((item) => {
      const date = new Date(item.timestamp);

      if (range === "7") {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - 6);
        return date >= start && date <= now;
      }

      if (range === "30") {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - 29);
        return date >= start && date <= now;
      }

      return true;
    });
  }, [validActivities, range]);

  const displayedActivities = useMemo(() => {
    if (selectedCategory === "All") return filteredActivities;

    return filteredActivities.filter(
      (item) => item.category === selectedCategory
    );
  }, [filteredActivities, selectedCategory]);

  const total = filteredActivities.length;

  const completed = filteredActivities.filter(
    (item) => item.status === "Completed"
  ).length;

  const failed = filteredActivities.filter(
    (item) => item.status === "Failed"
  ).length;

  const pending = filteredActivities.filter(
    (item) => item.status === "Pending"
  ).length;

  const successRate =
    completed + failed > 0
      ? Math.round((completed / (completed + failed)) * 100)
      : 0;

  const categories = useMemo(() => {
    const counts = {};

    filteredActivities.forEach((item) => {
      const category = item.category || "Other";
      counts[category] = (counts[category] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: total ? Math.round((count / total) * 100) : 0
      }))
      .sort((a, b) => b.count - a.count);
  }, [filteredActivities, total]);

  const trend = useMemo(() => {
    const days = getLastDays(range === "30" ? 30 : 7);

    return days.map((day) => {
      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);

      const count = filteredActivities.filter((item) => {
        const date = new Date(item.timestamp);
        return date >= day && date < nextDay;
      }).length;

      return {
        label: formatDate(day),
        count
      };
    });
  }, [filteredActivities, range]);

  const maxTrend = Math.max(1, ...trend.map((item) => item.count));

  const recentActivities = [...displayedActivities]
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime()
    )
    .slice(0, 8);

  function exportReport() {
    const report = {
      application: "8Berries 2.0",
      reportGeneratedAt: new Date().toISOString(),
      period: range === "all" ? "All time" : `Last ${range} days`,
      dataSource: "Browser local activity storage",
      metrics: {
        totalActivities: total,
        completed,
        failed,
        pending,
        successRate
      },
      categories,
      dailyTrend: trend,
      activities: filteredActivities
    };

    const blob = new Blob(
      [JSON.stringify(report, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "8berries-analytics-report.json";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="an-page">
      <header className="an-header">
        <div>
          <span className="an-eyebrow">WORKSPACE INSIGHTS / 04</span>
          <h1>Analytics <span>Dashboard</span></h1>
          <p>
            Understand activity patterns and workspace performance.
          </p>
          <small className="an-updated">
            Last refreshed: {lastUpdated.toLocaleTimeString()}
          </small>
        </div>

        <div className="an-header-actions">
          <button
            className="an-button an-secondary"
            onClick={refreshAnalytics}
          >
            ↻ Refresh
          </button>

          <button
            className="an-button an-primary"
            onClick={exportReport}
          >
            ↓ Export report
          </button>
        </div>
      </header>

      <section className="an-toolbar">
        <div>
          <span className="an-kicker">REPORTING PERIOD</span>
          <p>Choose the period you want to analyse.</p>
        </div>

        <div className="an-range">
          {[
            { label: "7 Days", value: "7" },
            { label: "30 Days", value: "30" },
            { label: "All Time", value: "all" }
          ].map((item) => (
            <button
              key={item.value}
              className={range === item.value ? "active" : ""}
              onClick={() => setRange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="an-metrics">
        <article className="an-metric">
          <div className="an-metric-top">
            <span>TOTAL ACTIVITIES</span>
            <div className="an-metric-icon">◷</div>
          </div>
          <strong>{total}</strong>
          <small>Recorded in selected period</small>
        </article>

        <article className="an-metric">
          <div className="an-metric-top">
            <span>COMPLETED</span>
            <div className="an-metric-icon">✓</div>
          </div>
          <strong>{completed}</strong>
          <small>Completed activity entries</small>
        </article>

        <article className="an-metric">
          <div className="an-metric-top">
            <span>FAILED</span>
            <div className="an-metric-icon">!</div>
          </div>
          <strong>{failed}</strong>
          <small>Failed activity entries</small>
        </article>

        <article className="an-metric">
          <div className="an-metric-top">
            <span>SUCCESS RATE</span>
            <div className="an-metric-icon">%</div>
          </div>
          <strong>{successRate}%</strong>
          <small>Completed / completed plus failed</small>
        </article>
      </section>

      <section className="an-main-grid">
        <article className="an-card an-trend-card">
          <div className="an-card-heading">
            <div>
              <span className="an-kicker">ACTIVITY OVER TIME</span>
              <h2>Activity trend</h2>
              <p>Number of recorded activities per day.</p>
            </div>
            <span className="an-live-label">LOCAL DATA</span>
          </div>

          {total === 0 ? (
            <div className="an-empty-chart">
              <span>⌁</span>
              <h3>No activity data yet</h3>
              <p>
                Add entries in Activity Center to populate this chart.
              </p>
            </div>
          ) : (
            <div className={`an-chart ${range === "30" ? "an-chart-month" : ""}`}>
              <div className="an-y-labels">
                <span>{maxTrend}</span>
                <span>{Math.ceil(maxTrend / 2)}</span>
                <span>0</span>
              </div>

              <div className="an-bars">
                {trend.map((item, index) => (
                  <div className="an-bar-column" key={`${item.label}-${index}`}>
                    <div className="an-bar-track">
                      <div
                        className="an-bar"
                        style={{
                          height: `${item.count === 0 ? 0 : Math.max(5, (item.count / maxTrend) * 100)}%`
                        }}
                        title={`${item.label}: ${item.count} activities`}
                      />
                    </div>

                    {(range !== "30" || index % 3 === 0 || index === 29) && (
                      <span className="an-bar-label">
                        {item.label}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        <article className="an-card an-category-card">
          <div className="an-card-heading">
            <div>
              <span className="an-kicker">DISTRIBUTION</span>
              <h2>Activity categories</h2>
              <p>Breakdown by recorded category.</p>
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="an-empty-category">
              No categories recorded yet.
            </div>
          ) : (
            <div className="an-category-list">
              {categories.map((category) => (
                <div className="an-category-item" key={category.name}>
                  <div className="an-category-info">
                    <strong>{category.name}</strong>
                    <span>
                      {category.count} · {category.percentage}%
                    </span>
                  </div>

                  <div className="an-progress">
                    <div
                      style={{ width: `${category.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="an-category-total">
            <span>Total activities</span>
            <strong>{total}</strong>
          </div>
        </article>
      </section>

      <section className="an-card an-status-card">
        <div className="an-card-heading">
          <div>
            <span className="an-kicker">EXECUTION SUMMARY</span>
            <h2>Activity status</h2>
            <p>Recorded status distribution for the selected period.</p>
          </div>
        </div>

        <div className="an-status-grid">
          <div className="an-status-item">
            <span className="an-status-dot completed-dot" />
            <div>
              <strong>{completed}</strong>
              <small>Completed</small>
            </div>
          </div>

          <div className="an-status-item">
            <span className="an-status-dot failed-dot" />
            <div>
              <strong>{failed}</strong>
              <small>Failed</small>
            </div>
          </div>

          <div className="an-status-item">
            <span className="an-status-dot pending-dot" />
            <div>
              <strong>{pending}</strong>
              <small>Pending</small>
            </div>
          </div>

          <div className="an-status-item">
            <span className="an-status-dot other-dot" />
            <div>
              <strong>{total - completed - failed - pending}</strong>
              <small>Other statuses</small>
            </div>
          </div>
        </div>
      </section>

      <section className="an-card an-recent-card">
        <div className="an-card-heading an-recent-heading">
          <div>
            <span className="an-kicker">WORKSPACE LOG</span>
            <h2>Recent activity</h2>
            <p>Latest entries from your activity history.</p>
          </div>

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className="an-category-select"
          >
            <option value="All">All categories</option>
            {categories.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        {recentActivities.length === 0 ? (
          <div className="an-empty-table">
            <span>◷</span>
            <h3>No recent activity</h3>
            <p>
              Your recorded activities will appear here.
            </p>
          </div>
        ) : (
          <div className="an-table-wrap">
            <table className="an-table">
              <thead>
                <tr>
                  <th>ACTIVITY</th>
                  <th>CATEGORY</th>
                  <th>STATUS</th>
                  <th>DATE</th>
                </tr>
              </thead>

              <tbody>
                {recentActivities.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>
                    </td>
                    <td>
                      <span className="an-table-category">
                        {item.category || "Other"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`an-table-status ${
                          item.status === "Failed"
                            ? "failed"
                            : item.status === "Pending"
                              ? "pending"
                              : "completed"
                        }`}
                      >
                        {item.status || "Unknown"}
                      </span>
                    </td>
                    <td>
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="an-footer">
        <span>8BERRIES 2.0 / ANALYTICS</span>
        <span>DATA SOURCE: BROWSER ACTIVITY STORAGE</span>
      </footer>
    </main>
  );
}
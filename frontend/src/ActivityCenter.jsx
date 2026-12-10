import { useEffect, useMemo, useState } from "react";
import "./ActivityCenter.css";

const STORAGE_KEY = "8berries-activity-center";

const initialActivities = [
  {
    id: "welcome-1",
    title: "Activity Center initialized",
    description: "Your local workspace activity log is ready.",
    category: "System",
    status: "Completed",
    timestamp: new Date().toISOString()
  }
];

function loadActivities() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return Array.isArray(saved) ? saved : initialActivities;
  } catch {
    return initialActivities;
  }
}

function relativeTime(timestamp) {
  const difference = Date.now() - new Date(timestamp).getTime();

  if (!Number.isFinite(difference)) return "Unknown time";

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} days ago`;

  return new Date(timestamp).toLocaleDateString();
}

export default function ActivityCenter() {
  const [activities, setActivities] = useState(loadActivities);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showComposer, setShowComposer] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteDescription, setNoteDescription] = useState("");
  const [noteCategory, setNoteCategory] = useState("System");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
  }, [activities]);

  const categories = ["All", "System", "Chat", "Models", "Workflows", "Developer"];

  const filteredActivities = useMemo(() => {
    return activities
      .filter((activity) => {
        const matchesCategory =
          filter === "All" || activity.category === filter;

        const text =
          `${activity.title} ${activity.description} ${activity.category}`
            .toLowerCase();

        return matchesCategory && text.includes(search.toLowerCase());
      })
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() -
          new Date(a.timestamp).getTime()
      );
  }, [activities, filter, search]);

  const todayCount = activities.filter((activity) => {
    const date = new Date(activity.timestamp);
    const today = new Date();

    return date.toDateString() === today.toDateString();
  }).length;

  const completedCount = activities.filter(
    (activity) => activity.status === "Completed"
  ).length;

  const failedCount = activities.filter(
    (activity) => activity.status === "Failed"
  ).length;

  function addActivity(event) {
    event.preventDefault();

    if (!noteTitle.trim()) return;

    const activity = {
      id: `${Date.now()}`,
      title: noteTitle.trim(),
      description: noteDescription.trim() || "Manual activity entry.",
      category: noteCategory,
      status: "Completed",
      timestamp: new Date().toISOString()
    };

    setActivities((previous) => [activity, ...previous]);

    setNoteTitle("");
    setNoteDescription("");
    setNoteCategory("System");
    setShowComposer(false);
    setNotice("Activity added successfully.");
  }

  function clearActivities() {
    const confirmed = window.confirm(
      "Clear all activity entries from this browser?"
    );

    if (!confirmed) return;

    setActivities([]);
    setSelectedActivity(null);
    setNotice("Activity history cleared.");
  }

  function exportActivities() {
    const data = {
      application: "8Berries 2.0",
      exportedAt: new Date().toISOString(),
      totalActivities: activities.length,
      activities
    };

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "8berries-activity-log.json";
    link.click();

    URL.revokeObjectURL(url);
  }

  function categoryIcon(category) {
    const icons = {
      System: "⚙",
      Chat: "◉",
      Models: "◇",
      Workflows: "⌘",
      Developer: "⌨"
    };

    return icons[category] || "•";
  }

  return (
    <main className="ac-page">
      <header className="ac-header">
        <div>
          <span className="ac-eyebrow">WORKSPACE MONITOR / 06</span>
          <h1>Activity <span>Center</span></h1>
          <p>
            Review and manage your workspace activity.
          </p>
        </div>

        <div className="ac-header-actions">
          <button
            className="ac-button ac-secondary"
            onClick={exportActivities}
          >
            ↓ Export log
          </button>

          <button
            className="ac-button ac-primary"
            onClick={() => setShowComposer(!showComposer)}
          >
            + Add activity
          </button>
        </div>
      </header>

      <section className="ac-stats">
        <article>
          <small>TOTAL ACTIVITIES</small>
          <strong>{activities.length}</strong>
          <span>Recorded in this browser</span>
        </article>

        <article>
          <small>ACTIVITIES TODAY</small>
          <strong>{todayCount}</strong>
          <span>Today's entries</span>
        </article>

        <article>
          <small>COMPLETED</small>
          <strong>{completedCount}</strong>
          <span>Completed entries</span>
        </article>

        <article>
          <small>FAILED</small>
          <strong>{failedCount}</strong>
          <span>Failed entries</span>
        </article>
      </section>

      {notice && (
        <div className="ac-notice">
          {notice}
          <button onClick={() => setNotice("")}>×</button>
        </div>
      )}

      {showComposer && (
        <section className="ac-panel ac-composer">
          <div className="ac-section-heading">
            <div>
              <span className="ac-kicker">MANUAL ENTRY</span>
              <h2>Add activity</h2>
            </div>
            <button
              className="ac-close"
              onClick={() => setShowComposer(false)}
            >
              ×
            </button>
          </div>

          <form onSubmit={addActivity}>
            <label>
              Activity title
              <input
                value={noteTitle}
                onChange={(event) => setNoteTitle(event.target.value)}
                placeholder="Enter activity title..."
                required
              />
            </label>

            <label>
              Description
              <textarea
                rows="3"
                value={noteDescription}
                onChange={(event) =>
                  setNoteDescription(event.target.value)
                }
                placeholder="Add details..."
              />
            </label>

            <label>
              Category
              <select
                value={noteCategory}
                onChange={(event) => setNoteCategory(event.target.value)}
              >
                {categories.filter((item) => item !== "All").map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <button className="ac-button ac-primary" type="submit">
              Save activity
            </button>
          </form>
        </section>
      )}

      <section className="ac-toolbar">
        <div>
          <span className="ac-kicker">WORKSPACE TIMELINE</span>
          <h2>Recent activity</h2>
        </div>

        <div className="ac-toolbar-actions">
          <input
            className="ac-search"
            placeholder="Search activities..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <button
            className="ac-button ac-danger"
            onClick={clearActivities}
            disabled={!activities.length}
          >
            Clear history
          </button>
        </div>
      </section>

      <nav className="ac-filters">
        {categories.map((category) => (
          <button
            key={category}
            className={filter === category ? "active" : ""}
            onClick={() => setFilter(category)}
          >
            {category}
            {category === "All" && (
              <span>{activities.length}</span>
            )}
          </button>
        ))}
      </nav>

      <section className="ac-content">
        <div className="ac-timeline">
          {!filteredActivities.length ? (
            <div className="ac-empty">
              <span>◷</span>
              <h3>No activities found</h3>
              <p>
                Try another category or search term, or add a manual entry.
              </p>
            </div>
          ) : (
            filteredActivities.map((activity) => (
              <article
                key={activity.id}
                className={`ac-item ${
                  selectedActivity?.id === activity.id ? "selected" : ""
                }`}
                onClick={() => setSelectedActivity(activity)}
              >
                <div className="ac-timeline-icon">
                  {categoryIcon(activity.category)}
                </div>

                <div className="ac-item-content">
                  <div className="ac-item-top">
                    <div>
                      <span className="ac-category">
                        {activity.category}
                      </span>
                      <h3>{activity.title}</h3>
                    </div>

                    <span
                      className={`ac-status ${
                        activity.status === "Failed"
                          ? "failed"
                          : "completed"
                      }`}
                    >
                      {activity.status}
                    </span>
                  </div>

                  <p>{activity.description}</p>

                  <div className="ac-item-footer">
                    <span>{relativeTime(activity.timestamp)}</span>
                    <span>
                      {new Date(activity.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        <aside className="ac-detail-panel">
          <span className="ac-kicker">ACTIVITY DETAILS</span>

          {selectedActivity ? (
            <>
              <div className="ac-detail-icon">
                {categoryIcon(selectedActivity.category)}
              </div>

              <h3>{selectedActivity.title}</h3>

              <p>{selectedActivity.description}</p>

              <div className="ac-detail-row">
                <span>Category</span>
                <strong>{selectedActivity.category}</strong>
              </div>

              <div className="ac-detail-row">
                <span>Status</span>
                <strong>{selectedActivity.status}</strong>
              </div>

              <div className="ac-detail-row">
                <span>Date</span>
                <strong>
                  {new Date(selectedActivity.timestamp).toLocaleDateString()}
                </strong>
              </div>

              <div className="ac-detail-row">
                <span>Time</span>
                <strong>
                  {new Date(selectedActivity.timestamp).toLocaleTimeString()}
                </strong>
              </div>

              <button
                className="ac-button ac-secondary ac-full"
                onClick={() => setSelectedActivity(null)}
              >
                Close details
              </button>
            </>
          ) : (
            <div className="ac-detail-empty">
              <span>◇</span>
              <p>Select an activity to view its details.</p>
            </div>
          )}
        </aside>
      </section>

      <footer className="ac-footer">
        <span>8BERRIES 2.0 / ACTIVITY CENTER</span>
        <span>LOCAL ACTIVITY STORAGE</span>
      </footer>
    </main>
  );
}
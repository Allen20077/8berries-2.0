
import { useEffect, useMemo, useState } from "react";
import "./Integrations.css";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000" ||
  "https://8berries-2-0.vercel.app"
).replace(/\/$/, "");

const CATALOG = [
  {
    id: "github",
    name: "GitHub",
    category: "Version control",
    icon: "⌘",
    description: "Repositories, branches, commits, pull requests and issues.",
    detail: "Connect source repositories and let approved agents inspect project context.",
    scopes: ["Read repositories", "Read pull requests", "Create branches (optional)"]
  },
  {
    id: "gitlab",
    name: "GitLab",
    category: "Version control",
    icon: "◈",
    description: "Projects, merge requests, pipelines and issue tracking.",
    detail: "Bring GitLab projects and CI activity into your workspace.",
    scopes: ["Read projects", "Read merge requests", "Read pipeline status"]
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    category: "Databases",
    icon: "▤",
    description: "Connect PostgreSQL databases for approved data workflows.",
    detail: "Use a server-side connection string. Never expose database credentials in frontend code.",
    scopes: ["Read schema", "Run approved queries"]
  },
  {
    id: "mysql",
    name: "MySQL",
    category: "Databases",
    icon: "▦",
    description: "Connect MySQL databases and inspect schema metadata.",
    detail: "Database credentials must be stored by the backend in a secure secret store.",
    scopes: ["Read schema", "Run approved queries"]
  },
  {
    id: "mongodb",
    name: "MongoDB",
    category: "Databases",
    icon: "◉",
    description: "Connect MongoDB clusters and collections.",
    detail: "Configure cluster access through your backend integration service.",
    scopes: ["List databases", "Read collection metadata"]
  },
  {
    id: "supabase",
    name: "Supabase",
    category: "Databases",
    icon: "⚡",
    description: "Connect Supabase projects, database and storage.",
    detail: "Use a server-side service role secret. Do not place service-role keys in the browser.",
    scopes: ["Read schema", "Storage metadata"]
  },
  {
    id: "gemini",
    name: "Google Gemini",
    category: "AI providers",
    icon: "✦",
    description: "Use Gemini models for chat, analysis and agent workflows.",
    detail: "Configure the Gemini API key on the backend. The browser should only select available models.",
    scopes: ["Model inference", "Model discovery"]
  },
  {
    id: "openai",
    name: "OpenAI",
    category: "AI providers",
    icon: "◎",
    description: "Connect OpenAI models for supported agent workflows.",
    detail: "Store provider keys on the server and proxy requests through your backend.",
    scopes: ["Model inference", "Model discovery"]
  },
  {
    id: "anthropic",
    name: "Anthropic",
    category: "AI providers",
    icon: "◍",
    description: "Connect Claude models for supported agent workflows.",
    detail: "Keep API credentials server-side and apply per-agent access controls.",
    scopes: ["Model inference", "Model discovery"]
  },
  {
    id: "vercel",
    name: "Vercel",
    category: "Cloud & deployment",
    icon: "▲",
    description: "Inspect deployments, projects and deployment status.",
    detail: "Connect a scoped Vercel token through the backend.",
    scopes: ["Read projects", "Read deployments"]
  },
  {
    id: "aws",
    name: "AWS",
    category: "Cloud & deployment",
    icon: "☁",
    description: "Connect cloud resources and deployment services.",
    detail: "Use an IAM role with least-privilege permissions. Avoid long-lived root credentials.",
    scopes: ["Read selected resources"]
  },
  {
    id: "docker",
    name: "Docker",
    category: "Development tools",
    icon: "▣",
    description: "Connect container workflows and image metadata.",
    detail: "Docker host access requires a trusted backend runtime.",
    scopes: ["Read images", "Read container status"]
  },
  {
    id: "webhooks",
    name: "Webhooks",
    category: "Automation",
    icon: "⇄",
    description: "Send and receive events from external services.",
    detail: "Create signed webhook endpoints and verify every incoming request.",
    scopes: ["Receive events", "Send events"]
  },
  {
    id: "rest-api",
    name: "REST API",
    category: "Automation",
    icon: "{ }",
    description: "Register API endpoints for approved agent workflows.",
    detail: "Define authentication, allowed domains, request limits and response schemas.",
    scopes: ["Call approved endpoints"]
  }
];

const CATEGORIES = [
  "All integrations",
  "Version control",
  "Databases",
  "AI providers",
  "Cloud & deployment",
  "Development tools",
  "Automation"
];

function StatusPill({ status }) {
  const label =
    status === "connected"
      ? "Connected"
      : status === "error"
      ? "Needs attention"
      : "Not connected";

  return (
    <span className={`int-status int-status-${status || "idle"}`}>
      <i />
      {label}
    </span>
  );
}

export default function Integrations() {
  const [connections, setConnections] = useState({});
  const [activeCategory, setActiveCategory] = useState("All integrations");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [credential, setCredential] = useState("");
  const [configName, setConfigName] = useState("");
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [apiAvailable, setApiAvailable] = useState(true);

  async function loadConnections() {
    try {
      const response = await fetch(`${API}/api/integrations`);

      if (response.status === 404 || response.status === 405) {
        setApiAvailable(false);
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Could not load integrations (${response.status}).`
        );
      }

      const data = await response.json();
      const list = Array.isArray(data)
        ? data
        : data.integrations || [];

      const mapped = {};

      list.forEach((item) => {
        mapped[item.id] = item;
      });

      setConnections(mapped);
      setApiAvailable(true);
    } catch (error) {
      setApiAvailable(false);
      setNotice(
        error.message || "Integration service is unavailable."
      );
    }
  }
useEffect(() => {
  // Backend integration routes are not configured yet.
  // Avoid automatic API requests and 404 errors.
}, []);

  const visible = useMemo(() => {
    return CATALOG.filter((item) => {
      const matchesCategory =
        activeCategory === "All integrations" ||
        item.category === activeCategory;

      const term = query.trim().toLowerCase();

      const matchesQuery =
        !term ||
        `${item.name} ${item.category} ${item.description}`
          .toLowerCase()
          .includes(term);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  const connectedCount = Object.values(connections).filter(
    (item) =>
      item.status === "connected" || item.connected === true
  ).length;

  const configuredCount = Object.keys(connections).length;

  function openConfigure(item) {
    setSelected(item);
    setCredential("");
    setConfigName(connections[item.id]?.label || "");
    setNotice("");
  }

  async function connectSelected(event) {
    event.preventDefault();

    if (!selected || !credential.trim()) return;

    setBusyId(selected.id);
    setNotice("");

    try {
      const response = await fetch(
        `${API}/api/integrations/${selected.id}/connect`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            credential: credential.trim(),
            label: configName.trim() || selected.name
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.message ||
          `Connection failed (${response.status}).`
        );
      }

      setConnections((previous) => ({
        ...previous,
        [selected.id]: {
          ...data,
          status: "connected",
          label: configName.trim() || selected.name
        }
      }));

      setSelected(null);
      setNotice(`${selected.name} connected successfully.`);
    } catch (error) {
      setNotice(
        error.message || "Could not connect this service."
      );
    } finally {
      setBusyId("");
    }
  }

  async function runAction(id, action) {
    setBusyId(id);
    setNotice("");

    try {
      const response = await fetch(
        `${API}/api/integrations/${id}/${action}`,
        {
          method:
            action === "disconnect" ? "POST" : "GET"
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.message ||
          `${action} failed (${response.status}).`
        );
      }

      if (action === "disconnect") {
        setConnections((previous) => {
          const next = { ...previous };
          delete next[id];
          return next;
        });
      } else {
        const service = CATALOG.find(
          (item) => item.id === id
        );

        setNotice(
          data.message ||
          `${service?.name || "Integration"} test completed.`
        );
      }

      await loadConnections();
    } catch (error) {
      setNotice(
        error.message || "The integration action failed."
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <main className="page-content integrations-page-v2">

      {/* PAGE HEADER */}
      <header className="int-page-header">
        <div>
          <p className="int-eyebrow">
            DEVELOPER ECOSYSTEM
          </p>

          <h1>Integrations</h1>

          <p className="int-subtitle">
            Connect the tools, data sources and services
            that power your 8Berries workspace.
          </p>
        </div>

        <div className="int-header-actions">
          <span
            className={`int-api-indicator ${
              apiAvailable ? "available" : "unavailable"
            }`}
          >
            <i />
            {apiAvailable
              ? "Integration service reachable"
              : "Backend setup required"}
          </span>

          <button
            className="int-button int-button-secondary"
            onClick={loadConnections}
          >
            ↻ Refresh
          </button>
        </div>
      </header>

      {/* NOTIFICATIONS */}
      {notice && (
        <div className="int-notice" role="status">
          {notice}

          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}

      {/* BACKEND SETUP NOTICE */}
      {!apiAvailable && (
        <section className="int-setup-note">
          <strong>
            Connect the integrations API to enable live connections.
          </strong>

          <p>
            This page expects backend routes for listing,
            connecting, testing and disconnecting integrations.
            The interface will not mark a service connected
            until the backend confirms it.
          </p>
        </section>
      )}

      {/* HERO */}
      <section className="int-hero">
        <div className="int-hero-copy">
          <span className="int-kicker">
            WORKSPACE CONNECTIONS
          </span>

          <h2>
            Your development ecosystem, in one place.
          </h2>

          <p>
            Bring repositories, databases, AI providers and
            deployment services into a controlled workspace
            for your agents.
          </p>

          <div className="int-hero-meta">
            <span><i /> Scoped access</span>
            <span>⌁ Server-side credentials</span>
            <span>◈ Agent permissions</span>
          </div>
        </div>

        <div className="int-hero-mark">⌘</div>
      </section>

      {/* METRICS */}
      <section
        className="int-metrics"
        aria-label="Integration summary"
      >
        <article className="int-metric">
          <span>AVAILABLE SERVICES</span>
          <strong>{CATALOG.length}</strong>
          <small>
            Across {CATEGORIES.length - 1} categories
          </small>
        </article>

        <article className="int-metric">
          <span>CONNECTED</span>
          <strong>{connectedCount}</strong>
          <small>Confirmed by backend</small>
        </article>

        <article className="int-metric">
          <span>CONFIGURED</span>
          <strong>{configuredCount}</strong>
          <small>Known to this workspace</small>
        </article>

        <article className="int-metric">
          <span>ACCESS MODEL</span>
          <strong className="int-metric-word">
            Controlled
          </strong>
          <small>
            Server-side credentials recommended
          </small>
        </article>
      </section>

      {/* DIRECTORY HEADER */}
      <div className="int-toolbar">
        <div>
          <h2>Service directory</h2>
          <p>
            Choose a service to configure its connection.
          </p>
        </div>

        <label className="int-search">
          <span>⌕</span>

          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search integrations..."
          />
        </label>
      </div>

      {/* CATEGORY FILTERS */}
      <nav
        className="int-categories"
        aria-label="Integration categories"
      >
        {CATEGORIES.map((category) => (
          <button
            key={category}
            className={
              activeCategory === category ? "active" : ""
            }
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </nav>

      {/* INTEGRATION CARDS */}
      <section className="int-grid">
        {visible.map((item) => {
          const connection = connections[item.id];

          const status =
            connection?.status === "connected" ||
            connection?.connected === true
              ? "connected"
              : connection?.status === "error"
              ? "error"
              : "idle";

          return (
            <article className="int-card" key={item.id}>
              <div className="int-card-top">
                <div
                  className={`int-service-icon int-icon-${item.id}`}
                >
                  {item.icon}
                </div>

                <StatusPill status={status} />
              </div>

              <div className="int-card-category">
                {item.category}
              </div>

              <h3>{item.name}</h3>

              <p>{item.description}</p>

              <div className="int-card-bottom">
                <span>
                  {connection?.last_synced
                    ? `Synced ${new Date(
                        connection.last_synced
                      ).toLocaleString()}`
                    : "Workspace connection"}
                </span>

                <button onClick={() => openConfigure(item)}>
                  {status === "connected"
                    ? "Manage"
                    : "Configure"}
                  <b>→</b>
                </button>
              </div>

              {status === "connected" && (
                <div className="int-connected-actions">
                  <button
                    disabled={busyId === item.id}
                    onClick={() =>
                      runAction(item.id, "test")
                    }
                  >
                    Test connection
                  </button>

                  <button
                    disabled={busyId === item.id}
                    onClick={() =>
                      runAction(item.id, "disconnect")
                    }
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {visible.length === 0 && (
        <div className="int-empty">
          <span>⌕</span>
          <h3>No integrations found</h3>
          <p>
            Try another search term or category.
          </p>
        </div>
      )}

      {/* SECURITY */}
      <section className="int-security">
        <div className="int-security-icon">◇</div>

        <div>
          <h3>Security by design</h3>

          <p>
            Keep API keys, database passwords and access
            tokens on the backend. Use least-privilege
            scopes and grant each agent only the integrations
            it needs.
          </p>
        </div>

        <span>RECOMMENDED</span>
      </section>

      {/* CONFIGURATION MODAL */}
      {selected && (
        <div
          className="int-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelected(null);
            }
          }}
        >
          <section
            className="int-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="int-modal-title"
          >
            <button
              className="int-modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close"
            >
              ×
            </button>

            <div className="int-service-icon int-modal-icon">
              {selected.icon}
            </div>

            <p className="int-eyebrow">
              INTEGRATION CONFIGURATION
            </p>

            <h2 id="int-modal-title">
              {selected.name}
            </h2>

            <p className="int-modal-description">
              {selected.detail}
            </p>

            <div className="int-scope-box">
              <strong>Suggested permissions</strong>

              {selected.scopes.map((scope) => (
                <span key={scope}>✓ {scope}</span>
              ))}
            </div>

            <form onSubmit={connectSelected}>
              <label>
                Display name

                <input
                  value={configName}
                  onChange={(event) =>
                    setConfigName(event.target.value)
                  }
                  placeholder={selected.name}
                />
              </label>

              <label>
                Access token / connection credential

                <input
                  type="password"
                  autoComplete="off"
                  value={credential}
                  onChange={(event) =>
                    setCredential(event.target.value)
                  }
                  placeholder="Enter credential for this service"
                  required
                />
              </label>

              <p className="int-secret-warning">
                Credentials are sent to the backend connection
                endpoint and are not saved in browser storage
                by this component. Ensure your backend stores
                secrets securely.
              </p>

              <div className="int-modal-actions">
                <button
                  type="button"
                  className="int-button int-button-secondary"
                  onClick={() => setSelected(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="int-button int-button-primary"
                  disabled={!!busyId}
                >
                  {busyId
                    ? "Connecting..."
                    : "Connect service"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

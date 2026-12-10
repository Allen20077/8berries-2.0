import { useEffect, useMemo, useState } from "react";
import "./DeveloperConsole.css";

const API = "";
const HISTORY_KEY = "8berries-developer-console-history";

const FALLBACK_ENDPOINTS = [
  { path: "/", method: "GET", summary: "API home" },
  { path: "/health", method: "GET", summary: "Backend health" },
  { path: "/api/models", method: "GET", summary: "Available AI models" },
  { path: "/api/agent", method: "POST", summary: "Execute AI agent" },
  { path: "/api/schedules", method: "GET", summary: "List schedules" },
  { path: "/api/schedules", method: "POST", summary: "Create schedule" },
  { path: "/api/scheduler/status", method: "GET", summary: "Scheduler status" },
  { path: "/api/library", method: "GET", summary: "List library resources" },
  { path: "/api/projects", method: "GET", summary: "List projects" }
];

function readHistory() {
  try {
    const data = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || "[]"
    );
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function formatJSON(value) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function getMethodColor(method) {
  return `dc-method-${method.toLowerCase()}`;
}

export default function DeveloperConsole() {
  const [endpoints, setEndpoints] = useState(FALLBACK_ENDPOINTS);
  const [specLoaded, setSpecLoaded] = useState(false);
  const [loadingSpec, setLoadingSpec] = useState(true);
  const [specError, setSpecError] = useState("");

  const [method, setMethod] = useState("GET");
  const [path, setPath] = useState("/health");
  const [query, setQuery] = useState("");
  const [body, setBody] = useState(
    JSON.stringify(
      {
        messages: [
          {
            role: "user",
            content: "Explain what 8Berries 2.0 can do."
          }
        ],
        model: "",
        allow_file_changes: false,
        allow_checks: false
      },
      null,
      2
    )
  );

  const [responseData, setResponseData] = useState(null);
  const [responseText, setResponseText] = useState("");
  const [responseStatus, setResponseStatus] = useState(null);
  const [responseTime, setResponseTime] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(readHistory);
  const [activeTab, setActiveTab] = useState("response");
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadOpenAPI();
  }, []);

  useEffect(() => {
    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(history.slice(0, 40))
    );
  }, [history]);

  const filteredEndpoints = useMemo(() => {
    const term = search.toLowerCase();

    return endpoints.filter((item) =>
      `${item.path} ${item.method} ${item.summary || ""}`
        .toLowerCase()
        .includes(term)
    );
  }, [endpoints, search]);

  async function loadOpenAPI() {
    setLoadingSpec(true);
    setSpecError("");

    try {
      const response = await fetch(`${API}/openapi.json`);

      if (!response.ok) {
        throw new Error(`OpenAPI returned HTTP ${response.status}`);
      }

      const spec = await response.json();
      const discovered = [];

      Object.entries(spec.paths || {}).forEach(([route, methods]) => {
        Object.entries(methods).forEach(([verb, details]) => {
          const upperMethod = verb.toUpperCase();

          if (
            ["GET", "POST", "PUT", "PATCH", "DELETE"].includes(upperMethod)
          ) {
            discovered.push({
              path: route,
              method: upperMethod,
              summary: details.summary || details.operationId || "API endpoint",
              description: details.description || "",
              parameters: details.parameters || [],
              requestBody: details.requestBody || null
            });
          }
        });
      });

      discovered.sort((a, b) =>
        a.path.localeCompare(b.path) || a.method.localeCompare(b.method)
      );

      setEndpoints(discovered);
      setSpecLoaded(true);
    } catch (err) {
      setSpecError(err.message);
      setSpecLoaded(false);
    } finally {
      setLoadingSpec(false);
    }
  }

  function chooseEndpoint(endpoint) {
    setMethod(endpoint.method);
    setPath(endpoint.path);
    setQuery("");

    if (endpoint.method === "POST" || endpoint.method === "PUT" || endpoint.method === "PATCH") {
      setBody(
        JSON.stringify(
          {
            messages: [
              {
                role: "user",
                content: "Hello from Developer Console"
              }
            ],
            model: "",
            allow_file_changes: false,
            allow_checks: false
          },
          null,
          2
        )
      );
    }

    setResponseData(null);
    setResponseText("");
    setResponseStatus(null);
    setError("");
    setActiveTab("response");
  }

  function buildURL() {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(cleanPath, window.location.origin);

    if (query.trim()) {
      const params = new URLSearchParams(query);

      params.forEach((value, key) => {
        url.searchParams.set(key, value);
      });
    }

    return `${API}${url.pathname}${url.search}`;
  }

  async function sendRequest() {
    if (!path.trim()) {
      setError("Enter an endpoint path.");
      return;
    }

    if (!path.startsWith("/")) {
      setError("Endpoint path must begin with /.");
      return;
    }

    let parsedBody = undefined;

    if (["POST", "PUT", "PATCH"].includes(method)) {
      try {
        parsedBody = body.trim() ? JSON.parse(body) : {};
      } catch {
        setError("Request body is not valid JSON.");
        return;
      }
    }

    setSending(true);
    setError("");
    setResponseData(null);
    setResponseText("");
    setResponseStatus(null);

    const start = performance.now();

    try {
      const response = await fetch(buildURL(), {
        method,
        headers: {
          Accept: "application/json",
          ...(parsedBody !== undefined
            ? { "Content-Type": "application/json" }
            : {})
        },
        ...(parsedBody !== undefined
          ? { body: JSON.stringify(parsedBody) }
          : {})
      });

      const text = await response.text();
      let data = text;

      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        // Keep plain text responses as text.
      }

      const duration = Math.round(performance.now() - start);

      setResponseStatus(response.status);
      setResponseTime(duration);
      setResponseData(data);
      setResponseText(
        typeof data === "string" ? data : formatJSON(data)
      );

      setHistory((previous) => [
        {
          id: `${Date.now()}-${Math.random()}`,
          method,
          path,
          status: response.status,
          duration,
          createdAt: new Date().toISOString()
        },
        ...previous
      ].slice(0, 40));

      setActiveTab("response");
    } catch (err) {
      setError(err.message || "Request failed.");
      setResponseText(err.message || "Network request failed.");
      setResponseStatus("Network error");
      setResponseTime(Math.round(performance.now() - start));
    } finally {
      setSending(false);
    }
  }

  function clearHistory() {
    setHistory([]);
  }

  function openHistory(item) {
    setMethod(item.method);
    setPath(item.path);
    setActiveTab("request");
    setError("");
  }

  async function copyResponse() {
    try {
      await navigator.clipboard.writeText(responseText);
    } catch {
      setError("Could not copy response.");
    }
  }

  function clearResponse() {
    setResponseData(null);
    setResponseText("");
    setResponseStatus(null);
    setResponseTime(null);
    setError("");
  }

  const statusClass =
    typeof responseStatus === "number"
      ? responseStatus >= 200 && responseStatus < 300
        ? "dc-status-good"
        : "dc-status-bad"
      : "dc-status-neutral";

  return (
    <main className="dc-page">
      <header className="dc-header">
        <div>
          <span className="dc-eyebrow">DEVELOPMENT WORKSPACE / 05</span>
          <h1>Developer <span>Console</span></h1>
          <p>
            Inspect your API, send requests and review responses.
          </p>
        </div>

        <div className="dc-header-actions">
          <button
            className="dc-button dc-secondary"
            onClick={loadOpenAPI}
            disabled={loadingSpec}
          >
            ↻ Refresh API
          </button>

          <a
            className="dc-button dc-secondary"
            href="/docs"
            target="_blank"
            rel="noreferrer"
          >
            Open API Docs ↗
          </a>
        </div>
      </header>

      <section className="dc-stats">
        <article>
          <small>DISCOVERED ENDPOINTS</small>
          <strong>{endpoints.length}</strong>
          <span>From backend OpenAPI</span>
        </article>

        <article>
          <small>REQUESTS SENT</small>
          <strong>{history.length}</strong>
          <span>Saved in this browser</span>
        </article>

        <article>
          <small>LAST RESPONSE</small>
          <strong>{responseStatus ?? "—"}</strong>
          <span>HTTP status</span>
        </article>

        <article>
          <small>RESPONSE TIME</small>
          <strong>{responseTime !== null ? `${responseTime} ms` : "—"}</strong>
          <span>Latest request</span>
        </article>
      </section>

      <nav className="dc-tabs">
        <button
          className={activeTab === "request" ? "active" : ""}
          onClick={() => setActiveTab("request")}
        >
          ◈ Request Builder
        </button>

        <button
          className={activeTab === "response" ? "active" : ""}
          onClick={() => setActiveTab("response")}
        >
          ▤ Response
        </button>

        <button
          className={activeTab === "history" ? "active" : ""}
          onClick={() => setActiveTab("history")}
        >
          ◷ Request History <b>{history.length}</b>
        </button>
      </nav>

      {error && (
        <div className="dc-error">
          <span>{error}</span>
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      <div className="dc-layout">
        <aside className="dc-panel dc-endpoints">
          <div className="dc-panel-heading">
            <div>
              <span className="dc-kicker">API EXPLORER</span>
              <h2>Endpoints</h2>
            </div>

            <span className={specLoaded ? "dc-online" : "dc-offline"}>
              {loadingSpec ? "LOADING" : specLoaded ? "LIVE" : "FALLBACK"}
            </span>
          </div>

          <input
            className="dc-search"
            placeholder="Search endpoints..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {specError && (
            <p className="dc-spec-warning">
              Could not load OpenAPI: {specError}. Showing known endpoints.
            </p>
          )}

          {loadingSpec ? (
            <div className="dc-empty">Discovering API routes...</div>
          ) : (
            <div className="dc-endpoint-list">
              {filteredEndpoints.map((endpoint, index) => (
                <button
                  key={`${endpoint.method}-${endpoint.path}-${index}`}
                  className={`dc-endpoint ${
                    method === endpoint.method && path === endpoint.path
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => chooseEndpoint(endpoint)}
                >
                  <span className={`dc-method ${getMethodColor(endpoint.method)}`}>
                    {endpoint.method}
                  </span>

                  <span className="dc-endpoint-info">
                    <strong>{endpoint.path}</strong>
                    <small>{endpoint.summary}</small>
                  </span>
                </button>
              ))}

              {!filteredEndpoints.length && (
                <div className="dc-empty">No matching endpoints.</div>
              )}
            </div>
          )}

          <div className="dc-endpoint-footer">
            <span>{endpoints.length} routes</span>
            <button onClick={loadOpenAPI}>Refresh</button>
          </div>
        </aside>

        <section className="dc-main">
          {activeTab === "request" && (
            <div className="dc-panel">
              <div className="dc-panel-heading">
                <div>
                  <span className="dc-kicker">HTTP CLIENT</span>
                  <h2>Request builder</h2>
                  <p>Configure and send a request to your backend.</p>
                </div>
              </div>

              <div className="dc-request-line">
                <select
                  value={method}
                  onChange={(event) => setMethod(event.target.value)}
                  className="dc-method-select"
                >
                  {["GET", "POST", "PUT", "PATCH", "DELETE"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>

                <input
                  value={path}
                  onChange={(event) => setPath(event.target.value)}
                  placeholder="/api/endpoint"
                  className="dc-path-input"
                />

                <button
                  className="dc-button dc-primary"
                  onClick={sendRequest}
                  disabled={sending}
                >
                  {sending ? "Sending..." : "Send ↗"}
                </button>
              </div>

              <label className="dc-field">
                Query parameters
                <textarea
                  rows="2"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={"path=.\nlimit=10"}
                />
                <small>Enter URL parameters as key=value, one per line.</small>
              </label>

              {["POST", "PUT", "PATCH"].includes(method) && (
                <label className="dc-field">
                  Request body (JSON)
                  <textarea
                    className="dc-code-input"
                    rows="12"
                    value={body}
                    onChange={(event) => setBody(event.target.value)}
                    spellCheck="false"
                  />
                </label>
              )}

              <div className="dc-request-footer">
                <span>Base URL: {window.location.origin}</span>
                <button onClick={clearResponse}>Clear response</button>
              </div>
            </div>
          )}

          {activeTab === "response" && (
            <div className="dc-panel">
              <div className="dc-panel-heading">
                <div>
                  <span className="dc-kicker">SERVER OUTPUT</span>
                  <h2>Response viewer</h2>
                  <p>Inspect the result returned by your backend.</p>
                </div>

                <button
                  className="dc-button dc-secondary"
                  onClick={copyResponse}
                  disabled={!responseText}
                >
                  Copy response
                </button>
              </div>

              {responseStatus !== null && (
                <div className="dc-response-meta">
                  <span className={statusClass}>
                    {typeof responseStatus === "number"
                      ? `HTTP ${responseStatus}`
                      : responseStatus}
                  </span>

                  <span>{responseTime} ms</span>
                  <span>{method} {path}</span>
                </div>
              )}

              {responseText ? (
                <pre className="dc-response-code">{responseText}</pre>
              ) : (
                <div className="dc-empty dc-response-empty">
                  <span>⌘</span>
                  <h3>No response yet</h3>
                  <p>Build a request and press Send to view its response.</p>
                  <button
                    className="dc-button dc-primary"
                    onClick={() => setActiveTab("request")}
                  >
                    Open request builder
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "history" && (
            <div className="dc-panel">
              <div className="dc-panel-heading">
                <div>
                  <span className="dc-kicker">LOCAL REQUEST LOG</span>
                  <h2>Request history</h2>
                  <p>Review and reopen previous requests.</p>
                </div>

                <button
                  className="dc-button dc-secondary"
                  onClick={clearHistory}
                >
                  Clear history
                </button>
              </div>

              {history.length ? (
                <div className="dc-history-list">
                  {history.map((item) => (
                    <article className="dc-history-item" key={item.id}>
                      <span className={`dc-method ${getMethodColor(item.method)}`}>
                        {item.method}
                      </span>

                      <div className="dc-history-info">
                        <strong>{item.path}</strong>
                        <small>
                          {new Date(item.createdAt).toLocaleString()}
                        </small>
                      </div>

                      <span
                        className={
                          item.status >= 200 && item.status < 300
                            ? "dc-status-good"
                            : "dc-status-bad"
                        }
                      >
                        {item.status}
                      </span>

                      <span className="dc-history-time">
                        {item.duration} ms
                      </span>

                      <button
                        className="dc-history-open"
                        onClick={() => openHistory(item)}
                      >
                        Reopen
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="dc-empty">
                  No requests have been sent yet.
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      <footer className="dc-footer">
        <span>8BERRIES 2.0 / DEVELOPER CONSOLE</span>
        <span>
          {specLoaded ? "OPENAPI CONNECTED" : "OPENAPI NOT LOADED"}
        </span>
      </footer>
    </main>
  );
}
import { useEffect, useMemo, useState } from "react";
import "./ModelPlayground.css";

const HISTORY_KEY = "8berries-model-playground-history";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://8berries-2-0.vercel.app"
).replace(/\/$/, "");

function readHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default function ModelPlayground() {
  const [models, setModels] = useState([]);
  const [selectedModels, setSelectedModels] = useState([]);
  const [defaultModel, setDefaultModel] = useState("");
  const [prompt, setPrompt] = useState("");
  const [systemInstruction, setSystemInstruction] = useState(
    "Answer accurately and clearly. Explain your reasoning where useful."
  );
  const [temperature, setTemperature] = useState(0.4);
  const [loadingModels, setLoadingModels] = useState(false);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState([]);
  const [history, setHistory] = useState(readHistory);
  const [tab, setTab] = useState("experiment");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Not tested");

  const successfulResults = results.filter((item) => !item.error);

  const averageTime = useMemo(() => {
    if (!successfulResults.length) return 0;
    return Math.round(
      successfulResults.reduce((sum, item) => sum + item.duration, 0) /
      successfulResults.length
    );
  }, [successfulResults]);

  useEffect(() => {
    loadModels();
  }, []);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  async function loadModels() {
    setLoadingModels(true);
    setError("");

    try {
      const response = await fetch(`${API}/api/models`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load models.");
      }

      const available = Array.isArray(data.models)
        ? data.models
        : [];

      setModels(available);

      const defaultId =
        data.default_model || available[0]?.id || "";

      setDefaultModel(defaultId);

      setSelectedModels((previous) => {
        const valid = previous.filter((id) =>
          available.some((item) => item.id === id)
        );

        if (valid.length) return valid;

        return defaultId ? [defaultId] : [];
      });

      if (!available.length) {
        setError("The backend returned no available models.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingModels(false);
    }
  }

  function toggleModel(id) {
    setSelectedModels((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id);
      }

      return [...previous, id];
    });
  }

  function selectAllModels() {
    setSelectedModels(models.map((item) => item.id));
  }

  function clearModels() {
    setSelectedModels([]);
  }

  async function runExperiment() {
    if (!prompt.trim()) {
      setError("Enter a prompt before running the experiment.");
      return;
    }

    if (!selectedModels.length) {
      setError("Select at least one model.");
      return;
    }

    setRunning(true);
    setError("");
    setResults([]);
    setStatus("Running");

    const modelResults = await Promise.all(
      selectedModels.map(async (modelId) => {
        const start = performance.now();

        try {
          const messages = [];

          if (systemInstruction.trim()) {
            messages.push({
              role: "system",
              content: systemInstruction.trim()
            });
          }

          messages.push({
            role: "user",
            content: prompt.trim()
          });

          const response = await fetch(`${API}/api/agent`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              messages,
              model: modelId,
              allow_file_changes: false,
              allow_checks: false
            })
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.detail || "Model request failed.");
          }

          return {
            model: modelId,
            reply: data.reply || "The model returned an empty response.",
            duration: Math.round(performance.now() - start),
            error: null
          };
        } catch (err) {
          return {
            model: modelId,
            reply: "",
            duration: Math.round(performance.now() - start),
            error: err.message
          };
        }
      })
    );

    setResults(modelResults);

    const record = {
      id: `${Date.now()}`,
      prompt: prompt.trim(),
      systemInstruction,
      models: selectedModels,
      results: modelResults,
      createdAt: new Date().toISOString()
    };

    setHistory((previous) => [record, ...previous].slice(0, 50));

    const failed = modelResults.filter((item) => item.error).length;

    setStatus(
      failed === modelResults.length
        ? "Failed"
        : failed
          ? "Partially completed"
          : "Completed"
    );

    setRunning(false);
  }

  function openHistory(item) {
    setPrompt(item.prompt);
    setSystemInstruction(item.systemInstruction || "");
    setSelectedModels(item.models || []);
    setResults(item.results || []);
    setStatus("Previous experiment");
    setTab("experiment");
    setError("");
  }

  function deleteHistory(id) {
    setHistory((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function exportResults() {
    if (!results.length) {
      setError("Run an experiment before exporting results.");
      return;
    }

    const content = {
      application: "8Berries 2.0",
      exportedAt: new Date().toISOString(),
      prompt,
      systemInstruction,
      results
    };

    const blob = new Blob(
      [JSON.stringify(content, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "8berries-model-experiment.json";
    link.click();

    URL.revokeObjectURL(url);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied to clipboard");
    } catch {
      setError("Unable to copy. Check browser clipboard permissions.");
    }
  }

  return (
    <main className="mp-page">
      <header className="mp-header">
        <div>
          <span className="mp-eyebrow">AI MODEL WORKSPACE / 03</span>
          <h1>Model <span>Playground</span></h1>
          <p>
            Explore, test and compare available Gemini models.
          </p>
        </div>

        <div className="mp-header-actions">
          <button
            className="mp-button mp-secondary"
            onClick={loadModels}
            disabled={loadingModels}
          >
            {loadingModels ? "Refreshing..." : "↻ Refresh models"}
          </button>

          <button
            className="mp-button mp-primary"
            onClick={runExperiment}
            disabled={running || loadingModels}
          >
            {running ? "Running..." : "▶ Run experiment"}
          </button>
        </div>
      </header>

      <section className="mp-stats">
        <article>
          <small>AVAILABLE MODELS</small>
          <strong>{models.length}</strong>
          <span>From your Gemini backend</span>
        </article>

        <article>
          <small>SELECTED MODELS</small>
          <strong>{selectedModels.length}</strong>
          <span>Models in this experiment</span>
        </article>

        <article>
          <small>SUCCESSFUL RESPONSES</small>
          <strong>{successfulResults.length}</strong>
          <span>Current experiment</span>
        </article>

        <article>
          <small>AVERAGE RESPONSE TIME</small>
          <strong>{averageTime ? `${averageTime} ms` : "—"}</strong>
          <span>Across successful responses</span>
        </article>
      </section>

      <nav className="mp-tabs">
        <button
          className={tab === "experiment" ? "active" : ""}
          onClick={() => setTab("experiment")}
        >
          ◈ Model Experiments
        </button>

        <button
          className={tab === "models" ? "active" : ""}
          onClick={() => setTab("models")}
        >
          ▦ Available Models <b>{models.length}</b>
        </button>

        <button
          className={tab === "history" ? "active" : ""}
          onClick={() => setTab("history")}
        >
          ◷ Experiment History <b>{history.length}</b>
        </button>
      </nav>

      {error && (
        <div className="mp-error">
          <span>{error}</span>
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {tab === "experiment" && (
        <>
          <section className="mp-panel mp-prompt-panel">
            <div className="mp-panel-heading">
              <div>
                <span className="mp-kicker">EXPERIMENT CONFIGURATION</span>
                <h2>Test your prompt</h2>
                <p>
                  Use the same prompt to evaluate multiple models.
                </p>
              </div>

              <span className="mp-status">{status}</span>
            </div>

            <label className="mp-field">
              System instructions
              <textarea
                rows="3"
                value={systemInstruction}
                onChange={(event) =>
                  setSystemInstruction(event.target.value)
                }
                placeholder="Define how the model should behave..."
              />
            </label>

            <label className="mp-field">
              Test prompt
              <textarea
                rows="7"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Enter a question, coding task, research request or instruction..."
              />
            </label>

            <div className="mp-prompt-footer">
              <span>{prompt.length} characters</span>

              <button
                className="mp-button mp-primary"
                onClick={runExperiment}
                disabled={running || loadingModels}
              >
                {running ? "Testing models..." : "▶ Compare models"}
              </button>
            </div>
          </section>

          <section className="mp-panel mp-selection-panel">
            <div className="mp-panel-heading">
              <div>
                <span className="mp-kicker">MODEL CONFIGURATION</span>
                <h2>Select models</h2>
                <p>Choose one or more models to compare.</p>
              </div>

              <div className="mp-selection-actions">
                <button onClick={selectAllModels}>Select all</button>
                <button onClick={clearModels}>Clear</button>
              </div>
            </div>

            {loadingModels ? (
              <div className="mp-empty">Loading models from backend...</div>
            ) : models.length ? (
              <div className="mp-model-grid">
                {models.map((item) => (
                  <button
                    key={item.id}
                    className={`mp-model-card ${
                      selectedModels.includes(item.id) ? "selected" : ""
                    }`}
                    onClick={() => toggleModel(item.id)}
                  >
                    <span className="mp-model-icon">◈</span>

                    <span className="mp-model-info">
                      <strong>{item.id}</strong>
                      <small>
                        {item.id === defaultModel
                          ? "Backend default model"
                          : "Available Gemini model"}
                      </small>
                    </span>

                    <span className="mp-model-check">
                      {selectedModels.includes(item.id) ? "✓" : "+"}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mp-empty">
                No models available. Check your backend connection and
                Gemini API configuration.
              </div>
            )}
          </section>

          <section className="mp-results-section">
            <div className="mp-results-heading">
              <div>
                <span className="mp-kicker">OUTPUT COMPARISON</span>
                <h2>Model responses</h2>
              </div>

              <button
                className="mp-button mp-secondary"
                onClick={exportResults}
              >
                ↓ Export results
              </button>
            </div>

            {running && (
              <div className="mp-running">
                Sending your prompt to {selectedModels.length} model(s)...
              </div>
            )}

            {!results.length && !running && (
              <div className="mp-empty mp-empty-large">
                <span>◈</span>
                <h3>No experiment results yet</h3>
                <p>
                  Select your models, enter a prompt and run an experiment.
                </p>
              </div>
            )}

            <div className="mp-results-grid">
              {results.map((item) => (
                <article className="mp-result-card" key={item.model}>
                  <div className="mp-result-top">
                    <div>
                      <span className="mp-kicker">MODEL RESPONSE</span>
                      <h3>{item.model}</h3>
                    </div>

                    <span className={item.error ? "mp-failed" : "mp-success"}>
                      {item.error ? "FAILED" : "SUCCESS"}
                    </span>
                  </div>

                  <div className="mp-result-meta">
                    <span>◷ {item.duration} ms</span>
                  </div>

                  <div className="mp-result-content">
                    {item.error || item.reply}
                  </div>

                  {!item.error && (
                    <button
                      className="mp-copy-button"
                      onClick={() => copyText(item.reply)}
                    >
                      Copy response
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {tab === "models" && (
        <section className="mp-panel">
          <div className="mp-panel-heading">
            <div>
              <span className="mp-kicker">BACKEND MODEL REGISTRY</span>
              <h2>Available Gemini models</h2>
              <p>These model IDs are returned by your backend.</p>
            </div>

            <button
              className="mp-button mp-secondary"
              onClick={loadModels}
              disabled={loadingModels}
            >
              ↻ Refresh
            </button>
          </div>

          {models.length ? (
            <div className="mp-model-grid">
              {models.map((item) => (
                <button
                  className={`mp-model-card ${
                    selectedModels.includes(item.id) ? "selected" : ""
                  }`}
                  key={item.id}
                  onClick={() => toggleModel(item.id)}
                >
                  <span className="mp-model-icon">◈</span>
                  <span className="mp-model-info">
                    <strong>{item.id}</strong>
                    <small>
                      {item.id === defaultModel
                        ? "Default model"
                        : "Available model"}
                    </small>
                  </span>
                  <span className="mp-model-check">
                    {selectedModels.includes(item.id) ? "✓" : "+"}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mp-empty">
              {loadingModels ? "Loading models..." : "No models returned."}
            </div>
          )}
        </section>
      )}

      {tab === "history" && (
        <section className="mp-panel">
          <div className="mp-panel-heading">
            <div>
              <span className="mp-kicker">SAVED EXPERIMENTS</span>
              <h2>Experiment history</h2>
              <p>Previous comparisons saved in this browser.</p>
            </div>
          </div>

          {!history.length ? (
            <div className="mp-empty">
              No experiment history yet.
            </div>
          ) : (
            <div className="mp-history-list">
              {history.map((item) => (
                <article className="mp-history-item" key={item.id}>
                  <div>
                    <strong>
                      {item.prompt.slice(0, 100)}
                      {item.prompt.length > 100 ? "..." : ""}
                    </strong>
                    <p>
                      {item.models.length} models ·{" "}
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                    <small>{item.results.length} responses recorded</small>
                  </div>

                  <div className="mp-history-actions">
                    <button onClick={() => openHistory(item)}>
                      Open
                    </button>
                    <button onClick={() => deleteHistory(item.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <footer className="mp-footer">
        <span>8BERRIES 2.0 / MODEL PLAYGROUND</span>
        <span>GEMINI API CONNECTION</span>
      </footer>
    </main>
  );
}
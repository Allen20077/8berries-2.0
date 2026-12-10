import { useEffect, useMemo, useState } from "react";
import "./WorkflowLab.css";

const STORAGE_KEY = "8berries-workflow-library";

const AGENTS = [
  "8Berries",
  "Planner Agent",
  "Research Agent",
  "Coding Agent",
  "Code Reviewer",
  "Testing Agent",
  "Frontend Agent",
  "Backend Agent",
  "Database Agent",
  "Data Science Agent",
  "DevOps Agent",
  "Security Agent",
  "Automation Agent",
  "Product Manager Agent"
];

const makeStep = (number) => ({
  id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  title: `Workflow step ${number}`,
  agent: "8Berries",
  instruction: "",
  output: "Text",
  enabled: true
});

function readSaved() {
  try {
    const value = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

const initialWorkflow = {
  id: "new-workflow",
  name: "New workflow",
  description: "Design a sequence of AI agent tasks.",
  steps: [
    {
      id: "step-1",
      title: "Plan the task",
      agent: "Planner Agent",
      instruction: "Analyze the request and create an execution plan.",
      output: "Execution plan",
      enabled: true
    },
    {
      id: "step-2",
      title: "Complete the task",
      agent: "Coding Agent",
      instruction: "Complete the task using the approved plan.",
      output: "Work result",
      enabled: true
    },
    {
      id: "step-3",
      title: "Review the result",
      agent: "Code Reviewer",
      instruction: "Review the result and identify issues or improvements.",
      output: "Review report",
      enabled: true
    }
  ]
};

export default function WorkflowLab() {
  const [saved, setSaved] = useState(readSaved);
  const [workflow, setWorkflow] = useState(initialWorkflow);
  const [tab, setTab] = useState("builder");
  const [selectedId, setSelectedId] = useState("step-1");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const selected = workflow.steps.find(
    (step) => step.id === selectedId
  );

  const activeSteps = workflow.steps.filter(
    (step) => step.enabled
  );

  const visibleSaved = useMemo(
    () =>
      saved.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      ),
    [saved, search]
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved]);

  function updateWorkflow(field, value) {
    setWorkflow((current) => ({
      ...current,
      [field]: value
    }));
  }

  function updateSelected(field, value) {
    setWorkflow((current) => ({
      ...current,
      steps: current.steps.map((step) =>
        step.id === selectedId
          ? { ...step, [field]: value }
          : step
      )
    }));
  }

  function addStep() {
    const step = makeStep(workflow.steps.length + 1);

    setWorkflow((current) => ({
      ...current,
      steps: [...current.steps, step]
    }));

    setSelectedId(step.id);
    setTab("builder");
  }

  function removeStep(id) {
    if (workflow.steps.length === 1) {
      setNotice("A workflow must contain at least one step.");
      return;
    }

    const remaining = workflow.steps.filter(
      (step) => step.id !== id
    );

    setWorkflow((current) => ({
      ...current,
      steps: remaining
    }));

    if (selectedId === id) {
      setSelectedId(remaining[0].id);
    }
  }

  function moveStep(index, direction) {
    const target = index + direction;

    if (target < 0 || target >= workflow.steps.length) {
      return;
    }

    const reordered = [...workflow.steps];

    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index]
    ];

    setWorkflow((current) => ({
      ...current,
      steps: reordered
    }));
  }

  function saveWorkflow() {
    if (!workflow.name.trim()) {
      setNotice("Enter a workflow name before saving.");
      return;
    }

    const item = {
      ...workflow,
      id:
        workflow.id === "new-workflow"
          ? `workflow-${Date.now()}`
          : workflow.id,
      updatedAt: new Date().toISOString()
    };

    setWorkflow(item);

    setSaved((current) =>
      current.some((entry) => entry.id === item.id)
        ? current.map((entry) =>
            entry.id === item.id ? item : entry
          )
        : [item, ...current]
    );

    setNotice("Workflow saved in this browser.");
  }

  function createWorkflow() {
    const step = makeStep(1);

    setWorkflow({
      id: `workflow-${Date.now()}`,
      name: "Untitled workflow",
      description: "",
      steps: [step]
    });

    setSelectedId(step.id);
    setTab("builder");
    setNotice("New workflow created.");
  }

  function openWorkflow(item) {
    setWorkflow(item);
    setSelectedId(item.steps[0]?.id || "");
    setTab("builder");
    setNotice("Workflow opened.");
  }

  function exportWorkflow() {
    const blob = new Blob(
      [JSON.stringify(workflow, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download =
      `${workflow.name.replace(/[^a-z0-9-_]/gi, "-") || "workflow"}.json`;

    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importWorkflow(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const data = JSON.parse(await file.text());

      if (
        typeof data.name !== "string" ||
        !Array.isArray(data.steps) ||
        data.steps.length === 0
      ) {
        throw new Error(
          "The selected file is not a valid workflow JSON."
        );
      }

      const imported = {
        id: `workflow-${Date.now()}`,
        name: data.name,
        description: data.description || "",
        steps: data.steps.map((step, index) => ({
          id: step.id || `import-${Date.now()}-${index}`,
          title: step.title || `Workflow step ${index + 1}`,
          agent: step.agent || "8Berries",
          instruction: step.instruction || "",
          output: step.output || "Text",
          enabled: step.enabled !== false
        }))
      };

      setWorkflow(imported);
      setSelectedId(imported.steps[0].id);
      setTab("builder");
      setNotice("Workflow imported.");
    } catch (error) {
      setNotice(error.message || "Could not import this file.");
    }

    event.target.value = "";
  }

  return (
    <main className="wl-page">
      <header className="wl-header">
        <div>
          <div className="wl-eyebrow">
            AUTOMATION WORKSPACE / 02
          </div>

          <h1>
            Workflow <span>Lab</span>
          </h1>

          <p>
            Design, organize and manage multi-agent AI workflows.
          </p>
        </div>

        <div className="wl-header-actions">
          <button
            className="wl-btn wl-btn-ghost"
            onClick={createWorkflow}
          >
            ＋ New workflow
          </button>

          <button
            className="wl-btn wl-btn-primary"
            onClick={saveWorkflow}
          >
            Save workflow
          </button>
        </div>
      </header>

      <section className="wl-stats">
        <article>
          <small>SAVED WORKFLOWS</small>
          <strong>{saved.length}</strong>
          <span>Your workflow library</span>
        </article>

        <article>
          <small>TOTAL STEPS</small>
          <strong>{workflow.steps.length}</strong>
          <span>Current workflow</span>
        </article>

        <article>
          <small>ACTIVE STEPS</small>
          <strong>{activeSteps.length}</strong>
          <span>Enabled steps</span>
        </article>

        <article>
          <small>ASSIGNED AGENTS</small>
          <strong>
            {new Set(activeSteps.map((step) => step.agent)).size}
          </strong>
          <span>Unique agents</span>
        </article>
      </section>

      <nav className="wl-tabs">
        <button
          className={tab === "builder" ? "active" : ""}
          onClick={() => setTab("builder")}
        >
          ⌘ Workflow Builder
        </button>

        <button
          className={tab === "sequences" ? "active" : ""}
          onClick={() => setTab("sequences")}
        >
          ⇄ Agent Sequences
        </button>

        <button
          className={tab === "library" ? "active" : ""}
          onClick={() => setTab("library")}
        >
          ▤ Workflow Library <b>{saved.length}</b>
        </button>
      </nav>

      {notice && (
        <div className="wl-notice">
          {notice}
          <button onClick={() => setNotice("")}>×</button>
        </div>
      )}

      {tab === "builder" && (
        <>
          <section className="wl-info-grid">
            <label>
              WORKFLOW NAME
              <input
                value={workflow.name}
                onChange={(event) =>
                  updateWorkflow("name", event.target.value)
                }
                placeholder="Enter workflow name"
              />
            </label>

            <label>
              DESCRIPTION
              <input
                value={workflow.description}
                onChange={(event) =>
                  updateWorkflow("description", event.target.value)
                }
                placeholder="What should this workflow accomplish?"
              />
            </label>
          </section>

          <section className="wl-builder-grid">
            <div className="wl-panel">
              <div className="wl-panel-head">
                <div>
                  <small>DESIGN CANVAS</small>
                  <h2>Workflow sequence</h2>
                  <p>Select a step to configure its instructions.</p>
                </div>

                <button
                  className="wl-btn wl-btn-ghost"
                  onClick={addStep}
                >
                  ＋ Add step
                </button>
              </div>

              <div className="wl-step-list">
                {workflow.steps.map((step, index) => (
                  <div className="wl-step-row" key={step.id}>
                    <div className="wl-step-index">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <button
                      className={`wl-step-card ${
                        selectedId === step.id ? "selected" : ""
                      }`}
                      onClick={() => setSelectedId(step.id)}
                    >
                      <div className="wl-step-card-top">
                        <strong>
                          {step.title || "Untitled step"}
                        </strong>

                        <span className={step.enabled ? "enabled" : "disabled"}>
                          {step.enabled ? "ENABLED" : "DISABLED"}
                        </span>
                      </div>

                      <label>{step.agent}</label>

                      <p>
                        {step.instruction || "No instructions added yet."}
                      </p>
                    </button>

                    <div className="wl-step-tools">
                      <button
                        title="Move up"
                        disabled={index === 0}
                        onClick={() => moveStep(index, -1)}
                      >
                        ↑
                      </button>

                      <button
                        title="Move down"
                        disabled={index === workflow.steps.length - 1}
                        onClick={() => moveStep(index, 1)}
                      >
                        ↓
                      </button>

                      <button
                        title="Delete step"
                        onClick={() => removeStep(step.id)}
                      >
                        ×
                      </button>
                    </div>

                    {index < workflow.steps.length - 1 && (
                      <div className="wl-step-connector">↓</div>
                    )}
                  </div>
                ))}
              </div>

              <button className="wl-add-step" onClick={addStep}>
                ＋ Add another workflow step
              </button>
            </div>

            <aside className="wl-panel wl-editor">
              <div className="wl-panel-head">
                <div>
                  <small>STEP CONFIGURATION</small>
                  <h2>Edit step</h2>
                  <p>Configure the selected agent task.</p>
                </div>
              </div>

              {selected ? (
                <>
                  <label className="wl-field">
                    Step name
                    <input
                      value={selected.title}
                      onChange={(event) =>
                        updateSelected("title", event.target.value)
                      }
                      placeholder="Enter step name"
                    />
                  </label>

                  <label className="wl-field">
                    Assign AI agent
                    <select
                      value={selected.agent}
                      onChange={(event) =>
                        updateSelected("agent", event.target.value)
                      }
                    >
                      {AGENTS.map((agent) => (
                        <option key={agent}>{agent}</option>
                      ))}
                    </select>
                  </label>

                  <label className="wl-field">
                    Instructions
                    <textarea
                      rows="7"
                      value={selected.instruction}
                      onChange={(event) =>
                        updateSelected("instruction", event.target.value)
                      }
                      placeholder="Describe exactly what this agent should do..."
                    />
                  </label>

                  <label className="wl-field">
                    Expected output
                    <input
                      value={selected.output}
                      onChange={(event) =>
                        updateSelected("output", event.target.value)
                      }
                      placeholder="Example: Analysis report"
                    />
                  </label>

                  <label className="wl-toggle">
                    <span>
                      <strong>Enable this step</strong>
                      <small>
                        Disabled steps are excluded from the planned sequence.
                      </small>
                    </span>

                    <input
                      type="checkbox"
                      checked={selected.enabled}
                      onChange={(event) =>
                        updateSelected("enabled", event.target.checked)
                      }
                    />
                  </label>
                </>
              ) : (
                <p className="wl-empty">Select a step to edit.</p>
              )}

              <button
                className="wl-btn wl-btn-primary wl-save-step"
                onClick={saveWorkflow}
              >
                Save workflow
              </button>
            </aside>
          </section>
        </>
      )}

      {tab === "sequences" && (
        <section className="wl-panel">
          <div className="wl-panel-head">
            <div>
              <small>AGENT COLLABORATION</small>
              <h2>Agent execution sequence</h2>
              <p>Review the enabled agents and their order.</p>
            </div>
          </div>

          {activeSteps.length ? (
            <div className="wl-sequence-list">
              {activeSteps.map((step, index) => (
                <article className="wl-sequence" key={step.id}>
                  <b>{String(index + 1).padStart(2, "0")}</b>

                  <div>
                    <strong>{step.agent}</strong>
                    <p>{step.title}</p>
                    <small>
                      Expected output: {step.output || "Not specified"}
                    </small>
                  </div>

                  <span>READY</span>
                </article>
              ))}
            </div>
          ) : (
            <p className="wl-empty">
              No enabled steps in this workflow.
            </p>
          )}

          <p className="wl-warning">
            This view displays the planned sequence only.
            Agent execution and Gemini API integration are not connected yet.
          </p>
        </section>
      )}

      {tab === "library" && (
        <section className="wl-panel">
          <div className="wl-panel-head">
            <div>
              <small>YOUR AUTOMATIONS</small>
              <h2>Workflow library</h2>
              <p>Saved workflow designs stored in this browser.</p>
            </div>

            <input
              className="wl-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search workflows..."
            />
          </div>

          {visibleSaved.length ? (
            <div className="wl-library-grid">
              {visibleSaved.map((item) => (
                <article className="wl-library-card" key={item.id}>
                  <small>WORKFLOW DESIGN</small>
                  <h3>{item.name}</h3>

                  <p>
                    {item.description || "No description provided."}
                  </p>

                  <div className="wl-library-meta">
                    <span>{item.steps.length} steps</span>
                    <span>
                      {item.steps.filter((step) => step.enabled).length} enabled
                    </span>
                  </div>

                  <div className="wl-library-actions">
                    <button onClick={() => openWorkflow(item)}>
                      Open workflow
                    </button>

                    <button
                      onClick={() =>
                        setSaved((current) =>
                          current.filter((entry) => entry.id !== item.id)
                        )
                      }
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="wl-empty">
              <h3>No saved workflows found</h3>
              <p>Save a workflow to add it to this library.</p>
            </div>
          )}
        </section>
      )}

      <footer className="wl-footer">
        <span>8BERRIES 2.0 / WORKFLOW LAB</span>

        <div>
          <button onClick={exportWorkflow}>↓ Export JSON</button>

          <label className="wl-import">
            ↑ Import JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={importWorkflow}
            />
          </label>
        </div>
      </footer>
    </main>
  );
}
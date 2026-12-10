import { useMemo, useState } from "react";
import "./PromptStudio.css";

const STORAGE_KEY = "8berries-prompt-studio-v1";
const emptyPrompt = {
  id: "",
  title: "Untitled prompt",
  category: "General",
  role: "You are a precise and helpful AI assistant.",
  objective: "",
  context: "",
  constraints: "",
  output: "",
  examples: "",
  variables: [],
  favorite: false,
  updatedAt: new Date().toISOString(),
  versions: []
};

const templates = [
  {
    title: "Technical code reviewer",
    category: "Development",
    role: "You are a senior software engineer and code reviewer.",
    objective: "Review the supplied code and identify correctness, security, performance, and maintainability issues.",
    context: "Language/framework: {{technology}}\nCode or repository context: {{code_context}}",
    constraints: "Do not invent files or behaviour. Explain why each finding matters. Prioritize exploitable or correctness-critical issues. Do not rewrite unrelated code.",
    output: "1. Summary\n2. Findings ordered by severity\n3. Evidence and affected code\n4. Recommended fixes\n5. Tests to add"
  },
  {
    title: "Research analyst",
    category: "Research",
    role: "You are a careful research analyst.",
    objective: "Investigate {{topic}} and produce a decision-ready research brief.",
    context: "Audience: {{audience}}\nTime period: {{time_period}}",
    constraints: "Separate verified facts from interpretation. Cite sources when available. State uncertainty and missing evidence. Never fabricate statistics or references.",
    output: "Executive summary, key findings, evidence, risks, open questions, and conclusion."
  },
  {
    title: "Product requirements brief",
    category: "Product",
    role: "You are an experienced product manager.",
    objective: "Convert the product idea into a clear, testable requirements brief.",
    context: "Product: {{product}}\nTarget users: {{users}}\nProblem: {{problem}}",
    constraints: "Distinguish requirements from assumptions. Avoid vague acceptance criteria. Identify dependencies and non-goals.",
    output: "Problem statement, goals, user stories, functional requirements, non-functional requirements, acceptance criteria, risks, and milestones."
  }
];

function readSaved() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function compilePrompt(prompt) {
  return [
    `ROLE\n${prompt.role}`,
    `OBJECTIVE\n${prompt.objective}`,
    prompt.context && `CONTEXT\n${prompt.context}`,
    prompt.constraints && `CONSTRAINTS\n${prompt.constraints}`,
    prompt.output && `OUTPUT FORMAT\n${prompt.output}`,
    prompt.examples && `EXAMPLES\n${prompt.examples}`
  ].filter(Boolean).join("\n\n");
}

function findVariables(text) {
  return [...new Set([...text.matchAll(/\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g)].map((m) => m[1]))];
}

export default function PromptStudio({ model = "", onTest }) {
  const [saved, setSaved] = useState(readSaved);
  const [draft, setDraft] = useState({ ...emptyPrompt, id: makeId() });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [tab, setTab] = useState("builder");
  const [testValues, setTestValues] = useState({});
  const [testResult, setTestResult] = useState("");
  const [testing, setTesting] = useState(false);
  const [notice, setNotice] = useState("");

  const compiled = useMemo(() => compilePrompt(draft), [draft]);
  const variables = useMemo(() => findVariables(compiled), [compiled]);
  const categories = useMemo(() => ["All", ...new Set(saved.map((p) => p.category || "General"))], [saved]);
  const filtered = useMemo(() => saved.filter((p) =>
    (category === "All" || (p.category || "General") === category) &&
    `${p.title} ${p.category} ${compilePrompt(p)}`.toLowerCase().includes(query.toLowerCase())
  ), [saved, category, query]);

  function persist(next) {
    setSaved(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value, updatedAt: new Date().toISOString() }));
  }

  function savePrompt() {
    if (!draft.title.trim() || !draft.objective.trim()) {
      setNotice("Add a prompt title and objective before saving.");
      return;
    }
    const existing = saved.find((p) => p.id === draft.id);
    const versions = existing
      ? [...(existing.versions || []), { savedAt: existing.updatedAt, snapshot: { ...existing, versions: [] } }]
      : [];
    const item = { ...draft, title: draft.title.trim(), versions, updatedAt: new Date().toISOString() };
    persist(existing ? saved.map((p) => p.id === item.id ? item : p) : [item, ...saved]);
    setDraft(item);
    setNotice("Prompt saved in this browser.");
  }

  function loadPrompt(item) {
    setDraft({ ...item, variables: item.variables || [], versions: item.versions || [] });
    setTestResult("");
    setTab("builder");
    setNotice(`Loaded “${item.title}”.`);
  }

  function newPrompt() {
    setDraft({ ...emptyPrompt, id: makeId(), updatedAt: new Date().toISOString() });
    setTestResult("");
    setNotice("");
    setTab("builder");
  }

  function duplicatePrompt(item) {
    const copy = { ...item, id: makeId(), title: `${item.title} copy`, favorite: false, versions: [], updatedAt: new Date().toISOString() };
    persist([copy, ...saved]);
    loadPrompt(copy);
    setNotice("Prompt duplicated.");
  }

  function toggleFavorite(item) {
    persist(saved.map((p) => p.id === item.id ? { ...p, favorite: !p.favorite } : p));
    if (draft.id === item.id) setDraft((p) => ({ ...p, favorite: !p.favorite }));
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(compiled);
      setNotice("Compiled prompt copied.");
    } catch {
      setNotice("Clipboard access was blocked by the browser.");
    }
  }

  async function runTest() {
    if (!onTest) {
      setNotice("Connect the app's Gemini test handler to enable live testing.");
      return;
    }
    setTesting(true);
    setTestResult("");
    try {
      const filled = compiled.replace(/\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (_, key) => testValues[key] ?? `{{${key}}}`);
      const result = await onTest({ prompt: filled, model });
      setTestResult(typeof result === "string" ? result : JSON.stringify(result, null, 2));
    } catch (error) {
      setTestResult(error?.message || "Prompt test failed.");
    } finally {
      setTesting(false);
    }
  }

  function exportPrompts() {
    const blob = new Blob([JSON.stringify(saved, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "8berries-prompts.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function importPrompts(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const incoming = JSON.parse(String(reader.result));
        if (!Array.isArray(incoming)) throw new Error("Expected a JSON array.");
        const normalized = incoming.filter((p) => p && typeof p.title === "string" && typeof p.objective === "string")
          .map((p) => ({ ...emptyPrompt, ...p, id: makeId(), versions: [] }));
        persist([...normalized, ...saved]);
        setNotice(`Imported ${normalized.length} prompt(s).`);
      } catch (error) {
        setNotice(`Import failed: ${error.message}`);
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  }

  function applyTemplate(template) {
    setDraft({ ...emptyPrompt, ...template, id: makeId(), updatedAt: new Date().toISOString(), versions: [] });
    setTestResult("");
    setTab("builder");
    setNotice(`Template “${template.title}” loaded.`);
  }

  return (
    <section className="ps-page">
      <div className="ps-heading">
        <div>
          <div className="ps-eyebrow">8BERRIES 2.0 / AI CREATION WORKSPACE</div>
          <h1>Prompt <span>Studio</span></h1>
          <p>Design structured prompts, manage reusable instructions and test them with your AI model.</p>
        </div>
        <div className="ps-heading-actions">
          <button className="ps-btn ps-btn-quiet" onClick={exportPrompts}>Export library</button>
          <label className="ps-btn ps-btn-quiet ps-file-btn">Import JSON<input type="file" accept="application/json,.json" onChange={importPrompts} /></label>
          <button className="ps-btn ps-btn-primary" onClick={newPrompt}>＋ New prompt</button>
        </div>
      </div>

      <div className="ps-metrics">
        <div><span>LIBRARY</span><strong>{saved.length.toString().padStart(2, "0")}</strong><small>Saved prompts</small></div>
        <div><span>FAVOURITES</span><strong>{saved.filter((p) => p.favorite).length.toString().padStart(2, "0")}</strong><small>Starred prompts</small></div>
        <div><span>VARIABLES</span><strong>{variables.length.toString().padStart(2, "0")}</strong><small>In current draft</small></div>
        <div><span>MODEL</span><strong className="ps-model-value">{model || "Not selected"}</strong><small>Current test model</small></div>
      </div>

      <div className="ps-tabs">
        <button className={tab === "builder" ? "active" : ""} onClick={() => setTab("builder")}>✧ Builder</button>
        <button className={tab === "library" ? "active" : ""} onClick={() => setTab("library")}>▤ Prompt library <span>{saved.length}</span></button>
        <button className={tab === "templates" ? "active" : ""} onClick={() => setTab("templates")}>◈ Templates</button>
        <button className={tab === "test" ? "active" : ""} onClick={() => setTab("test")}>▷ Test prompt</button>
      </div>

      {notice && <div className="ps-notice" role="status">{notice}<button onClick={() => setNotice("")}>×</button></div>}

      {tab === "builder" && <div className="ps-builder-grid">
        <div className="ps-panel ps-editor">
          <div className="ps-panel-head"><div><span className="ps-step">01</span><div><h2>Prompt configuration</h2><p>Define the instruction architecture.</p></div></div><span className="ps-live-dot">DRAFT</span></div>
          <label className="ps-field">Prompt name<input value={draft.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Senior Python reviewer" /></label>
          <label className="ps-field">Category<select value={draft.category} onChange={(e) => update("category", e.target.value)}>{["General", "Development", "Research", "Product", "Writing", "Data Science", "Business"].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label className="ps-field">Role / system identity<textarea rows="3" value={draft.role} onChange={(e) => update("role", e.target.value)} placeholder="Define the AI's role..." /></label>
          <label className="ps-field">Objective<textarea rows="3" value={draft.objective} onChange={(e) => update("objective", e.target.value)} placeholder="What should the AI accomplish?" /></label>
          <label className="ps-field">Context<textarea rows="4" value={draft.context} onChange={(e) => update("context", e.target.value)} placeholder="Background information, inputs and relevant details..." /></label>
          <label className="ps-field">Constraints<textarea rows="4" value={draft.constraints} onChange={(e) => update("constraints", e.target.value)} placeholder="Rules, exclusions, quality standards and boundaries..." /></label>
          <label className="ps-field">Output format<textarea rows="3" value={draft.output} onChange={(e) => update("output", e.target.value)} placeholder="Specify the expected structure and format..." /></label>
          <label className="ps-field">Examples <span className="ps-optional">OPTIONAL</span><textarea rows="3" value={draft.examples} onChange={(e) => update("examples", e.target.value)} placeholder="Add a sample input and ideal output..." /></label>
          <div className="ps-editor-actions"><button className="ps-btn ps-btn-quiet" onClick={copyPrompt}>Copy compiled prompt</button><button className="ps-btn ps-btn-primary" onClick={savePrompt}>Save prompt ↗</button></div>
        </div>
        <aside className="ps-side-stack">
          <div className="ps-panel ps-preview"><div className="ps-panel-head"><div><span className="ps-step">02</span><div><h2>Live preview</h2><p>Compiled instruction output.</p></div></div><span className="ps-preview-icon">✧</span></div><pre>{compiled || "Your prompt will appear here as you write."}</pre><div className="ps-preview-foot"><span>{compiled.length} characters</span><span>{variables.length} variables detected</span></div></div>
          <div className="ps-panel ps-variables"><div className="ps-panel-head"><div><span className="ps-step">03</span><div><h2>Dynamic variables</h2><p>Use double braces in any field.</p></div></div></div>{variables.length ? <div className="ps-variable-list">{variables.map((v) => <label key={v}><code>{`{{${v}}}`}</code><input value={testValues[v] || ""} onChange={(e) => setTestValues((s) => ({ ...s, [v]: e.target.value }))} placeholder={`Value for ${v}`} /></label>)}</div> : <div className="ps-empty-small">No variables yet. Example: <code>{"{{topic}}"}</code></div>}</div>
          <div className="ps-tip"><span>✦</span><div><strong>Prompt design tip</strong><p>Be explicit about the task, constraints and expected output. Use variables for information that changes between runs.</p></div></div>
        </aside>
      </div>}

      {tab === "library" && <div className="ps-panel ps-library"><div className="ps-library-toolbar"><div><h2>Your prompt library</h2><p>Saved locally in this browser. Export JSON to back it up.</p></div><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search prompts..." /></div><div className="ps-category-row">{categories.map((c) => <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>{c}</button>)}</div>{filtered.length ? <div className="ps-library-grid">{filtered.map((item) => <article className="ps-saved-card" key={item.id}><div className="ps-saved-top"><span>{item.category || "General"}</span><button title="Toggle favourite" onClick={() => toggleFavorite(item)}>{item.favorite ? "★" : "☆"}</button></div><h3>{item.title}</h3><p>{item.objective}</p><div className="ps-saved-actions"><button onClick={() => loadPrompt(item)}>Open editor</button><button onClick={() => duplicatePrompt(item)}>Duplicate</button><button onClick={() => persist(saved.filter((p) => p.id !== item.id))}>Delete</button></div></article>)}</div> : <div className="ps-empty">No saved prompts match this view. Create a prompt in Builder and save it here.</div>}</div>}

      {tab === "templates" && <div className="ps-template-grid">{templates.map((item) => <article className="ps-panel ps-template-card" key={item.title}><span className="ps-template-tag">{item.category}</span><h2>{item.title}</h2><p>{item.objective}</p><button className="ps-btn ps-btn-quiet" onClick={() => applyTemplate(item)}>Use template ↗</button></article>)}</div>}

      {tab === "test" && <div className="ps-test-grid"><div className="ps-panel"><div className="ps-panel-head"><div><span className="ps-step">04</span><div><h2>Prompt test bench</h2><p>Run the current prompt using the connected model.</p></div></div></div><div className="ps-test-prompt"><span>COMPILED PROMPT</span><pre>{compiled}</pre></div><button className="ps-btn ps-btn-primary ps-run-btn" disabled={testing || !draft.objective.trim()} onClick={runTest}>{testing ? "Running test..." : "▷ Run prompt test"}</button>{!onTest && <p className="ps-inline-warning">Live testing needs a small integration with your existing Gemini chat endpoint. The prompt builder and library work independently.</p>}</div><div className="ps-panel ps-result-panel"><div className="ps-panel-head"><div><h2>Model response</h2><p>Test output will appear here.</p></div><span className="ps-live-dot">{testing ? "RUNNING" : "READY"}</span></div><pre>{testResult || "No test has been run yet."}</pre></div></div>}
    </section>
  );
}

  import { useEffect, useRef, useState } from "react";
  import { translate } from "./translations";
  import { Capacitor } from "@capacitor/core";
  import { Filesystem, Directory } from "@capacitor/filesystem";
  import { Share } from "@capacitor/share";
  import { supabase } from "./lib/supabase";
  import { TextToSpeech } from "@capacitor-community/text-to-speech";
  import { SpeechRecognition } from "@capacitor-community/speech-recognition";
  import SplashScreen from "./components/SplashScreen";
  import Integrations from "./Integrations";
  import "./App.css";
    import ReactMarkdown from "react-markdown";
    import remarkGfm from "remark-gfm";
  const API = (
    import.meta.env.VITE_API_BASE_URL ||
    "https://8berries-2-0.vercel.app"
  ).replace(/\/$/, "");
    import ConfirmModal from "./components/ConfirmModal";
    import WorkflowLab from "./WorkflowLab";
    import ModelPlayground from "./ModelPlayground";
    import DeveloperConsole from "./DeveloperConsole";
    import ActivityCenter from "./ActivityCenter";
    import PromptStudio from "./PromptStudio";
    import Analytics from "./Analytics";
    const DEFAULT_AGENTS = [
      { id: "8Berries", name: "8Berries", icon: "✦", description: "Coordinates tasks between agents", status: "active" },
      { id: "coding", name: "Coding Agent", icon: "⌘", description: "Writes and edits application code", status: "ready" },
      { id: "debugger", name: "Debugger Agent", icon: "⌕", description: "Finds and diagnoses errors", status: "ready" },
      { id: "reviewer", name: "Code Reviewer", icon: "✓", description: "Reviews quality and security", status: "ready" },
      { id: "planner", name: "Planner Agent", icon: "◈", description: "Plans complex development tasks", status: "ready" },
      { id: "analyst", name: "Project Analyst", icon: "▤", description: "Understands project architecture", status: "ready" },
      { id: "research", name: "Research Agent", icon: "⌘", description: "Researches technical documentation", status: "ready" },
      { id: "database", name: "Database Agent", icon: "▦", description: "Designs databases and queries", status: "ready" },
      { id: "testing", name: "Testing Agent", icon: "◉", description: "Creates and runs approved tests", status: "ready" },
      
    { id: "documentation", name: "Documentation Agent", icon: "▧", description: "Creates technical documentation", status: "ready" },
    { id: "frontend", name: "Frontend Agent", icon: "◫", description: "Builds React interfaces and web applications", status: "ready" },
    { id: "backend", name: "Backend Agent", icon: "⌘", description: "Develops APIs and server-side systems", status: "ready" },
    { id: "uiux", name: "UI/UX Designer", icon: "✧", description: "Designs user interfaces and user experiences", status: "ready" },
    { id: "data-science", name: "Data Science Agent", icon: "▥", description: "Analyzes datasets and builds analytical models", status: "ready" },
    { id: "ml", name: "Machine Learning Agent", icon: "◉", description: "Develops and evaluates machine learning models", status: "ready" },
    { id: "devops", name: "DevOps Agent", icon: "⚙", description: "Handles deployment and development pipelines", status: "ready" },
    { id: "security", name: "Security Agent", icon: "♢", description: "Reviews application security and vulnerabilities", status: "ready" },
    { id: "api", name: "API Specialist", icon: "⇄", description: "Designs and tests API integrations", status: "ready" },
    { id: "sql", name: "SQL Agent", icon: "▦", description: "Writes and optimizes SQL queries", status: "ready" },
    { id: "cloud", name: "Cloud Architect", icon: "☁", description: "Plans cloud infrastructure and architecture", status: "ready" },
    { id: "automation", name: "Automation Agent", icon: "⟳", description: "Automates repetitive development workflows", status: "ready" },
    { id: "product", name: "Product Manager Agent", icon: "◈", description: "Creates product plans and feature specifications", status: "ready" },
    { id: "performance", name: "Performance Agent", icon: "↗", description: "Identifies performance bottlenecks", status: "ready" },
    { id: "test-automation", name: "QA Automation Agent", icon: "✓", description: "Plans and automates software testing", status: "ready" },
    { id: "mobile", name: "Mobile Development Agent", icon: "▯", description: "Develops Android and cross-platform apps", status: "ready" },
    { id: "python", name: "Python Specialist", icon: "🐍", description: "Develops Python applications and scripts", status: "ready" },
    { id: "database-admin", name: "Database Architect", icon: "▤", description: "Designs schemas and database architecture", status: "ready" },
    { id: "git", name: "Git & Version Control Agent", icon: "⑂", description: "Manages branches, commits and repositories", status: "ready" },
    { id: "business", name: "Business Analyst", icon: "▧", description: "Analyzes business requirements and workflows", status: "ready" },
    { id: "content", name: "Content Agent", icon: "✎", description: "Creates technical and product content", status: "ready" }

    ];

    function createId() {
      return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    function CodeBlock({ language, code, onRun }) {
      const [copied, setCopied] = useState(false);
      const [running, setRunning] = useState(false);

      async function copyCode() {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          alert("Unable to copy code.");
        }
      }

      async function runCode() {
        if (language !== "python") {
          alert("Run is currently available for Python only.");
          return;
        }

        setRunning(true);

        try {
          await onRun(code, language);
        } finally {
          setRunning(false);
        }
      }

      return (
        <div className="code-block">
          <div className="code-toolbar">
            <span>{language || "CODE"}</span>

            <div className="code-actions">
              <button onClick={copyCode} type="button">
                {copied ? "Copied!" : "Copy"}
              </button>

              <button
                onClick={runCode}
                type="button"
                disabled={running || language !== "python"}
              >
                {running ? "Running..." : "▶ Run"}
              </button>
            </div>
          </div>

          <pre>
            <code>{code}</code>
          </pre>
        </div>
      );
    }


  function SettingsToggle({
    label,
    description,
    checked,
    onChange,
    t = (text) => text
  }) {
    return (
      <div className="settings-row">
        <div>
          <strong>{t(label)}</strong>
          <p>{t(description)}</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={checked}
          className={`settings-switch ${checked ? "enabled" : ""}`}
          onClick={() => onChange(!checked)}
        >
          <span />
        </button>
      </div>
    );
  }

  function getImageGenerationPrompt(message) {
    const value = String(message || "").trim();

    if (!value) return null;

    // Detect source code before checking for image requests.
    const codeIndicators = [
      /```/,
      /^\s*(import|from|export|def|class|function|const|let|var)\s+/m,
      /=>/,
      /<\/?[a-z][^>]*>/i,
      /^\s*(return|async|await|try|except|finally)\b/m,
      /[{}]\s*$/m
    ];

    if (codeIndicators.some((pattern) => pattern.test(value))) {
      return null;
    }

    // Only accept explicit image-generation requests.
    const imageRequest =
      /^(?:(?:please|can you|could you)\s+)?(?:create|generate|draw|design|render|paint|illustrate)\s+(?:an?\s+)?(?:image|picture|photo|artwork|illustration|wallpaper|poster|logo|banner|thumbnail|portrait)\b/i;

    const directRequest =
      /^(?:image|picture|photo)\s+of\b/i;

    if (
      imageRequest.test(value) ||
      directRequest.test(value)
    ) {
      return value;
    }

    return null;
  }
  async function addEightBerriesWatermark(imageDataUrl) {
    const image = new Image();

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = imageDataUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);

    const logo = new Image();
    logo.src = "/8berries-logo.png";

    await new Promise((resolve, reject) => {
      logo.onload = resolve;
      logo.onerror = reject;
    });

    const logoWidth = canvas.width * 0.09;
    const logoHeight =
      logoWidth * (logo.naturalHeight / logo.naturalWidth);

    ctx.globalAlpha = 0.85;

    ctx.drawImage(
      logo,
      canvas.width - logoWidth - 25,
      canvas.height - logoHeight - 25,
      logoWidth,
      logoHeight
    );

    ctx.globalAlpha = 1;

    return canvas.toDataURL("image/png");
  }
    function App() {
  const saveGeneratedImage = async (imageDataUrl) => {
    try {
      const base64Data = imageDataUrl.split(",")[1];

      if (!base64Data) {
        throw new Error("Invalid image data");
      }

      const fileName = `8berries-${Date.now()}.png`;

      const savedFile = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Cache,
      });

      await Share.share({
        title: "Save your 8Berries image",
        text: "Your generated image",
        files: [savedFile.uri],
        dialogTitle: "Save image",
      });
    } catch (error) {
      console.error("Image save failed:", error);
      alert("Unable to save image. Please try again.");
    }
  };
  const [showSplash, setShowSplash] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  const [voiceAssistantOpen, setVoiceAssistantOpen] = useState(false);
  const [voiceAssistantStatus, setVoiceAssistantStatus] = useState("idle");
  const [voiceAssistantText, setVoiceAssistantText] = useState("");
  const [voiceAssistantTranscript, setVoiceAssistantTranscript] = useState("");
  const [voiceAssistantError, setVoiceAssistantError] = useState("");
  const [voiceAssistantMuted, setVoiceAssistantMuted] = useState(false);

  const assistantRecognitionRef = useRef(null);
  const assistantBusyRef = useRef(false);


  async function toggleMicrophone() {
    if (isListening) {
      try {
        if (Capacitor.isNativePlatform()) {
          await SpeechRecognition.stop();
        } else {
          recognitionRef.current?.stop();
        }
      } catch (error) {
        console.error("Speech stop error:", error);
      }

      recognitionRef.current = null;
      setIsListening(false);
      return;
    }

    try {
      if (Capacitor.isNativePlatform()) {
        const permission = await SpeechRecognition.requestPermissions();

        if (permission.speechRecognition !== "granted") {
          alert("Please allow microphone permission.");
          return;
        }

        const availability = await SpeechRecognition.available();

        if (!availability.available) {
          alert("Speech recognition is unavailable.");
          return;
        }

        setIsListening(true);

        const result = await SpeechRecognition.start({
          language: "en-IN",
          maxResults: 1,
          prompt: "Speak your message",
          partialResults: false,
          popup: true
        });

        const transcript = result.matches?.[0]?.trim();

        if (transcript) {
          setInput((previous) =>
            previous ? `${previous} ${transcript}` : transcript
          );
        }

        setIsListening(false);
        return;
      }

      // WEBSITE - BROWSER MICROPHONE
      if (!window.isSecureContext) {
        throw new Error(
          "Microphone requires HTTPS or localhost."
        );
      }

      const BrowserSpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

      if (!BrowserSpeechRecognition) {
        throw new Error(
          "Speech recognition is not supported. Use Google Chrome."
        );
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Browser microphone access is unavailable."
        );
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      // Release the permission-check stream
      stream.getTracks().forEach((track) => track.stop());

      const recognition = new BrowserSpeechRecognition();

      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        console.log("8Berries microphone started");
      };

      recognition.onresult = (event) => {
        let transcript = "";

        for (
          let i = event.resultIndex;
          i < event.results.length;
          i++
        ) {
          transcript += event.results[i][0].transcript;
        }

        if (transcript.trim()) {
          setInput(transcript.trim());
        }
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);

        const messages = {
          "not-allowed": "Allow microphone access in Chrome site settings.",
          "service-not-allowed": "Chrome speech recognition service is blocked.",
          "no-speech": "No speech detected. Please try again.",
          "audio-capture": "No microphone was detected.",
          "network": "Speech recognition network error."
        };

        alert(
          messages[event.error] ||
          `Microphone error: ${event.error}`
        );

        setIsListening(false);
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();

    } catch (error) {
      console.error("Microphone error:", error);

      alert(
        error?.message ||
        "Could not start microphone. Check browser permissions."
      );

      setIsListening(false);
      recognitionRef.current = null;
    }
  }

  async function toggleVoicePlayback() {
    const latestAssistantMessage = [...messages]
      .reverse()
      .find((message) => message.role === "assistant");

    if (!latestAssistantMessage) {
      alert("There is no assistant response to read yet.");
      return;
    }

    const text = latestAssistantMessage.content || "";

    try {
      // Use Android's native Text-to-Speech in the APK.
      if (Capacitor.isNativePlatform()) {
        if (isSpeaking) {
          await TextToSpeech.stop();
          setIsSpeaking(false);
          return;
        }

        setIsSpeaking(true);

        await TextToSpeech.speak({
          text,
          lang: "en-IN",
          rate: 1.0,
          pitch: 1.0,
          volume: 1.0
        });

        setIsSpeaking(false);
        return;
      }
      if (!("speechSynthesis" in window)) {
        alert("Voice playback is not supported in this browser.");
        return;
      }

      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);

      utterance.lang = "en-IN";
      utterance.rate = 1;
      utterance.pitch = 1;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("Voice playback error:", error);
      setIsSpeaking(false);
      alert("Voice playback failed. Check your Android Text-to-Speech engine.");
    }
  }

  async function speakVoiceAssistant(text) {
    if (!text || voiceAssistantMuted) return;

    try {
      setVoiceAssistantStatus("speaking");
      setIsSpeaking(true);

      if (Capacitor.isNativePlatform()) {
        await TextToSpeech.speak({
          text,
          lang: "en-IN",
          rate: 1,
          pitch: 1,
          volume: 1
        });
      } else {
        await new Promise((resolve, reject) => {
          window.speechSynthesis.cancel();

          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = "en-IN";
          utterance.rate = 1;
          utterance.pitch = 1;
          utterance.onend = resolve;
          utterance.onerror = reject;

          window.speechSynthesis.speak(utterance);
        });
      }
    } catch (error) {
      console.error("Voice error:", error);
      setVoiceAssistantError("Unable to play voice response.");
    } finally {
      setIsSpeaking(false);
      setVoiceAssistantStatus("idle");
    }
  }

  async function processVoiceAssistantRequest(transcript) {
    const prompt = transcript.trim();

    if (!prompt || assistantBusyRef.current) return;

    assistantBusyRef.current = true;

    setVoiceAssistantTranscript(prompt);
    setVoiceAssistantText("");
    setVoiceAssistantError("");
    setVoiceAssistantStatus("thinking");

    try {
      const reply = await sendMessage(prompt);

      if (reply) {
        await speakVoiceAssistant(reply);
      }
    } catch (error) {
      console.error(error);
      setVoiceAssistantError("Something went wrong.");
    } finally {
      assistantBusyRef.current = false;
      setVoiceAssistantStatus("idle");
    }
  }

  async function startVoiceAssistantListening() {
    if (isListening || assistantBusyRef.current) return;

    setVoiceAssistantError("");
    setVoiceAssistantTranscript("");
    setVoiceAssistantStatus("listening");

    try {
      if (Capacitor.isNativePlatform()) {
        const permission =
          await SpeechRecognition.requestPermissions();

        if (permission.speechRecognition !== "granted") {
          throw new Error("Microphone permission denied.");
        }

        const availability = await SpeechRecognition.available();

        if (!availability.available) {
          throw new Error("Speech recognition unavailable.");
        }

        setIsListening(true);

        const result = await SpeechRecognition.start({
          language: "en-IN",
          maxResults: 1,
          prompt: "Speak to 8Berries",
          partialResults: false,
          popup: false
        });

        setIsListening(false);

        const transcript = result.matches?.[0]?.trim();

        if (transcript) {
          await processVoiceAssistantRequest(transcript);
        } else {
          setVoiceAssistantStatus("idle");
        }

        return;
      }

      const BrowserSpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

      if (!BrowserSpeechRecognition) {
        throw new Error("Speech recognition unsupported.");
      }

      const recognition = new BrowserSpeechRecognition();

      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceAssistantStatus("listening");
      };

      recognition.onresult = async (event) => {
        let transcript = "";

        for (
          let i = event.resultIndex;
          i < event.results.length;
          i++
        ) {
          transcript += event.results[i][0].transcript;
        }

        setVoiceAssistantTranscript(transcript.trim());

        if (event.results[event.results.length - 1].isFinal) {
          recognition.stop();
          await processVoiceAssistantRequest(transcript);
        }
      };

      recognition.onerror = (event) => {
        setVoiceAssistantError(event.error);
        setIsListening(false);
        setVoiceAssistantStatus("idle");
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      assistantRecognitionRef.current = recognition;
      recognition.start();

    } catch (error) {
      console.error("Microphone error:", error);

      setIsListening(false);
      setVoiceAssistantStatus("idle");
      setVoiceAssistantError(error.message);
    }
  }

  async function stopVoiceAssistantAudio() {
    try {
  if (Capacitor.isNativePlatform()) {
    if (isSpeaking) {
      await TextToSpeech.stop();
    }

    if (isListening) {
      await SpeechRecognition.stop().catch(() => {});
    }
  } else {
    if (isSpeaking) {
      window.speechSynthesis?.cancel();
    }

    if (isListening) {
      assistantRecognitionRef.current?.stop();
    }
  }
    } catch (error) {
      console.error(error);
    }

    setIsListening(false);
    setIsSpeaking(false);
    setVoiceAssistantStatus("idle");
  }

  async function submitVoiceAssistantText() {
    const prompt = voiceAssistantText.trim();

    if (!prompt || loading || assistantBusyRef.current) return;

    await processVoiceAssistantRequest(prompt);
  }

    const [sidebarOpen, setSidebarOpen] = useState(() => {
      return typeof window !== "undefined" && window.innerWidth > 700;
    });
      
      const [authMode, setAuthMode] = useState("login");
    const [authUser, setAuthUser] = useState(null);
    const [authError, setAuthError] = useState("");
    const [authLoading, setAuthLoading] = useState(false);
    const [authForm, setAuthForm] = useState({
      name: "",
      email: "",
      password: ""
    });
    const [showAccountMenu, setShowAccountMenu] = useState(false);
      const [activePage, setActivePage] = useState("chat");
      const [showMoreMenu, setShowMoreMenu] = useState(false);
      const [activeAgent, setActiveAgent] = useState(DEFAULT_AGENTS[0]);
      const [agents, setAgents] = useState(DEFAULT_AGENTS);
      const [pinnedAgents, setPinnedAgents] = useState([]);
      const [showAccountSettings, setShowAccountSettings] = useState(false);
      
    const [settingsTab, setSettingsTab] = useState("general");

    const [appSettings, setAppSettings] = useState(() => {
      try {
        return {
          theme: "dark",
          language: "English",
          accent: "teal",
          fontSize: "medium",
          compactMode: false,
          animations: true,
          responseStyle: "balanced",
          customInstructions: "",
          chatHistory: true,
          sounds: false,
          desktopNotifications: false,
          ...JSON.parse(localStorage.getItem("8berries-settings") || "{}")
        };
      } catch {
        return {
          theme: "dark",
          language: "English",
          accent: "teal",
          fontSize: "medium",
          compactMode: false,
          animations: true,
          responseStyle: "balanced",
          customInstructions: "",
          chatHistory: true,
          sounds: false,
          desktopNotifications: false
        };
      }
    });
  // Central translation helper for the selected app language.
  const t = (text) =>
    translate(text, appSettings.language || "English");

  // Update the browser language metadata.
  useEffect(() => {
    const languageCodes = {
      English: "en",
      Hindi: "hi",
      Kannada: "kn",
      Spanish: "es",
      French: "fr"
    };

    document.documentElement.lang =
      languageCodes[appSettings.language] || "en";
  }, [appSettings.language]);
    function updateAppSetting(key, value) {
      setAppSettings((previous) => {
        const updated = { ...previous, [key]: value };

        localStorage.setItem(
          "8berries-settings",
          JSON.stringify(updated)
        );

        return updated;
      });
    }

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Session loading failed:", error.message);
        return;
      }

      if (mounted) {
        setAuthUser(data.session?.user ?? null);
      }
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Apply Dark, Light or System theme across the application.
  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-color-scheme: light)"
    );

    const applyTheme = () => {
      const selectedTheme = appSettings.theme || "dark";

      const effectiveTheme =
        selectedTheme === "system"
          ? media.matches
            ? "light"
            : "dark"
          : selectedTheme;

      document.documentElement.setAttribute(
        "data-theme",
        effectiveTheme
      );

      document.documentElement.style.colorScheme =
        effectiveTheme;
    };

    applyTheme();

    // Update automatically when Windows appearance changes.
    media.addEventListener("change", applyTheme);

    return () => {
      media.removeEventListener("change", applyTheme);
    };
  }, [appSettings.theme]);

      const [projects, setProjects] = useState([]);
      const [projectToDelete, setProjectToDelete] = useState(null);
    const [projectDeleting, setProjectDeleting] = useState(false);
    const [activeProject, setActiveProject] = useState("");
    const [projectsLoading, setProjectsLoading] = useState(false);
    const [projectsError, setProjectsError] = useState("");
    const [projectSearch, setProjectSearch] = useState("");

    const [projectFiles, setProjectFiles] = useState([]);
    const [projectFolderPath, setProjectFolderPath] = useState("");
    const [projectFilesLoading, setProjectFilesLoading] = useState(false);
    const [projectFilesError, setProjectFilesError] = useState("");

    const [selectedProjectFile, setSelectedProjectFile] = useState(null);
    const [projectFileContent, setProjectFileContent] = useState("");
    const [projectFileLoading, setProjectFileLoading] = useState(false);

    const [projectExplorerTab, setProjectExplorerTab] = useState("files");

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedTaskId, setSelectedTaskId] = useState(null);

    const requestDeleteTask = (taskId) => {
      setSelectedTaskId(taskId);
      setShowDeleteModal(true);
    };

    const confirmDeleteTask = async () => {
      if (selectedTaskId === null) return;

      await deleteScheduledTask(selectedTaskId);

      setShowDeleteModal(false);
      setSelectedTaskId(null);
    };
  const [chats, setChats] = useState(() => {
    try {
      const savedChats = JSON.parse(
        localStorage.getItem("8berries-chats") || "[]"
      );

      // Remove previously saved empty chats.
      return savedChats.filter(
        (chat) => Array.isArray(chat.messages) && chat.messages.length > 0
      );
    } catch (error) {
      console.error("Failed to load chat history:", error);
      return [];
    }
  });

  const [activeChatId, setActiveChatId] = useState(null);
    const [chatDialog, setChatDialog] = useState(null);
    const [chatDialogValue, setChatDialogValue] = useState("");
    const [chatDialogMessage, setChatDialogMessage] = useState("");
    const [openChatMenuId, setOpenChatMenuId] = useState(null);
    const [pinnedChatIds, setPinnedChatIds] = useState([]);
    const [lockedChatIds, setLockedChatIds] = useState([]);
    const [archivedChatIds, setArchivedChatIds] = useState([]);

      const [input, setInput] = useState("");
      const [selectedFiles, setSelectedFiles] = useState([]);
    const [fileError, setFileError] = useState("");
      const [models, setModels] = useState([]);
      const [model, setModel] = useState("");
      const [loading, setLoading] = useState(false);
      const [isGeneratingImage, setIsGeneratingImage] = useState(false);
      const abortControllerRef = useRef(null);
    const [thinkMode, setThinkMode] = useState(false);
      const [voiceMode, setVoiceMode] = useState(false);
      const [showPlusMenu, setShowPlusMenu] = useState(false);
    const attachmentInputRef = useRef(null);
    const photoInputRef = useRef(null);
    const cameraInputRef = useRef(null);
    const plusMenuRef = useRef(null);
      const [allowWrites, setAllowWrites] = useState(false);
      const [allowChecks, setAllowChecks] = useState(false);
    async function runCode(code, language) {
      const response = await fetch(`${API}/api/code/run`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          code,
          language
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Code execution failed.");
      }

      alert(
        `Execution result:\n\n${data.output || data.error || "No output"}`
      );
    }
      const [error, setError] = useState("");
      const [connectionStatus, setConnectionStatus] = useState("checking");

      const [showAgentBuilder, setShowAgentBuilder] = useState(false);
      const [newAgentName, setNewAgentName] = useState("");
      const [newAgentDescription, setNewAgentDescription] = useState("");
      const [newAgentInstructions, setNewAgentInstructions] = useState("");

      const [showProjectInput, setShowProjectInput] = useState(false);
      const [newProjectName, setNewProjectName] = useState("");
    const [projectCreating, setProjectCreating] = useState(false);
    const [libraryFiles, setLibraryFiles] = useState([]);
    const [libraryLoading, setLibraryLoading] = useState(false);
    const [libraryError, setLibraryError] = useState("");
    const [librarySearch, setLibrarySearch] = useState("");
    const [libraryFilter, setLibraryFilter] = useState("all");
    const [selectedLibraryFile, setSelectedLibraryFile] = useState(null);
    const [libraryPreview, setLibraryPreview] = useState("");
    const [libraryPreviewLoading, setLibraryPreviewLoading] = useState(false);

    const [schedules, setSchedules] = useState([]);
    const [scheduleLoading, setScheduleLoading] = useState(false);
    const [scheduleError, setScheduleError] = useState("");

    const [calendarDate, setCalendarDate] = useState(() => new Date());
    const [selectedDate, setSelectedDate] = useState(() => {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    });

    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [editingScheduleId, setEditingScheduleId] = useState(null);

    const [scheduleForm, setScheduleForm] = useState({
      name: "",
      instruction: "",
      model: "",
      schedule_type: "once",
      date: "",
      time: "09:00",
      weekdays: [1, 2, 3, 4, 5],
      interval_minutes: 60,
      allow_file_changes: false,
      allow_checks: false
    });

      const bottomRef = useRef(null);

    const animationCanvasRef = useRef(null);
    useEffect(() => {
      if (activePage !== "chat" && window.innerWidth <= 700) {
        setSidebarOpen(false);
      }
    }, [activePage]);
    useEffect(() => {
      if (!showPlusMenu) return;

      const handleOutsideClick = (event) => {
        if (
          plusMenuRef.current &&
          !plusMenuRef.current.contains(event.target)
        ) {
          setShowPlusMenu(false);
        }
      };

      const handleEscape = (event) => {
        if (event.key === "Escape") {
          setShowPlusMenu(false);
        }
      };

      document.addEventListener("pointerdown", handleOutsideClick);
      document.addEventListener("keydown", handleEscape);

      return () => {
        document.removeEventListener("pointerdown", handleOutsideClick);
        document.removeEventListener("keydown", handleEscape);
      };
    }, [showPlusMenu]);
    useEffect(() => {
      const canvas = animationCanvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      let frame;
      let width = 0;
      let height = 0;
      let time = 0;

      const fish = Array.from({ length: 9 }, (_, i) => ({
        x: Math.random(),
        y: 0.15 + Math.random() * 0.7,
        size: 12 + Math.random() * 25,
        speed: 0.00012 + Math.random() * 0.0002,
        direction: i % 2 === 0 ? 1 : -1,
        phase: Math.random() * 6
      }));

      const bubbles = Array.from({ length: 45 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 1 + Math.random() * 3,
        speed: 0.00015 + Math.random() * 0.0003
      }));

      function resize() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        width = rect.width;
        height = rect.height;

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function drawFish(f, t) {
        const x = f.x * width;
        const y = f.y * height + Math.sin(t * 1.5 + f.phase) * 12;
        const s = f.size;
        const direction = f.direction;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(direction, 1);

        const tail = Math.sin(t * 5 + f.phase) * s * 0.25;

        // Fish body
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.42, 0, 0, Math.PI * 2);

        const gradient = ctx.createLinearGradient(0, -s, 0, s);
        gradient.addColorStop(0, "rgba(113, 202, 190, 0.34)");
        gradient.addColorStop(1, "rgba(17, 72, 73, 0.10)");

        ctx.fillStyle = gradient;
        ctx.fill();

        // Tail
        ctx.beginPath();
        ctx.moveTo(-s * 0.75, 0);
        ctx.lineTo(-s * 1.45, -s * 0.55 + tail);
        ctx.lineTo(-s * 1.4, s * 0.55 + tail);
        ctx.closePath();

        ctx.fillStyle = "rgba(75, 177, 165, 0.22)";
        ctx.fill();

        // Eye
        ctx.beginPath();
        ctx.arc(s * 0.65, -s * 0.05, Math.max(1, s * 0.045), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(190, 255, 244, 0.7)";
        ctx.fill();

        ctx.restore();
      }

      function drawPlants(t) {
        for (let i = 0; i < 9; i++) {
          const baseX = (i / 8) * width;
          const baseY = height;
          const plantHeight = 70 + (i % 4) * 28;

          ctx.beginPath();
          ctx.moveTo(baseX, baseY);

          for (let j = 0; j <= 20; j++) {
            const p = j / 20;
            const sway = Math.sin(t * 0.7 + i + p * 2) * 22 * p;

            ctx.lineTo(
              baseX + sway,
              baseY - plantHeight * p
            );
          }

          ctx.strokeStyle = "rgba(31, 123, 104, 0.30)";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      function draw() {
        time += 0.016;

        ctx.clearRect(0, 0, width, height);

        // Dark underwater atmosphere
        const ocean = ctx.createLinearGradient(0, 0, 0, height);
        ocean.addColorStop(0, "rgba(2, 12, 16, 0.42)");
        ocean.addColorStop(0.5, "rgba(3, 22, 24, 0.18)");
        ocean.addColorStop(1, "rgba(1, 9, 10, 0.55)");

        ctx.fillStyle = ocean;
        ctx.fillRect(0, 0, width, height);

        // Soft underwater light rays
        for (let i = 0; i < 4; i++) {
          const x = width * (0.15 + i * 0.25) +
            Math.sin(time * 0.2 + i) * 45;

          const ray = ctx.createLinearGradient(x, 0, x + 90, height);
          ray.addColorStop(0, "rgba(69, 190, 178, 0.045)");
          ray.addColorStop(1, "rgba(69, 190, 178, 0)");

          ctx.fillStyle = ray;
          ctx.beginPath();
          ctx.moveTo(x - 30, 0);
          ctx.lineTo(x + 30, 0);
          ctx.lineTo(x + 180, height);
          ctx.lineTo(x + 50, height);
          ctx.closePath();
          ctx.fill();
        }

        // Rising bubbles
        bubbles.forEach((b) => {
          b.y -= b.speed;

          if (b.y < 0) {
            b.y = 1.02;
            b.x = Math.random();
          }

          ctx.beginPath();
          ctx.arc(b.x * width, b.y * height, b.size, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(128, 220, 210, 0.36)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
        });

        // Swimming fish
        fish.forEach((f) => {
          f.x += f.speed * f.direction;

          if (f.direction === 1 && f.x > 1.15) f.x = -0.15;
          if (f.direction === -1 && f.x < -0.15) f.x = 1.15;

          drawFish(f, time);
        });

        // Swaying underwater plants
        drawPlants(time);

        frame = requestAnimationFrame(draw);
      }

      resize();
      draw();

      window.addEventListener("resize", resize);

      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", resize);
      };
    }, []);


      const textareaRef = useRef(null);

      const activeChat = chats.find((chat) => chat.id === activeChatId);
      const messages = activeChat?.messages || [];
  // Save only conversations that contain messages.
  useEffect(() => {
    try {
      const savedChats = chats.filter(
        (chat) =>
          Array.isArray(chat.messages) &&
          chat.messages.length > 0
      );

      if (appSettings.chatHistory) {
        localStorage.setItem(
          "8berries-chats",
          JSON.stringify(savedChats)
        );
      }

      if (activeChatId) {
        localStorage.setItem("8berries-active-chat", activeChatId);
      } else {
        localStorage.removeItem("8berries-active-chat");
      }
    } catch (error) {
      console.error("Failed to save chat history:", error);
    }
  }, [chats, activeChatId, appSettings.chatHistory]);
      useEffect(() => {
        loadModels();
      }, []);
    useEffect(() => {
      const chatArea = bottomRef.current?.closest(".chat-area");

      if (chatArea) {
        chatArea.scrollTop = chatArea.scrollHeight;
      }
    }, [messages, loading]);
    useEffect(() => {
      loadSchedules();
    }, []);
      useEffect(() => {
      loadProjects();
    }, []);
    useEffect(() => {
      if (activePage === "library") {
        loadLibrary();
      }
    }, [activePage]);
      
    async function loadModels() {
      try {
        setError("");
        setConnectionStatus("checking");

    const response = await fetch(`${API}/api/models`);

    const responseText = await response.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        `Backend returned non-JSON response (${response.status}): ${responseText.slice(0, 300)}`
      );
    }


        const availableModels = data.models || [];

        if (availableModels.length === 0) {
          throw new Error("No AI models are available.");
        }

        setModels(availableModels);

        const preferredModel =
          availableModels.find(m => m.id === data.default_model)?.id ||
          availableModels[0].id;

        setModel(preferredModel);
        setConnectionStatus("connected");

      } catch (err) {
        console.error("Model loading failed:", err);
        setModels([]);
        setModel("");
        setConnectionStatus("disconnected");
        setError(`Model loading failed: ${err.message}`);
      }
    }


    async function loadSchedules() {
      try {
        setScheduleLoading(true);
        setScheduleError("");

        const response = await fetch(`${API}/api/schedules`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Unable to load schedules");
        }

        setSchedules(data.tasks || []);
      } catch (err) {
        setScheduleError(err.message);
      } finally {
        setScheduleLoading(false);
      }
    }

    async function loadProjects() {
      try {
        setProjectsLoading(true);
        setProjectsError("");

        const response = await fetch(`${API}/api/projects`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Unable to load projects");
        }

        setProjects(data.projects || []);
      } catch (error) {
        setProjectsError(error.message);
      } finally {
        setProjectsLoading(false);
      }
    }

    async function loadProjectFiles(projectName, folderPath = "") {
      try {
        setProjectFilesLoading(true);
        setProjectFilesError("");

        const response = await fetch(
          `${API}/api/projects/${encodeURIComponent(projectName)}/files?path=${encodeURIComponent(folderPath)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Unable to load project files");
        }

        setProjectFiles(data.items || []);
        setProjectFolderPath(folderPath);

      } catch (error) {
        setProjectFilesError(error.message);
        setProjectFiles([]);
      } finally {
        setProjectFilesLoading(false);
      }
    }

    async function openProjectFile(file) {
      try {
        setSelectedProjectFile(file);
        setProjectFileContent("");
        setProjectFileLoading(true);
        setProjectFilesError("");

        const response = await fetch(
          `${API}/api/projects/${encodeURIComponent(activeProject)}/file?path=${encodeURIComponent(file.path)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Unable to open file");
        }

        setProjectFileContent(data.content || "");

      } catch (error) {
        setProjectFilesError(error.message);
      } finally {
        setProjectFileLoading(false);
      }
    }

    function openProject(project) {
      setActiveProject(project.name);
      setActivePage("project");
      setActiveChatId(null);
      setSelectedProjectFile(null);
      setProjectFileContent("");
      setProjectExplorerTab("files");
      setProjectFolderPath("");
      loadProjectFiles(project.name, "");
    }

    function goToProjectFolder(folderPath) {
      setSelectedProjectFile(null);
      setProjectFileContent("");
      loadProjectFiles(activeProject, folderPath);
    }

    // LIBRARY: LOAD WORKSPACE FILES
    async function loadLibrary() {
      try {
        setLibraryLoading(true);
        setLibraryError("");

        const response = await fetch(`${API}/api/library`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Unable to load library");
        }

        setLibraryFiles(data.resources || []);
      } catch (err) {
        setLibraryError(err.message);
      } finally {
        setLibraryLoading(false);
      }
    }

    // LIBRARY: CLASSIFY FILES
    function getLibraryFileType(file) {
      if (file.type === "directory") return "other";

      const extension = file.name.split(".").pop().toLowerCase();

      const codeExtensions = [
        "py", "js", "jsx", "ts", "tsx", "html",
        "css", "json", "java", "c", "cpp", "h",
        "sql", "php", "go", "rs"
      ];

      const documentExtensions = [
        "pdf", "doc", "docx", "txt", "md"
      ];

      const dataExtensions = [
        "csv", "xlsx", "xls", "xml", "parquet"
      ];

      if (codeExtensions.includes(extension)) return "code";
      if (documentExtensions.includes(extension)) return "documents";
      if (dataExtensions.includes(extension)) return "data";

      return "other";
    }

    // LIBRARY: FILTER FILES
    const filteredLibraryFiles = libraryFiles.filter((file) => {
      const matchesSearch =
        file.name.toLowerCase().includes(librarySearch.toLowerCase()) ||
        file.path.toLowerCase().includes(librarySearch.toLowerCase());

      const matchesFilter =
        libraryFilter === "all" ||
        getLibraryFileType(file) === libraryFilter;

      return matchesSearch && matchesFilter;
    });

    // LIBRARY: FORMAT FILE SIZE
    function formatLibrarySize(bytes) {
      if (!bytes || bytes <= 0) return "—";

      if (bytes < 1024) return `${bytes} B`;

      if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
      }

      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    // LIBRARY: PREVIEW FILE
    async function previewLibraryFile(file) {
      setSelectedLibraryFile(file);
      setLibraryPreview("");
      setLibraryPreviewLoading(true);

      try {
        const response = await fetch(
          `${API}/api/library/read?path=${encodeURIComponent(file.path)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Preview unavailable");
        }

        setLibraryPreview(data.content || "");
      } catch (err) {
        setLibraryError(err.message);
      } finally {
        setLibraryPreviewLoading(false);
      }
    }

    // LIBRARY: DOWNLOAD FILE
    function downloadLibraryFile(file) {
      const url =
        `${API}/api/library/download?path=${encodeURIComponent(file.path)}`;

      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    function formatLocalDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    function getScheduleDate(task) {
      if (task.run_at) {
        return formatLocalDate(new Date(task.run_at));
      }

      return task.created_at
        ? formatLocalDate(new Date(task.created_at))
        : "";
    }

    function getCalendarTasks(date) {
      return schedules.filter((task) => {
        if (task.status === "completed") {
          return getScheduleDate(task) === date;
        }

        if (task.schedule_type === "once") {
          return getScheduleDate(task) === date;
        }

        if (task.status !== "active") return false;

        const selected = new Date(`${date}T12:00:00`);
        const weekday = (selected.getDay() + 6) % 7;

        if (task.schedule_type === "daily") return true;

        if (task.schedule_type === "weekly") {
          return (task.weekdays || []).includes(weekday);
        }

        if (task.schedule_type === "interval") {
          return task.created_at
            ? new Date(task.created_at).toDateString() === selected.toDateString()
            : false;
        }

        return false;
      });
    }

    function changeCalendarMonth(amount) {
      setCalendarDate((current) =>
        new Date(
          current.getFullYear(),
          current.getMonth() + amount,
          1
        )
      );
    }

    function openScheduleCreator() {
      setEditingScheduleId(null);

      setScheduleForm({
        name: "",
        instruction: "",
        model: model || models[0]?.id || "",
        schedule_type: "once",
        date: selectedDate,
        time: "09:00",
        weekdays: [1, 2, 3, 4, 5],
        interval_minutes: 60,
        allow_file_changes: false,
        allow_checks: false
      });

      setShowScheduleModal(true);
    }

    function editSchedule(task) {
      setEditingScheduleId(task.id);

      const date = task.run_at
        ? new Date(task.run_at)
        : new Date();

      setScheduleForm({
        name: task.name,
        instruction: task.instruction,
        model: task.model,
        schedule_type: task.schedule_type,
        date: formatLocalDate(date),
        time: task.time_of_day || "09:00",
        weekdays: task.weekdays || [],
        interval_minutes: task.interval_minutes || 60,
        allow_file_changes: task.allow_file_changes,
        allow_checks: task.allow_checks
      });

      setShowScheduleModal(true);
    }


    async function saveSchedule(event) {
      event.preventDefault();

      setScheduleError("");

      if (scheduleLoading) return;

      try {
        const name = scheduleForm.name.trim();
        const instruction = scheduleForm.instruction.trim();
        const type = scheduleForm.schedule_type;

        if (!name) {
          throw new Error("Enter a task name.");
        }

        if (!instruction) {
          throw new Error("Enter instructions for the AI agent.");
        }

        if (!scheduleForm.model) {
          throw new Error("Select an AI model first.");
        }

        if (type === "once") {
          if (!scheduleForm.date || !scheduleForm.time) {
            throw new Error("Select both a date and time.");
          }

          // Interpret the selected date/time in the computer's local timezone.
          const selectedDateTime = new Date(
            `${scheduleForm.date}T${scheduleForm.time}:00`
          );

          if (Number.isNaN(selectedDateTime.getTime())) {
            throw new Error("The selected date or time is invalid.");
          }

          if (selectedDateTime.getTime() <= Date.now()) {
            throw new Error("Choose a future date and time.");
          }
        }

        if (["daily", "weekly"].includes(type) && !scheduleForm.time) {
          throw new Error("Select an execution time.");
        }

        if (type === "weekly" && scheduleForm.weekdays.length === 0) {
          throw new Error("Select at least one weekday.");
        }

        if (type === "interval") {
          const minutes = Number(scheduleForm.interval_minutes);

          if (!Number.isInteger(minutes) || minutes < 5 || minutes > 525600) {
            throw new Error("Interval must be between 5 and 525600 minutes.");
          }
        }

        const runAt = type === "once"
          ? new Date(
              `${scheduleForm.date}T${scheduleForm.time}:00`
            ).toISOString()
          : null;

        const payload = {
          name,
          instruction,
          model: scheduleForm.model,
          schedule_type: type,
          weekdays: type === "weekly"
            ? scheduleForm.weekdays
            : [],
          interval_minutes: type === "interval"
            ? Number(scheduleForm.interval_minutes)
            : null,
          time_of_day: ["daily", "weekly"].includes(type)
            ? scheduleForm.time
            : null,
          run_at: runAt,
          allow_file_changes: scheduleForm.allow_file_changes,
          allow_checks: scheduleForm.allow_checks
        };

        setScheduleLoading(true);

        const url = editingScheduleId
          ? `${API}/api/schedules/${editingScheduleId}`
          : `${API}/api/schedules`;

        const response = await fetch(url, {
          method: editingScheduleId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        const responseText = await response.text();

        let data = {};
        try {
          data = responseText ? JSON.parse(responseText) : {};
        } catch {
          throw new Error(
            `Server returned an invalid response (${response.status}).`
          );
        }

        if (!response.ok) {
          const detail = data.detail;
          const message = Array.isArray(detail)
            ? detail.map(item => item.msg || JSON.stringify(item)).join(", ")
            : detail || data.message;

          throw new Error(
            message || `Could not save schedule (HTTP ${response.status}).`
          );
        }

        await loadSchedules();
        setShowScheduleModal(false);
        setEditingScheduleId(null);

      } catch (err) {
        console.error("Schedule save failed:", err);
        setScheduleError(
          err.message || "Could not save schedule. Check the backend."
        );
      } finally {
        setScheduleLoading(false);
      }
    }


    async function changeScheduleStatus(task) {
      try {
        const nextStatus = task.status === "active" ? "paused" : "active";

        const response = await fetch(
          `${API}/api/schedules/${task.id}/status`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: nextStatus })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Could not update schedule");
        }

        await loadSchedules();
      } catch (err) {
        setScheduleError(err.message);
      }
    }

    async function deleteSchedule(taskId) {
      if (!window.confirm("Delete this scheduled task?")) return;

      try {
        const response = await fetch(
          `${API}/api/schedules/${taskId}`,
          { method: "DELETE" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Could not delete schedule");
        }

        await loadSchedules();
      } catch (err) {
        setScheduleError(err.message);
      }
    }

      function updateCurrentMessages(updatedMessages) {
        if (!activeChatId) return;

        setChats((previous) =>
          previous.map((chat) =>
            chat.id === activeChatId
              ? { ...chat, messages: updatedMessages }
              : chat
          )
        );
      }
  function createNewChat(agent = DEFAULT_AGENTS[0]) {
    const id = createId();

    const newChat = {
      id,
      title: "New chat",
      agentId: agent.id,
      project: activeProject,
      messages: [],
      createdAt: new Date().toISOString()
    };

    // Keep all conversations containing messages.
    setChats((previous) => [
      newChat,
      ...previous.filter(
        (chat) =>
          Array.isArray(chat.messages) &&
          chat.messages.length > 0
      )
    ]);

    setActiveChatId(id);
    setActiveAgent(agent);
    setActivePage("chat");
    setInput("");
    setSelectedFiles([]);
    setError("");
  }
  // Automatically create a fresh chat when the app starts.
  const startupChatCreatedRef = useRef(false);

  useEffect(() => {
    if (startupChatCreatedRef.current) return;

    startupChatCreatedRef.current = true;
    createNewChat();
  }, []);
      function openChat(chat) {
        setActiveChatId(chat.id);

        const agent =
          agents.find((item) => item.id === chat.agentId) ||
          DEFAULT_AGENTS[0];

        setActiveAgent(agent);
        setActiveProject(chat.project || "");
        setActivePage("chat");
        setError("");
      }

      function selectAgent(agent) {
        setActiveAgent(agent);
        setActivePage("chat");

        const existingChat = chats.find(
          (chat) => chat.agentId === agent.id && chat.id === activeChatId
        );

        if (!existingChat) {
          createNewChat(agent);
        }
      }


  function handleFileSelection(event) {
    const files = Array.from(event.target.files || []);
    const maxSize = 15 * 1024 * 1024;

    const validFiles = files.filter((file) => {
      if (file.size > maxSize) {
        setFileError(`${file.name} exceeds the 15 MB limit.`);
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      setSelectedFiles((previous) => {
        const combined = [...previous, ...validFiles];

        // Avoid adding the same file twice.
        return combined.filter(
          (file, index, array) =>
            array.findIndex(
              (item) =>
                item.name === file.name &&
                item.size === file.size &&
                item.lastModified === file.lastModified
            ) === index
        );
      });

      setFileError("");
    }

    console.log("Selected attachments:", validFiles);

    event.target.value = "";
  }


    function removeSelectedFile(index) {
      setSelectedFiles((previous) =>
        previous.filter((_, fileIndex) => fileIndex !== index)
      );
    }

  function buildPersonalizationPrompt() {
    const styleInstructions = {
      concise:
        "Keep answers concise and direct. Prioritize essential information and avoid unnecessary explanations.",

      balanced:
        "Give clear, well-structured answers with enough explanation, examples and practical details.",

      detailed:
        "Give comprehensive answers with step-by-step explanations, examples, technical details and relevant considerations."
    };

    const responseStyle =
      styleInstructions[appSettings.responseStyle] ||
      styleInstructions.balanced;

    const customInstructions =
      (appSettings.customInstructions || "").trim();

    return [
      "USER PERSONALIZATION SETTINGS:",
      `Response style: ${appSettings.responseStyle || "balanced"}.`,
      responseStyle,
      customInstructions
        ? `Additional user instructions:\n${customInstructions}`
        : ""
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  async function sendMessage(overrideText) {
    const text = (
      typeof overrideText === "string" ? overrideText : input
    ).trim();

    if ((!text && selectedFiles.length === 0) || loading) return null;

  const imagePrompt = selectedFiles.length === 0
    ? getImageGenerationPrompt(text)
    : null;
  console.log("IMAGE DEBUG:", {
    text,
    imagePrompt,
    model
  });
  if (!imagePrompt && !model) {
    setError("Select a model before sending a message.");
    return null;
  }

  const attachmentNames = selectedFiles.map((file) => file.name);
  const filesToSend = [...selectedFiles];
  setSelectedFiles([]);
  setFileError("");
let messageAttachments = filesToSend.map((file) => ({
  name: file.name,
  type: file.type || "application/octet-stream",
  size: file.size,
  preview: file.type.startsWith("image/")
    ? URL.createObjectURL(file)
    : null,
  bucket: "chat-uploads",
  storage_path: null
}));
  const userMessage = text;

      let chatId = activeChatId;
      let currentMessages = messages;

      if (!chatId) {
        chatId = createId();
        currentMessages = [];

        const newChat = {
          id: chatId,
          title: (text || `Analyse ${attachmentNames[0] || "files"}`).slice(0, 40),
          agentId: activeAgent.id,
          project: activeProject,
          messages: [],
          createdAt: new Date().toISOString()
        };

        setChats((previous) => [newChat, ...previous]);
        setActiveChatId(chatId);
      }
    // Upload chat attachments to private Supabase Storage.
if (filesToSend.length > 0) {
  if (!authUser?.id) {
    setSelectedFiles(filesToSend);
    setError("Please sign in before uploading files.");
    return null;
  }

  const uploadedPaths = [];

  try {
    for (let i = 0; i < filesToSend.length; i++) {
      const file = filesToSend[i];

      const safeName = file.name.replace(/[^\w.-]/g, "_");

      const storagePath =
        `${authUser.id}/${chatId}/${createId()}-${safeName}`;

      const { data, error: uploadError } = await supabase.storage
        .from("chat-uploads")
        .upload(storagePath, file, {
          upsert: false,
          contentType: file.type || "application/octet-stream"
        });

      if (uploadError) {
        throw uploadError;
      }

      uploadedPaths.push(data.path);

      messageAttachments[i] = {
        ...messageAttachments[i],
        storage_path: data.path,
        bucket: "chat-uploads"
      };
    }
  } catch (uploadError) {
    console.error("Supabase upload failed:", uploadError);

    if (uploadedPaths.length > 0) {
      await supabase.storage
        .from("chat-uploads")
        .remove(uploadedPaths);
    }

    setSelectedFiles(filesToSend);
    setError(`File upload failed: ${uploadError.message}`);
    return null;
  }
}
  const updatedMessages = [
    ...currentMessages,
    {
      role: "user",
      content: userMessage,
      attachments: messageAttachments
    }
  ];

      setChats((previous) =>
        previous.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                title:
                  chat.messages.length === 0
                    ? (text || `Analyse ${attachmentNames[0] || "files"}`).slice(0, 40)
                    : chat.title,
                messages: updatedMessages
              }
            : chat
        )
      );

      setInput("");
      setLoading(true);
      setError("");
      setFileError("");

  try {
    let response;

    const controller = new AbortController();
    abortControllerRef.current = controller;
  if (imagePrompt) {
    setIsGeneratingImage(true);

    const imageResponse = await fetch(`${API}/api/images/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      signal: controller.signal,
      body: JSON.stringify({
    prompt: imagePrompt,
    provider: "gemini"
  })
    });

    const imageData = await imageResponse.json();

    if (!imageResponse.ok) {
      throw new Error(imageData.detail || "Image generation failed.");
    }

    if (!imageData.image) {
      throw new Error("Gemini returned no image.");
    }

    const brandedImage = await addEightBerriesWatermark(imageData.image);

    const finalMessages = [
      ...updatedMessages,
      {
        role: "assistant",
        content: imageData.text || "Image generated successfully.",
        image: brandedImage,
        imagePrompt
      }
    ];

    setChats((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? { ...chat, messages: finalMessages }
          : chat
      )
    );

    return "Image generated successfully.";
    
  } else
  if (filesToSend.length > 0) {
    const formData = new FormData();

    filesToSend.forEach((file) => {
      formData.append("files", file);
    });

    formData.append(
      "instruction",
      text || "Analyse these files and tell me what I should do next."
    );
  formData.append(
    "response_style",
    appSettings.responseStyle
  );

  formData.append(
    "custom_instructions",
    appSettings.customInstructions || ""
  );

  formData.append(
    "system_instruction",
    buildPersonalizationPrompt()
  );
    formData.append("model", model);

    response = await fetch(`${API}/api/features/analyze`, {
      method: "POST",
      body: formData,
      signal: controller.signal
    });

  } else {
  response = await fetch(`${API}/api/agent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    signal: controller.signal,

  body: JSON.stringify({
    messages: updatedMessages,
    model,
    allow_file_changes: allowWrites,
    allow_checks: allowChecks,

    response_style: appSettings.responseStyle,
    custom_instructions: appSettings.customInstructions,
    system_instruction: buildPersonalizationPrompt()
  })

  });
  }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Request failed.");
        }

        const finalMessages = [
          ...updatedMessages,
          {
            role: "assistant",
            content: data.reply || data.answer || "No response received."
          }
        ];

        setChats((previous) =>
          previous.map((chat) =>
            chat.id === chatId
              ? { ...chat, messages: finalMessages }
              : chat
          )
        );
  if (selectedFiles.length > 0) {
    setSelectedFiles([]);
    setFileError("");
  }

  const assistantReply =
    finalMessages[finalMessages.length - 1].content;

  return assistantReply;
    return null;
  } catch (err) {
    console.error("Message sending failed:", err);

    // Restore the files if upload or analysis fails.
    if (filesToSend.length > 0) {
      setSelectedFiles((previous) => [
        ...filesToSend,
        ...previous
      ]);
    }

    if (err.name === "AbortError") {
      setError("Request stopped. Your attachments have been restored.");
    } else {
      setError(err.message || "Message sending failed.");
    }
  } finally {
    abortControllerRef.current = null;
    setIsGeneratingImage(false);
    setLoading(false);
  }
    }
  function stopGeneration() {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setLoading(false);
  }
      function createAgent(event) {
        event.preventDefault();

        if (!newAgentName.trim()) return;

        const agent = {
          id: createId(),
          name: newAgentName.trim(),
          icon: "✦",
          description: newAgentDescription.trim() || "Custom AI agent",
          instructions: newAgentInstructions.trim(),
          status: "ready",
          custom: true
        };

        setAgents((previous) => [...previous, agent]);
        setPinnedAgents((previous) => [...previous, agent.id]);

        setNewAgentName("");
        setNewAgentDescription("");
        setNewAgentInstructions("");
        setShowAgentBuilder(false);

        selectAgent(agent);
      }


    async function confirmDeleteProject() {
      if (!projectToDelete || projectDeleting) return;

      setProjectDeleting(true);
      setProjectsError("");

      try {
        const response = await fetch(
          `${API}/api/projects/${encodeURIComponent(projectToDelete.name)}`,
          { method: "DELETE" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Project deletion failed");
        }

        const deletedName = projectToDelete.name;

        if (activeProject === deletedName) {
          setActiveProject("");
          setActiveChatId(null);
        }

        setProjectToDelete(null);
        await loadProjects();

      } catch (error) {
        setProjectsError(error.message);
      } finally {
        setProjectDeleting(false);
      }
    }

    async function createProject(event) {
      event.preventDefault();

      const name = newProjectName.trim();

      if (!name) {
        setProjectsError("Enter a project name.");
        return;
      }

      if (projectCreating) return;

      try {
        setProjectCreating(true);
        setProjectsError("");

        const response = await fetch(`${API}/api/projects`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ name })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.detail || `Project creation failed (${response.status})`
          );
        }

        setNewProjectName("");
        setShowProjectInput(false);

        await loadProjects();

        setActiveProject(data.project?.name || data.name || name);
        setActiveChatId(null);
        setActivePage("chat");

      } catch (error) {
        setProjectsError(error.message);
      } finally {
        setProjectCreating(false);
      }
    }

      function deleteChat(chatId) {
        setChats((previous) =>
          previous.filter((chat) => chat.id !== chatId)
        );

        if (activeChatId === chatId) {
          setActiveChatId(null);
          setActivePage("chat");
        }
      }
    function renameChat(chat) {
      setChatDialogValue(chat.title || "");

      setChatDialog({
        type: "rename",
        chat
      });

      setOpenChatMenuId(null);
    }

    async function shareChat(chat) {
      const content = [
        `Conversation: ${chat.title}`,
        ...(chat.messages || []).map(
          (message) => `${message.role}: ${message.content}`
        )
      ].join("\n\n");

      try {
        await navigator.clipboard.writeText(content);
        setChatDialogMessage("Conversation copied to your clipboard.");
      } catch {
        setChatDialogMessage(
          "Unable to copy conversation. Check clipboard permissions."
        );
      }

      setChatDialog({ type: "success" });
      setOpenChatMenuId(null);
    }

    function toggleChatPin(chatId) {
      setPinnedChatIds((previous) =>
        previous.includes(chatId)
          ? previous.filter((id) => id !== chatId)
          : [...previous, chatId]
      );

      setOpenChatMenuId(null);
    }

    function toggleChatLock(chatId) {
      setLockedChatIds((previous) =>
        previous.includes(chatId)
          ? previous.filter((id) => id !== chatId)
          : [...previous, chatId]
      );

      setOpenChatMenuId(null);
    }

    function moveChatToProject(chat) {
      setChatDialogValue(chat.project || "");

      setChatDialog({
        type: "move",
        chat
      });

      setOpenChatMenuId(null);
    }

    function archiveChat(chatId) {
      setArchivedChatIds((previous) => [...previous, chatId]);

      if (activeChatId === chatId) {
        setActiveChatId(null);
      }

      setOpenChatMenuId(null);
    }

    function submitChatDialog(event) {
      event.preventDefault();

      if (!chatDialog) return;

      const value = chatDialogValue.trim();

      if (chatDialog.type === "rename") {
        if (!value) return;

        setChats((previous) =>
          previous.map((item) =>
            item.id === chatDialog.chat.id
              ? { ...item, title: value }
              : item
          )
        );
      }

      if (chatDialog.type === "move") {
        const projectNames = projects.map((project) =>
          typeof project === "string" ? project : project.name
        );

        if (value && !projectNames.includes(value)) return;

        setChats((previous) =>
          previous.map((item) =>
            item.id === chatDialog.chat.id
              ? { ...item, project: value }
              : item
          )
        );
      }

      setChatDialog(null);
      setChatDialogValue("");
    }

    function navigate(page) {
      setActivePage(page);
      setError("");

      if (window.innerWidth <= 700) {
        setSidebarOpen(false);
      }
    }

    function renderWelcome() {
      return (
        <div className="workspace-home">

          <div className="home-topline">
            <span>WORKSPACE</span>
            <span className="home-date">8BERRIES / 02</span>
          </div>

          <section className="home-intro">
            <p className="home-kicker">A PLACE TO GET THINGS DONE</p>

            <h1>
              What are you
              <br />
              working on<span>?</span>
            </h1>

            <p className="home-description">
              Your projects, ideas and development work,
              all in one place.
            </p>
          </section>

          <section className="home-section">
            <div className="home-section-heading">
              <h2>Get started</h2>
              <span>CHOOSE A STARTING POINT</span>
            </div>

            <div className="home-grid">

              <button
                className="home-card"
                onClick={() => navigate("projects")}
              >
                <span className="home-card-number">01</span>
                <div className="home-card-icon">▤</div>
                <strong>Your projects</strong>
                <small>Open and organize your work</small>
                <span className="home-card-arrow">↗</span>
              </button>

              <button
                className="home-card"
                onClick={() => setInput("Help me plan a new software project.")}
              >
                <span className="home-card-number">02</span>
                <div className="home-card-icon">⌘</div>
                <strong>Plan something new</strong>
                <small>Turn an idea into a clear plan</small>
                <span className="home-card-arrow">↗</span>
              </button>

              <button
                className="home-card"
                onClick={() => setInput("Review my code and identify potential issues.")}
              >
                <span className="home-card-number">03</span>
                <div className="home-card-icon">⌕</div>
                <strong>Review existing work</strong>
                <small>Inspect code and find improvements</small>
                <span className="home-card-arrow">↗</span>
              </button>

              <button
                className="home-card"
                onClick={() => navigate("agents")}
              >
                <span className="home-card-number">04</span>
                <div className="home-card-icon">◫</div>
                <strong>Your team</strong>
                <small>View your available assistants</small>
                <span className="home-card-arrow">↗</span>
              </button>

            </div>
          </section>

          <div className="home-bottom">
            <span>BUILT FOR THE WORK AHEAD</span>
            <span>8BERRIES 2.0</span>
          </div>

        </div>
      );
    }

    function renderWelcome() {
        return (
          <div className="welcome">
            <h1>
              What are we
              <br />
              <span>building today?</span>
            </h1>

            <p className="description">
              Design, develop, debug and manage software projects
              with your AI development team.
            </p>

            <div className="suggestions">
              <button onClick={() => setInput("Inspect my project and explain its architecture.")}>
                <strong>⌘ Explore project</strong>
                <small>Understand your codebase</small>
              </button>

              <button onClick={() => setInput("Help me plan a full-stack application.")}>
                <strong>◈ Plan application</strong>
                <small>Design your system</small>
              </button>

              <button onClick={() => setInput("Review my code for bugs and security issues.")}>
                <strong>✓ Review code</strong>
                <small>Find potential problems</small>
              </button>

              <button onClick={() => setActivePage("agents")}>
                <strong>✦ Explore agents</strong>
                <small>Meet your AI development team</small>
              </button>
            </div>
          </div>
        );
      }

    function renderMessages() {
      if (messages.length === 0) {
        return renderWelcome();
      }

      return (
        <div className="messages">
          {messages.map((message, index) => (
            <div
              className={`message ${message.role}`}
              key={index}
            >
              <div className="message-content">
  {message.image && (
    <div className="generated-image-card">

      <div className="generated-image-header">
        <div className="generated-image-title">
          <div className="generated-image-icon">✦</div>

          <div>
            <strong>Generated Image</strong>
            <small>Created with 8Berries AI</small>
          </div>
        </div>
  <button
    type="button"
    className="generated-image-download"
    title="Save generated image"
    onClick={() => saveGeneratedImage(message.image)}
  >
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 19h14" />
    </svg>
    <span>Save image</span>
  </button>
      </div>

      <div className="generated-image-preview">
        <img
          src={message.image}
          alt={message.imagePrompt || "Image generated by 8Berries"}
        />
      </div>

      {message.imagePrompt && (
        <div className="generated-image-description">
          <span>✧ IMAGE DESCRIPTION</span>
          <p>{message.imagePrompt}</p>
        </div>
      )}

      <div className="generated-image-footer">
        ✦ Generated by 8Berries
      </div>

    </div>
  )}
                <div className="message-text">
  {message.attachments?.map((attachment, attachmentIndex) => (
    <div
      className="sent-attachment"
      key={`${attachment.name}-${attachmentIndex}`}
    >
      {attachment.preview ? (
        <img
          src={attachment.preview}
          alt={attachment.name}
          className="sent-image-preview"
        />
      ) : (
        <div className="sent-file-icon">▤</div>
      )}

      <div className="sent-attachment-info">
        <strong>{attachment.name}</strong>
        <small>
          {(attachment.size / 1024).toFixed(1)} KB
        </small>
      </div>
    </div>
  ))}
      {message.role === "assistant" ? (
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            pre({ children }) {
              const child = children?.props;

              if (!child) return <pre>{children}</pre>;

              const language =
                child.className?.replace("language-", "") || "";

              const code = String(child.children || "").replace(/\n$/, "");

              return (
                <CodeBlock
                  language={language}
                  code={code}
                  onRun={runCode}
                />
              );
            }
          }}
        >
          {message.content || ""}
        </ReactMarkdown>
      ) : (
        message.content
      )}
    </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="loading">
              <span className="loading-dot" />
              <span className="loading-dot" />
              <span className="loading-dot" />
              <span>
    {isGeneratingImage ? "Creating your image..." : "Thinking..."}
  </span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      );
    }
      function renderMoreWorkspacePage() {
          if (activePage === "developer-console") {
        return <DeveloperConsole />;
      }
        if (activePage === "model-playground") {
        return <ModelPlayground />;
      }
      if (activePage === "workflow-lab") {
        return <WorkflowLab />;
      }
      if (activePage === "activity-center") {
        return <ActivityCenter />;
      }
        if (activePage === "analytics") {
      return <Analytics />;
    }
      const pages = {
        "prompt-studio": {
          eyebrow: "AI CREATION WORKSPACE",
          title: "Prompt Studio",
          description: "Create and refine prompts for your AI workflows.",
          icon: "✧",
          cards: [
            ["Prompt Builder", "Build structured prompts for different tasks."],
            ["Prompt Library", "Organize reusable prompt templates."],
            ["Prompt Testing", "Test and refine prompt instructions."]
          ]
        },
        "workflow-lab": {
          eyebrow: "AUTOMATION WORKSPACE",
          title: "Workflow Lab",
          description: "Plan and organize multi-step AI workflows.",
          icon: "⌘",
          cards: [
            ["Workflow Builder", "Design a sequence of workflow steps."],
            ["Agent Sequences", "Plan how agents collaborate on tasks."],
            ["Workflow Library", "Explore saved workflow designs."]
          ]
        },
        "model-playground": {
          eyebrow: "AI MODEL WORKSPACE",
          title: "Model Playground",
          description: "Explore and experiment with available AI models.",
          icon: "◈",
          cards: [
            ["Available Models", "View models supplied by your backend."],
            ["Model Selection", "Choose a model for your conversations."],
            ["Model Experiments", "Compare responses to the same prompt."]
          ]
        },
        analytics: {
          eyebrow: "WORKSPACE INSIGHTS",
          title: "Analytics",
          description: "Review the current workspace activity.",
          icon: "▥",
          cards: [
            ["Conversations", `${chats.length} conversations in this workspace.`],
            ["Projects", `${projects.length} projects in this workspace.`],
            ["AI Agents", `${agents.length} agents in your directory.`]
          ]
        },
        "developer-console": {
          eyebrow: "DEVELOPER TOOLS",
          title: "Developer Console",
          description: "Inspect the available development services.",
          icon: "⌁",
          cards: [
            ["Backend Status", "Check your FastAPI service connection."],
            ["Model Service", "Inspect the available AI model connection."],
            ["Integrations", "Manage connected development services."]
          ]
        },
        "activity-center": {
          eyebrow: "WORKSPACE HISTORY",
          title: "Activity Center",
          description: "Review recent conversations and workspace activity.",
          icon: "◷",
          cards: [
            ["Recent Conversations", `${chats.length} conversations available.`],
            ["Project Activity", `${projects.length} projects available.`],
            ["Agent Directory", `${agents.length} agents available.`]
          ]
        }
      };
    if (activePage === "prompt-studio") {
      return <PromptStudio model={model} />;
    }
      const page = pages[activePage];

      if (!page) return null;

      return (
        <section className="page-content more-workspace-page">

          <div className="page-heading">
            <div>
              <p className="eyebrow">{page.eyebrow}</p>
              <h1>{page.title}</h1>
              <p>{page.description}</p>
            </div>

            <div className="more-page-icon">{page.icon}</div>
          </div>

          <div className="more-workspace-grid">
            {page.cards.map(([title, description], index) => (
              <article className="more-workspace-card" key={title}>
                <span className="more-card-number">
                  0{index + 1}
                </span>

                <h3>{title}</h3>
                <p>{description}</p>

                {activePage === "developer-console" &&
                  index === 0 && (
                    <button
                      className="secondary-button"
                      onClick={() => navigate("integrations")}
                    >
                      Open integrations →
                    </button>
                  )}
                {activePage === "model-playground" &&
                  index === 0 && (
                    <button
                      className="secondary-button"
                      onClick={() => navigate("integrations")}
                    >
                      View models →
                    </button>
                  )}

                {activePage === "activity-center" &&
                  index === 0 && (
                    <button
                      className="secondary-button"
                      onClick={() => navigate("chat")}
                    >
                      Open workspace →
                    </button>
                  )}

                {activePage === "workflow-lab" &&
                  index === 1 && (
                    <button
                      className="secondary-button"
                      onClick={() => navigate("agents")}
                    >
                      Explore agents →
                    </button>
                  )}
              </article>
            ))}
          </div>

        </section>
      );
    }

      function renderAgentDirectory() {
        return (
          <section className="page-content">
            <div className="page-heading">
              <div>
                <p className="eyebrow">YOUR AI DEVELOPMENT TEAM</p>
                <h1>Agents</h1>
                <p>Manage, configure and create specialized AI agents.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => setShowAgentBuilder(true)}
              >
                + Create agent
              </button>
            </div>

            <div className="agent-grid">
              {agents.map((agent) => (
                <article className="agent-card" key={agent.id}>
                  <div className="agent-card-top">
                    <div className="agent-icon">{agent.icon}</div>

  <button
    className="icon-button"
    title={pinnedAgents.includes(agent.id) ? "Unpin agent" : "Pin agent"}
    onClick={() => {
      setPinnedAgents((previous) =>
        previous.includes(agent.id)
          ? previous.filter((id) => id !== agent.id)
          : [...previous, agent.id]
      );
    }}
  >
    {pinnedAgents.includes(agent.id) ? "★" : "☆"}
  </button>
                  </div>

                  <h3>{agent.name}</h3>
                  <p>{agent.description}</p>

                  <div className="agent-card-footer">
                    <span className="agent-status">
                      <span className="online-dot" />
                      {agent.status}
                    </span>

                    <button
                      className="secondary-button"
                      onClick={() => selectAgent(agent)}
                    >
                      Open chat
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      }


    function renderProjects() {
      const totalFiles = projects.reduce(
        (total, project) => total + (project.file_count || 0),
        0
      );

      const filteredProjects = projects.filter((project) =>
        project.name.toLowerCase().includes(projectSearch.toLowerCase())
      );

      return (
        <section className="page-content projects-page">
          <div className="page-heading">
            <div>
              <p className="eyebrow">WORKSPACE MANAGEMENT</p>
              <h1>Projects</h1>
              <p>Manage your actual development projects.</p>
            </div>

            <div className="project-heading-actions">
              <button
                className="secondary-button"
                onClick={loadProjects}
                disabled={projectsLoading}
              >
                ↻ Refresh
              </button>

              <button
                className="primary-button"
                onClick={() => setShowProjectInput(true)}
              >
                + New project
              </button>
            </div>
          </div>

          {projectsError && (
            <div className="error">{projectsError}</div>
          )}

          <div className="project-overview">
            <div className="project-overview-card">
              <span>TOTAL PROJECTS</span>
              <strong>{projects.length}</strong>
            </div>

            <div className="project-overview-card">
              <span>PROJECT FILES</span>
              <strong>{totalFiles}</strong>
            </div>

            <div className="project-overview-card">
              <span>WORKSPACE</span>
              <strong>{projectsLoading ? "Loading..." : "Connected"}</strong>
            </div>
          </div>

          <div className="project-list-heading">
            <div>
              <h2>Your workspace</h2>
              <span>{projects.length} actual project folders</span>
            </div>

            <input
              className="project-search"
              placeholder="Search projects..."
              value={projectSearch}
              onChange={(event) => setProjectSearch(event.target.value)}
            />
          </div>

          {projectsLoading ? (
            <div className="project-empty">
              Loading workspace projects...
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="project-empty">
              <div className="project-icon">▤</div>
              <h3>
                {projects.length === 0
                  ? "No projects found"
                  : "No matching projects"}
              </h3>
              <p>
                {projects.length === 0
                  ? "Create a project to add its folder to your workspace."
                  : "Try another project name."}
              </p>

              {projects.length === 0 && (
                <button
                  className="primary-button"
                  onClick={() => setShowProjectInput(true)}
                >
                  + Create your first project
                </button>
              )}
            </div>
          ) : (
          
    <div className="project-grid">
      {filteredProjects.map((project) => (
        <div
          className={`project-card ${
            activeProject === project.name ? "selected" : ""
          }`}
          key={project.path}
    onClick={() => openProject(project)}
        >
          <div className="project-card-top">
            <div className="project-icon">▤</div>

            <div className="project-card-actions">
              <span className="project-file-count">
                {project.file_count} files
              </span>

    <button
      type="button"
      className="project-delete-button"
      onClick={(event) => {
        event.stopPropagation();
        setProjectToDelete(project);
      }}
    >
      Delete
    </button>
            </div>
          </div>

          <strong>{project.name}</strong>

          <small>
            Last updated:{" "}
            {project.modified_at
              ? new Date(project.modified_at * 1000).toLocaleDateString()
              : "Unknown"}
          </small>

          <span className="project-open-link">
            Open project →
          </span>
        </div>
      ))}
    </div>
      )}
        </section>
      );
    }

    function renderProjectExplorer() {
      const projectChats = chats.filter(
        (chat) => chat.project === activeProject
      );

      const folders = projectFiles.filter(
        (item) => item.type === "folder"
      );

      const files = projectFiles.filter(
        (item) => item.type === "file"
      );

      const breadcrumbs = projectFolderPath
        ? projectFolderPath.split("/").filter(Boolean)
        : [];

      return (
        <section className="page-content project-explorer">

          <div className="project-explorer-heading">
            <div>
              <button
                className="secondary-button"
                onClick={() => {
                  setActivePage("projects");
                  setSelectedProjectFile(null);
                }}
              >
                ← Back to Projects
              </button>

              <p className="eyebrow">PROJECT WORKSPACE</p>

              <h1>📁 {activeProject}</h1>

              <p>Explore your project files, conversations and work.</p>
            </div>

            <button
              className="primary-button"
              onClick={() => {
                setActivePage("chat");
                setActiveChatId(null);
                createNewChat();
              }}
            >
              + New project chat
            </button>
          </div>

          <div className="project-explorer-tabs">
            <button
              className={projectExplorerTab === "files" ? "active" : ""}
              onClick={() => setProjectExplorerTab("files")}
            >
              <icon-placeholder />
              Files
            </button>

            <button
              className={projectExplorerTab === "conversations" ? "active" : ""}
              onClick={() => setProjectExplorerTab("conversations")}
            >
              Conversations ({projectChats.length})
            </button>
          </div>

          {projectExplorerTab === "files" && (
            <div className="project-file-workspace">

              <div className="project-file-toolbar">
                <div className="project-breadcrumbs">
                  <button onClick={() => goToProjectFolder("")}>
                    {activeProject}
                  </button>

                  {breadcrumbs.map((part, index) => {
                    const path = breadcrumbs.slice(0, index + 1).join("/");

                    return (
                      <span key={path}>
                        /{" "}
                        <button onClick={() => goToProjectFolder(path)}>
                          {part}
                        </button>
                      </span>
                    );
                  })}
                </div>

                <button
                  className="secondary-button"
                  onClick={() => loadProjectFiles(activeProject, projectFolderPath)}
                  disabled={projectFilesLoading}
                >
                  ↻ Refresh
                </button>
              </div>

              {projectFilesError && (
                <div className="error">{projectFilesError}</div>
              )}

              {projectFilesLoading ? (
                <div className="project-file-empty">
                  Loading project files...
                </div>
              ) : selectedProjectFile ? (
                <div className="project-code-preview">
                  <div className="project-code-header">
                    <span>▤ {selectedProjectFile.name}</span>

                    <button
                      className="secondary-button"
                      onClick={() => setSelectedProjectFile(null)}
                    >
                      ← Back to files
                    </button>
                  </div>

                  {projectFileLoading ? (
                    <p>Loading file...</p>
                  ) : (
                    <pre>
                      <code>{projectFileContent}</code>
                    </pre>
                  )}
                </div>
              ) : (
                <div className="project-file-list">

                  {folders.map((folder) => (
                    <button
                      className="project-file-row"
                      key={folder.path}
                      onClick={() => goToProjectFolder(folder.path)}
                    >
                      <span className="project-file-name">
                        <span className="project-file-icon">📁</span>
                        {folder.name}
                      </span>
                      <span className="project-file-type">Folder →</span>
                    </button>
                  ))}

                  {files.map((file) => (
                    <button
                      className="project-file-row"
                      key={file.path}
                      onClick={() => openProjectFile(file)}
                    >
                      <span className="project-file-name">
                        <span className="project-file-icon">📄</span>
                        {file.name}
                      </span>

                      <span className="project-file-type">
                        {file.size > 0
                          ? `${(file.size / 1024).toFixed(1)} KB`
                          : "File"}
                      </span>
                    </button>
                  ))}

                  {projectFiles.length === 0 && (
                    <div className="project-file-empty">
                      <div className="project-empty-icon">📂</div>
                      <h3>This folder is empty</h3>
                      <p>Add files to this project directory to see them here.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {projectExplorerTab === "conversations" && (
            <div className="project-conversation-list">
              <h2>Project conversations</h2>

              {projectChats.length === 0 ? (
                <div className="project-file-empty">
                  <h3>No conversations yet</h3>
                  <p>Start a project chat to build its conversation history.</p>

                  <button
                    className="primary-button"
                    onClick={() => {
                      setActivePage("chat");
                      setActiveChatId(null);
                      createNewChat();
                    }}
                  >
                    Start a conversation
                  </button>
                </div>
              ) : (
                projectChats.map((chat) => (
                  <button
                    className="project-chat-row"
                    key={chat.id}
                    onClick={() => openChat(chat)}
                  >
                    <span>💬</span>

                    <span className="project-chat-details">
                      <strong>{chat.title}</strong>
                      <small>
                        {chat.messages.length} messages ·{" "}
                        {chat.createdAt
                          ? new Date(chat.createdAt).toLocaleString()
                          : "Date unavailable"}
                      </small>
                    </span>

                    <span>Open →</span>
                  </button>
                ))
              )}
            </div>
          )}

        </section>
      );
    }

    function renderLibrary() {
      const codeCount = libraryFiles.filter(
        (file) => getLibraryFileType(file) === "code"
      ).length;

      const documentCount = libraryFiles.filter(
        (file) => getLibraryFileType(file) === "documents"
      ).length;

      return (
        <section className="page-content library-page">
          <div className="page-heading">
            <div>
              <p className="eyebrow">YOUR RESOURCES</p>
              <h1>Library</h1>
              <p>Manage your project files, code and generated resources.</p>
            </div>

            <button className="secondary-button" onClick={loadLibrary}>
              ↻ Refresh
            </button>
          </div>

          <div className="library-stats">
            <article className="library-stat">
              <span>ALL FILES</span>
              <strong>{libraryFiles.length}</strong>
            </article>

            <article className="library-stat">
              <span>CODE FILES</span>
              <strong>{codeCount}</strong>
            </article>

            <article className="library-stat">
              <span>DOCUMENTS</span>
              <strong>{documentCount}</strong>
            </article>
          </div>

          <div className="library-toolbar">
            <div className="library-search">
              <span>⌕</span>
              <input
                value={librarySearch}
                onChange={(event) => setLibrarySearch(event.target.value)}
                placeholder="Search files and resources..."
              />
              {librarySearch && (
                <button onClick={() => setLibrarySearch("")}>×</button>
              )}
            </div>

            <select
              value={libraryFilter}
              onChange={(event) => setLibraryFilter(event.target.value)}
            >
              <option value="all">All file types</option>
              <option value="code">Code</option>
              <option value="documents">Documents</option>
              <option value="data">Data</option>
              <option value="other">Other</option>
            </select>
          </div>

          {libraryError && (
            <div className="error">
              {libraryError}
              <button onClick={() => setLibraryError("")}>×</button>
            </div>
          )}

          <div className="library-content">
            <div className="library-files-panel">
              <div className="library-section-heading">
                <div>
                  <h2>Workspace resources</h2>
                  <p>{filteredLibraryFiles.length} files found</p>
                </div>
                <span className="library-workspace-label">WORKSPACE</span>
              </div>

              {libraryLoading ? (
                <div className="library-empty">
                  <div className="loading-dot" />
                  <p>Loading workspace files...</p>
                </div>
              ) : filteredLibraryFiles.length === 0 ? (
                <div className="library-empty">
                  <div className="empty-icon">▤</div>
                  <h3>No files found</h3>
                  <p>
                    {libraryFiles.length === 0
                      ? "Your workspace does not contain any visible files yet."
                      : "Try changing your search or file type filter."}
                  </p>
                </div>
              ) : (
                <div className="library-file-list">
                  {filteredLibraryFiles.map((file) => (
                    <article
                      className={`library-file-row ${
                        selectedLibraryFile?.path === file.path ? "selected" : ""
                      }`}
                      key={file.path}
                    >
                      <button
                        className="library-file-main"
                        onClick={() => previewLibraryFile(file)}
                      >
                        <span className="library-file-icon">
                          {getLibraryFileType(file) === "code"
                            ? "⌘"
                            : getLibraryFileType(file) === "documents"
                              ? "▤"
                              : getLibraryFileType(file) === "data"
                                ? "▦"
                                : "◇"}
                        </span>

                        <span className="library-file-details">
                          <strong>{file.name}</strong>
                          <small>{file.path}</small>
                        </span>
                      </button>

                      <span className="library-file-size">
                        {formatLibrarySize(file.size)}
                      </span>

                      <button
                        className="icon-button"
                        onClick={() => downloadLibraryFile(file)}
                        title="Download file"
                      >
                        ↓
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <aside className="library-preview-panel">
              {selectedLibraryFile ? (
                <>
                  <div className="library-preview-header">
                    <div>
                      <p className="eyebrow">FILE PREVIEW</p>
                      <h3>{selectedLibraryFile.name}</h3>
                    </div>

                    <button
                      className="icon-button"
                      onClick={() => {
                        setSelectedLibraryFile(null);
                        setLibraryPreview("");
                      }}
                    >
                      ×
                    </button>
                  </div>

                  <p className="library-preview-path">
                    {selectedLibraryFile.path}
                  </p>

                  {libraryPreviewLoading ? (
                    <p className="library-preview-message">Loading preview...</p>
                  ) : libraryPreview ? (
                    <pre className="library-code-preview">
                      <code>{libraryPreview}</code>
                    </pre>
                  ) : (
                    <div className="library-preview-message">
                      <p>Preview unavailable for this file.</p>
                      <button
                        className="secondary-button"
                        onClick={() => downloadLibraryFile(selectedLibraryFile)}
                      >
                        ↓ Download file
                      </button>
                    </div>
                  )}

                  <button
                    className="primary-button library-download-button"
                    onClick={() => downloadLibraryFile(selectedLibraryFile)}
                  >
                    ↓ Download resource
                  </button>
                </>
              ) : (
                <div className="library-preview-placeholder">
                  <div className="empty-icon">⌕</div>
                  <h3>Select a resource</h3>
                  <p>
                    Choose a file from your workspace to inspect its details
                    and preview its contents.
                  </p>
                </div>
              )}
              
            </aside>
          </div>
        </section>
      );
    }



    function renderScheduled() {
      const year = calendarDate.getFullYear();
      const month = calendarDate.getMonth();

      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      const monthName = calendarDate.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
      });

      const selectedTasks = getCalendarTasks(selectedDate);

      const calendarCells = [
        ...Array(firstDay).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
      ];

      while (calendarCells.length % 7 !== 0) {
        calendarCells.push(null);
      }

      return (
        <section className="page-content calendar-page">
          <div className="page-heading">
            <div>
              <p className="eyebrow">AUTOMATION CENTER</p>
              <h1>Schedule your agents</h1>
              <p>
                Plan, automate and manage your AI development tasks.
              </p>
            </div>

            <button
              className="primary-button schedule-create-button"
              onClick={openScheduleCreator}
            >
              + Schedule task
            </button>
          </div>

          {scheduleError && (
            <div className="error calendar-error">
              {scheduleError}
              <button onClick={() => setScheduleError("")}>×</button>
            </div>
          )}

          <div className="calendar-stats">
            <div className="calendar-stat">
              <span>ALL SCHEDULES</span>
              <strong>{schedules.length}</strong>
            </div>

            <div className="calendar-stat">
              <span>ACTIVE</span>
              <strong>{schedules.filter(t => t.status === "active").length}</strong>
            </div>

            <div className="calendar-stat">
              <span>PAUSED</span>
              <strong>{schedules.filter(t => t.status === "paused").length}</strong>
            </div>

            <div className="calendar-stat">
              <span>COMPLETED</span>
              <strong>{schedules.filter(t => t.status === "completed").length}</strong>
            </div>
          </div>

          <div className="calendar-layout">
            <div className="calendar-panel">
              <div className="calendar-toolbar">
                <div>
                  <h2>{monthName}</h2>
                  <p>Select a date to view its scheduled tasks</p>
                </div>

                <div className="calendar-navigation">
                  <button onClick={() => changeCalendarMonth(-1)}>‹</button>
                  <button
                    onClick={() => {
                      const today = new Date();
                      setCalendarDate(today);
                      setSelectedDate(formatLocalDate(today));
                    }}
                  >
                    Today
                  </button>
                  <button onClick={() => changeCalendarMonth(1)}>›</button>
                </div>
              </div>

              <div className="calendar-grid">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                  <div className="calendar-weekday" key={day}>
                    {day}
                  </div>
                ))}

                {calendarCells.map((day, index) => {
                  if (!day) {
                    return (
                      <div
                        className="calendar-cell empty"
                        key={`empty-${index}`}
                      />
                    );
                  }

                  const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

                  const dayTasks = getCalendarTasks(date);
                  const today = formatLocalDate(new Date()) === date;
                  const selected = selectedDate === date;

                  return (
                    <button
                      key={date}
                      className={`calendar-cell ${today ? "today" : ""} ${selected ? "selected" : ""}`}
                      onClick={() => setSelectedDate(date)}
                    >
                      <span className="calendar-day-number">{day}</span>

                      <div className="calendar-dots">
                        {dayTasks.slice(0, 3).map((task, i) => (
                          <span
                            key={`${task.id}-${i}`}
                            className={`calendar-dot ${task.status}`}
                            title={task.name}
                          />
                        ))}
                      </div>

                      {dayTasks.length > 0 && (
                        <small>{dayTasks.length} task{dayTasks.length > 1 ? "s" : ""}</small>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="calendar-legend">
                <span><i className="legend-dot active" /> Active</span>
                <span><i className="legend-dot paused" /> Paused</span>
                <span><i className="legend-dot completed" /> Completed</span>
              </div>
            </div>

            <aside className="agenda-panel">
              <div className="agenda-header">
                <div>
                  <p className="eyebrow">DAILY AGENDA</p>
                  <h2>
                    {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "long" }
                    )}
                  </h2>
                </div>

                <button
                  className="icon-button"
                  onClick={openScheduleCreator}
                  title="Schedule task for selected date"
                >
                  +
                </button>
              </div>

              {scheduleLoading ? (
                <p className="agenda-empty">Loading schedules...</p>
              ) : selectedTasks.length === 0 ? (
                <div className="agenda-empty">
                  <div className="empty-icon">◷</div>
                  <strong>No tasks on this date</strong>
                  <p>Create a task and it will appear here.</p>
                  <button
                    className="secondary-button"
                    onClick={openScheduleCreator}
                  >
                    Schedule for this day
                  </button>
                </div>
              ) : (
                <div className="agenda-list">
                  {selectedTasks.map(task => (
                    <article className="agenda-task" key={task.id}>
                      <div className="agenda-task-indicator" />

                      <div className="agenda-task-content">
                        <strong>{task.name}</strong>
                        <p>{task.schedule_type} · {task.model}</p>

                        <span className={`task-status ${task.status}`}>
                          {task.status}
                        </span>

                        <div className="agenda-actions">
                          <button onClick={() => editSchedule(task)}>
                            Edit
                          </button>

                          {task.status !== "completed" && (
                            <button onClick={() => changeScheduleStatus(task)}>
                              {task.status === "active" ? "Pause" : "Resume"}
                            </button>
                          )}

                          <button
                            className="delete-action"
                            onClick={() => deleteSchedule(task.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </aside>
          </div>

          <div className="all-schedules">
            <div className="all-schedules-header">
              <div>
                <h2>All scheduled tasks</h2>
                <p>Your saved automation rules</p>
              </div>

              <button
                className="secondary-button"
                onClick={loadSchedules}
              >
                ↻ Refresh
              </button>
            </div>

            {schedules.length === 0 ? (
              <p className="all-schedules-empty">
                No schedules have been created yet.
              </p>
            ) : (
              <div className="schedule-table">
                {schedules.map(task => (
                  <div className="schedule-row" key={task.id}>
                    <div className="schedule-task-icon">✦</div>

                    <div className="schedule-task-info">
                      <strong>{task.name}</strong>
                      <span>
                        {task.schedule_type} · {task.model}
                      </span>
                    </div>

                    <span className={`task-status ${task.status}`}>
                      {task.status}
                    </span>

                    <button
                      className="secondary-button"
                      onClick={() => editSchedule(task)}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }
  function renderIntegrations() {
    return <Integrations />;
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthError("");

    const email = authForm.email.trim().toLowerCase();
    const password = authForm.password;

    if (!email || !password) {
      setAuthError("Enter your email and password.");
      return;
    }

    if (authMode === "signup" && !authForm.name.trim()) {
      setAuthError("Enter your name.");
      return;
    }

    setAuthLoading(true);

    try {
      let result;

      if (authMode === "signup") {
        result = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: authForm.name.trim()
            }
          }
        });
      } else {
        result = await supabase.auth.signInWithPassword({
          email,
          password
        });
      }

      if (result.error) {
        throw result.error;
      }

      if (authMode === "signup" && !result.data.session) {
        setAuthError(
          "Account created. Check your email to confirm your account before logging in."
        );
        setAuthForm({ name: "", email, password: "" });
        return;
      }

      setAuthUser(result.data.user);
      setActivePage("chat");
      setAuthForm({ name: "", email: "", password: "" });

    } catch (error) {
      setAuthError(error.message || "Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  }


  async function logoutAccount() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      setAuthError(error.message);
      return;
    }

    setAuthUser(null);
    setShowAccountMenu(false);
    setActivePage("chat");
  }


    return (
      <div className={`app ${sidebarOpen ? "mobile-sidebar-open" : "sidebar-collapsed"}`}>
        {showSplash && (
    <SplashScreen
      onComplete={() => setShowSplash(false)}
    />
  )}
        {sidebarOpen && window.innerWidth <= 700 && (
          <div
            className="mobile-sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
          />
        )}
    {sidebarOpen && window.innerWidth <= 700 && (
      <div
        className="mobile-sidebar-backdrop"
        onClick={() => setSidebarOpen(false)}
      />
    )}
        <aside className={`sidebar ${sidebarOpen ? "expanded" : "collapsed-rail"}`}>
      {sidebarOpen ? (
        <>
            <div className="brand">
  <div className="auth-brand sidebar-brand">

    <img
      src="/8berries-logo.png"
      alt="8Berries Logo"
      className="brand-logo"
    />

    <div className="brand-text">
      <h2>8Berries <span>2.0</span></h2>
      <small>AI DEVELOPMENT WORKSPACE</small>
    </div>

              <button
                className="icon-button sidebar-toggle"
                onClick={() => setSidebarOpen(false)}
                title="Collapse sidebar"
              >
                ‹
              </button>
            </div>
            </div>

            <button
              className="new-chat"
              onClick={() => createNewChat()}
            >
              <span>✎</span>
              New chat
            </button>

            <nav className="sidebar-navigation">
              <button
                className={`side-item ${activePage === "scheduled" ? "active" : ""}`}
                onClick={() => navigate("scheduled")}
              >
                <span>◷</span> Scheduled
              </button>

              <button
                className={`side-item ${activePage === "library" ? "active" : ""}`}
                onClick={() => navigate("library")}
              >
                <span>▤</span> Library
              </button>

              <button
                className={`side-item ${activePage === "integrations" ? "active" : ""}`}
                onClick={() => navigate("integrations")}
              >
                <span>⌘</span> Integrations
              </button>

              <button
                className={`side-item ${activePage === "projects" ? "active" : ""}`}
                onClick={() => navigate("projects")}
              >
                <span>▦</span> Projects
                  </button>
                  

    <button
      type="button"
      className={`side-item more-menu-button ${
        showMoreMenu ? "active" : ""
      }`}
      onClick={() => setShowMoreMenu(previous => !previous)}
      aria-expanded={showMoreMenu}
    >
      <span>•••</span>
      <span>More</span>

      <span className={`more-chevron ${
        showMoreMenu ? "expanded" : ""
      }`}>
        ⌄
      </span>
    </button>

    {showMoreMenu && (
      <div className="more-submenu">
        {[
          ["prompt-studio", "✧", "Prompt Studio"],
          ["workflow-lab", "⌘", "Workflow Lab"],
          ["model-playground", "◈", "Model Playground"],
          ["analytics", "▥", "Analytics"],
          ["developer-console", "⌁", "Developer Console"],
          ["activity-center", "◷", "Activity Center"]
        ].map(([page, icon, label]) => (
          <button
            type="button"
            key={page}
            className={`side-item more-page-item ${
              activePage === page ? "active" : ""
            }`}
            onClick={() => navigate(page)}
          >
            <span>{icon}</span>
            <span>{t(label)}</span>
          </button>
        ))}
      </div>
    )}


            </nav>

            <div className="sidebar-section">
              <div className="section-heading">
                <span>PROJECTS</span>

                <button
                  className="tiny-icon-button"
                  onClick={() => setShowProjectInput(true)}
                  title="Create project"
                >
                  +
                </button>
              </div>



    {projects.filter(
      (project) =>
        project &&
        typeof project.name === "string" &&
        project.name.trim() &&
        project.name.trim().toLowerCase() !== "new chat"
    ).map((project) => (
      <button
        key={project.path || project.name}
        className={`side-item project-side-item ${
          activeProject === project.name ? "active" : ""
        }`}
      onClick={() => {
    openProject(project);

    if (window.innerWidth <= 700) {
      setSidebarOpen(false);
    }
  }}
      >
        <span>▤</span>
        <span className="sidebar-item-name">{project.name}</span>
      </button>
    ))}

    {projects.filter(
      (project) =>
        project &&
        typeof project.name === "string" &&
        project.name.trim() &&
        project.name.trim().toLowerCase() !== "new chat"
    ).length === 0 && (
      <p className="sidebar-empty">
        No projects yet. Create your first project.
      </p>
    )}

    <div className="sidebar-section chat-history">
      <div className="section-heading">
        <span>RECENT CHATS</span>
      </div>

      {chats.filter(
    (chat) =>
      Array.isArray(chat.messages) &&
      chat.messages.length > 0 &&
      !archivedChatIds.includes(chat.id)
  ).length === 0 ? (
        <p className="sidebar-empty">
          Your conversations will appear here.
        </p>
      ) : (
  chats
    .filter(
      (chat) =>
        Array.isArray(chat.messages) &&
        chat.messages.length > 0 &&
        !archivedChatIds.includes(chat.id)
    )
          .sort(
            (a, b) =>
              Number(pinnedChatIds.includes(b.id)) -
              Number(pinnedChatIds.includes(a.id))
          )
          .map((chat) => (
            <div
              className={`history-item ${
                activeChatId === chat.id ? "active" : ""
              } ${openChatMenuId === chat.id ? "menu-open" : ""}`}
              key={chat.id}
            >
              <button
                className="history-chat-title"
                onClick={() => {
                  openChat(chat);
                  setOpenChatMenuId(null);
                }}
              >
                <span className="history-title-text">
                  {pinnedChatIds.includes(chat.id) ? "📌 " : ""}
                  {chat.title}
                </span>
              </button>

              <button
                className="history-menu-trigger"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpenChatMenuId(
                    openChatMenuId === chat.id ? null : chat.id
                  );
                }}
                title="Conversation options"
                aria-label="Conversation options"
              >
                ⋯
              </button>

              {openChatMenuId === chat.id && (
                <>
                  <div
                    className="history-menu-backdrop"
                    onClick={() => setOpenChatMenuId(null)}
                  />

                  
    <div className="history-context-menu">
      <div className="context-menu-group">
        <button
          onClick={() => toggleChatPin(chat.id)}
          className={pinnedChatIds.includes(chat.id) ? "selected" : ""}
        >
          <span className="menu-icon">⌖</span>
          <span>{pinnedChatIds.includes(chat.id) ? "Unpin conversation" : "Pin conversation"}</span>
          <small>P</small>
        </button>

        <button onClick={() => renameChat(chat)}>
          <span className="menu-icon">✎</span>
          <span>Rename</span>
          <small>R</small>
        </button>

        <button onClick={() => shareChat(chat)}>
          <span className="menu-icon">↗</span>
          <span>Copy conversation</span>
          <small>↗</small>
        </button>
      </div>

      <div className="context-menu-divider" />

      <div className="context-menu-group">
        <button
          onClick={() => toggleChatLock(chat.id)}
          className={lockedChatIds.includes(chat.id) ? "selected" : ""}
        >
          <span className="menu-icon">♙</span>
          <span>{lockedChatIds.includes(chat.id) ? "Unlock conversation" : "Lock conversation"}</span>
        </button>

        <button onClick={() => moveChatToProject(chat)}>
          <span className="menu-icon">▱</span>
          <span>Move to project</span>
          <small>›</small>
        </button>

        <button onClick={() => archiveChat(chat.id)}>
          <span className="menu-icon">▣</span>
          <span>Archive</span>
          <small>A</small>
        </button>
      </div>

      <div className="context-menu-divider" />

      <div className="context-menu-group">
        <button
          className="danger-action"
          onClick={() => {
            setOpenChatMenuId(null);
            deleteChat(chat.id);
          }}
        >
          <span className="menu-icon">♜</span>
          <span>Delete conversation</span>
          <small>⌫</small>
        </button>
      </div>
    </div>
                </>
              )}
            </div>
          ))
      )}
    </div>
    </div>


    <div className="sidebar-footer account-footer">

      <button
        type="button"
        className="sidebar-settings-button"
        onClick={() => setShowAccountSettings(true)}
      >
        <span>⚙</span>
        Settings
      </button>

      {!authUser ? (
        <div className="auth-footer-actions">
          <button
            className="login-sidebar-button"
            onClick={() => {
              setAuthMode("login");
              setAuthError("");
              setActivePage("auth");
            }}
          >
            Log in
          </button>

          <button
            className="signup-sidebar-button"
            onClick={() => {
              setAuthMode("signup");
              setAuthError("");
              setActivePage("auth");
            }}
          >
            Sign up
          </button>
        </div>
      ) : (
        <>
          <button
            className="account-profile"
            onClick={() => setShowAccountMenu(!showAccountMenu)}
          >
            <div className="account-avatar">
              {(authUser.name || authUser.email || "U")
                .charAt(0).toUpperCase()}
            </div>

            <div className="account-details">
              <strong>{authUser.name || "Account"}</strong>
              <span>{authUser.email}</span>
            </div>

            <span className="account-chevron">⌃</span>
          </button>

          {showAccountMenu && (
            <div className="account-menu">
              <div className="account-menu-header">
                <div className="account-avatar">
                  {(authUser.name || "U").charAt(0).toUpperCase()}
                </div>
                <div>
                  <strong>{authUser.name || "Account"}</strong>
                  <span>{authUser.email}</span>
                </div>
              </div>

              <div className="account-menu-divider" />

              <button onClick={() => {
                setShowAccountMenu(false);
                setShowAccountSettings(true);
              }}>
                ⚙ Account settings
              </button>

              <button onClick={logoutAccount}>
                ↪ Log out
              </button>
            </div>
          )}
        </>
      )}
    </div>
        </>
      ) : (
        <div className="sidebar-icon-rail">

    <button
      className="rail-logo"
      onClick={() => setSidebarOpen(true)}
      title="Open 8Berries sidebar"
    >
      <img
        src="/8berries-logo.png"
        alt="8Berries"
      />
    </button>

          <button
            className={`rail-button ${activePage === "scheduled" ? "active" : ""}`}
            onClick={() => createNewChat()}
            title="New chat"
          >
            ✎
          </button>

          <button
            className={`rail-button ${activePage === "scheduled" ? "active" : ""}`}
            onClick={() => navigate("scheduled")}
            title="Scheduled"
          >
            ◷
          </button>

          <button
            className={`rail-button ${activePage === "scheduled" ? "active" : ""}`}
            onClick={() => navigate("library")}
            title="Library"
          >
            ▤
          </button>

          <button
            className={`rail-button ${activePage === "scheduled" ? "active" : ""}`}
            onClick={() => navigate("integrations")}
            title="Integrations"
          >
            ⌘
          </button>

          <button
            className={`rail-button ${activePage === "scheduled" ? "active" : ""}`}
            onClick={() => navigate("agents")}
            title="Agents"
          >
            ✦
          </button>

          <button
            className={`rail-button ${activePage === "scheduled" ? "active" : ""}`}
            onClick={() => navigate("projects")}
            title="Projects"
          >
            ▦
          </button>

          <div className="rail-spacer" />

  <button
    className="rail-account"
    onClick={() => setShowAccountMenu(!showAccountMenu)}
    title="Account"
  >
    <div className="account-avatar">
      <img
        src="/8berries-logo.png"
        alt="8Berries"
        className="account-logo"
      />
    </div>
  </button>

        </div>
      )}
    </aside>

  {showAccountMenu && (
    <div className="rail-account-menu">

      {authUser ? (
        <>
          <div className="rail-account-menu-title">
            {authUser.name || "My Account"}
          </div>

          <button
            onClick={() => {
              setShowAccountMenu(false);
              setShowAccountSettings(true);
            }}
          >
            ⚙ Go to account
          </button>

          <button onClick={() => {
            setShowAccountMenu(false);
            logoutAccount();
          }}>
            ↪ Log out
          </button>
        </>
      ) : (
        <>
          <div className="rail-account-menu-title">
            Welcome to 8Berries
          </div>

          <button onClick={() => {
            setShowAccountMenu(false);
            setAuthMode("login");
            setAuthError("");
            setActivePage("auth");
          }}>
            Log in
          </button>

          <button onClick={() => {
            setShowAccountMenu(false);
            setAuthMode("signup");
            setAuthError("");
            setActivePage("auth");
          }}>
            Sign up
          </button>
        </>
      )}

    </div>
  )}

    <main className="main">
            
    <div className="live-background" aria-hidden="true">
      <div className="light-beam beam-one" />
      <div className="light-beam beam-two" />
      <div className="light-beam beam-three" />

      <div className="glow glow-one" />
      <div className="glow glow-two" />

      {Array.from({ length: 35 }, (_, i) => (
        <span
          key={i}
          className="live-particle"
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            animationDelay: `${-(i % 12) * 1.7}s`,
            animationDuration: `${9 + (i % 9)}s`
          }}
        />
      ))}
    </div>

    <button
      type="button"
      className="mobile-menu-button"
      onClick={() => setSidebarOpen(true)}
      aria-label="Open navigation menu"
      aria-expanded={sidebarOpen}
    >
      ☰
    </button>

          <header className="topbar">
            <button
      type="button"
      className="mobile-menu-button"
      onClick={() => setSidebarOpen(true)}
      aria-label="Open navigation"
    >
      ☰
    </button>
      <div className="topbar-title">
        {activePage === "chat" && (
          <>
            <span className="topbar-agent-icon">{activeAgent.icon}</span>
            <span>{activeAgent.name}</span>
            <span className="topbar-divider">/</span>
            <span className="topbar-subtitle">
              {activeProject || "Workspace"}
            </span>
          </>
        )}
      </div>

      <div className="topbar-right">

        <div className="topbar-connection">
          <span className={`connection-dot ${connectionStatus}`} />
          {connectionStatus === "connected"
            ? "Connected"
            : connectionStatus === "checking"
              ? "Connecting"
              : "Offline"}
        </div>
        <button
          className="topbar-new"
          onClick={() => createNewChat()}
        >
          <span>+</span> New chat
        </button>

      </div>
    </header>


            {activePage === "chat" && (
              <>
                <section className="chat-area">
                  {renderMessages()}
                </section>

    <footer className="composer-area">
      {error && (
        <div className="error">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

                  <div className="chatgpt-composer" ref={plusMenuRef}>

    {fileError && (
      <div className="attachment-error">
        {fileError}
        <button
          type="button"
          onClick={() => setFileError("")}
        >
          ×
        </button>
      </div>
    )}

    {/* Photo picker */}
    <input
      ref={photoInputRef}
      type="file"
      accept="image/*"
      multiple
      hidden
      onChange={(event) => {
        handleFileSelection(event);
        event.target.value = "";
      }}
    />

    {/* Camera capture */}
    <input
      ref={cameraInputRef}
      type="file"
      accept="image/*"
      capture="environment"
      hidden
      onChange={(event) => {
        handleFileSelection(event);
        event.target.value = "";
      }}
    />

    <input
      ref={attachmentInputRef}
      type="file"
      multiple
      hidden
      accept="image/png,image/jpeg,image/webp,.pdf,.docx,.txt,.csv,.xlsx,.xls,.pptx,.md,.json,.py,.js,.jsx,.ts,.tsx,.html,.css,.sql"
      onChange={(event) => {
        handleFileSelection(event);
        setShowPlusMenu(false);
      }}
      />
                    {showPlusMenu && (
                      <div className="plus-menu">
        <button onClick={() => {
          attachmentInputRef.current?.click();
          setShowPlusMenu(false);
        }}>
          <span>📎</span>
          <strong>Add photos & files</strong>
          <small>Upload from computer</small>
        </button>

        <button onClick={() => {
          navigate("library");
          setShowPlusMenu(false);
        }}>
          <span>📁</span>
          <strong>Add from library</strong>
          <small>Browse and search your files</small>
        </button>

        <button onClick={() => {
          setInput("Create an image: ");
          setShowPlusMenu(false);
        }}>
          <span>🖼️</span>
          <strong>Create image</strong>
          <small>Visualize anything</small>
        </button>

        <button onClick={() => {
          setInput("Use my browser tabs as context: ");
          setShowPlusMenu(false);
        }}>
          <span>🌐</span>
          <strong>Add browser tabs</strong>
          <small>Connect browser context</small>
        </button>

        <button onClick={() => {
          setInput("Search the web: ");
          setShowPlusMenu(false);
        }}>
          <span>🌍</span>
          <strong>Web search</strong>
          <small>Find real-time news and info</small>
        </button>

        <button onClick={() => {
          setInput("Research this topic in depth: ");
          setShowPlusMenu(false);
        }}>
          <span>🔭</span>
          <strong>Deep research</strong>
          <small>Get a detailed report</small>
        </button>

        <button onClick={() => {
          setInput("Create a sketch: ");
          setShowPlusMenu(false);
        }}>
          <span>〰️</span>
          <strong>Sketch</strong>
          <small>Draw and attach an image</small>
        </button>

        <button onClick={() => {
          setThinkMode(!thinkMode);
          setShowPlusMenu(false);
        }}>
          <span>◉</span>
          <strong>Thinking</strong>
          <small>For detailed answers</small>
        </button>

        <button onClick={() => {
          navigate("integrations");
          setShowPlusMenu(false);
        }}>
          <span>🎙️</span>
          <strong>ElevenLabs</strong>
          <small>Voice agents and media</small>
        </button>

        <button onClick={() => {
          navigate("integrations");
          setShowPlusMenu(false);
        }}>
          <span>🎨</span>
          <strong>Canva</strong>
          <small>Create, review, edit designs</small>
        </button>
      </div>
                    )}
                    {fileError && (
      <div className="attachment-error">
        {fileError}
        <button onClick={() => setFileError("")}>×</button>
      </div>
    )}

    {selectedFiles.length > 0 && (
                      <div className="attachment-preview-list">
                        
        {selectedFiles.map((file, index) => (
          <div className="attachment-preview" key={`${file.name}-${index}`}>
            {file.type.startsWith("image/") ? (
              <img src={URL.createObjectURL(file)} alt={file.name} />
            ) : (
              <span className="attachment-file-icon">▤</span>
            )}

            <div className="attachment-file-info">
              <strong>{file.name}</strong>
              <small>{(file.size / 1024).toFixed(1)} KB</small>
            </div>

            <button
              type="button"
              onClick={() => removeSelectedFile(index)}
              title="Remove file"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    )}
  <textarea
    ref={textareaRef}
    value={input}
    onChange={(event) => setInput(event.target.value)}
    onPaste={(event) => {
      const items = Array.from(event.clipboardData?.items || []);

      const pastedImages = items
        .filter((item) => item.type.startsWith("image/"))
        .map((item) => item.getAsFile())
        .filter(Boolean);

      if (pastedImages.length === 0) return;

      event.preventDefault();

  const maxSize = 15 * 1024 * 1024;

      const validImages = pastedImages
        .filter((file) => file.size <= maxSize)
        .map((file, index) => {
          const extension = file.type.split("/")[1] || "png";

          return new File(
            [file],
            `pasted-image-${Date.now()}-${index}.${extension}`,
            { type: file.type }
          );
        });

      if (validImages.length !== pastedImages.length) {
        setFileError("An image exceeds the 15 MB limit.");
      } else {
        setFileError("");
      }

      setSelectedFiles((previous) => [
        ...previous,
        ...validImages
      ]);
    }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              sendMessage();
            }
          }}
          placeholder={`Message ${activeAgent.name}...`}
          rows={1}
        />

        <div className="composer-toolbar">
          <button
      className="composer-plus"
      title="Add attachments and tools"
      onClick={() => setShowPlusMenu(!showPlusMenu)}
    >
      +
    </button>

    {/* PHOTO BUTTON */}
    <button
      type="button"
      className="composer-media-button"
      title="Add photo"
      onClick={() => photoInputRef.current?.click()}
    >
      <svg viewBox="0 0 24 24" width="23" height="23"
        fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    </button>

    {/* CAMERA BUTTON */}
    <button
      type="button"
      className="composer-media-button"
      title="Take a photo"
      onClick={() => cameraInputRef.current?.click()}
    >
      <svg viewBox="0 0 24 24" width="23" height="23"
        fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 4h-4L8 7H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
        <circle cx="12" cy="14" r="3.5" />
      </svg>
    </button>


    <button
      type="button"
      className={`composer-mic ${isListening ? "active" : ""}`}
      title={isListening ? "Stop voice input" : "Start voice input"}
      onClick={() => setVoiceAssistantOpen(true)}
    >
      <svg viewBox="0 0 24 24" width="24" height="24"
        fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="2" width="6" height="13" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0" />
        <path d="M12 18v4M8 22h8" />
      </svg>
    </button>

    <button
      type="button"
      className={`composer-voice ${isSpeaking ? "active" : ""}`}
      title={isSpeaking ? "Stop voice playback" : "Read latest response aloud"}
      onClick={toggleVoicePlayback}
    >
      <svg viewBox="0 0 24 24" width="27" height="27"
        fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round">
        <path d="M3 10v4M7 6v12M11 3v18M15 6v12M19 9v6M23 10v4" />
      </svg>
    </button>

    <button
      type="button"
      className={`composer-send ${loading ? "stop-button" : ""}`}
      onClick={loading ? stopGeneration : sendMessage}
      disabled={!loading && !input.trim() && selectedFiles.length === 0}
      title={loading ? "Stop generating" : "Send message"}
    >
      {loading ? (
        <svg viewBox="0 0 24 24" width="20" height="20">
          <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="22" height="22"
          fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      )}
    </button>

        </div>
      </div>

      <p className="footer-note">
        8Berriescan make mistakes. Review generated code before running it.
      </p>
    </footer>
              </>
            )}

    {activePage === "auth" && (
      <section className="auth-page">
        <div className="auth-card">

          <div className="auth-brand">
            <img
      src="/8berries-logo.png"
      alt="8Berries logo"
      className="brand-logo"
    />
            <span>8Berries <strong>2.0</strong></span>
          </div>

          <p className="eyebrow">YOUR AI DEVELOPMENT WORKSPACE</p>

          <h1>
            {authMode === "login"
              ? "Welcome back"
              : "Create your account"}
          </h1>

          <p className="auth-description">
            {authMode === "login"
              ? "Log in to continue with your AI development workspace."
              : "Create your account and start building with 8Berries."}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={authMode === "login" ? "active" : ""}
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
              }}
            >
              Log in
            </button>

            <button
              type="button"
              className={authMode === "signup" ? "active" : ""}
              onClick={() => {
                setAuthMode("signup");
                setAuthError("");
              }}
            >
              Sign up
            </button>
          </div>

          <form onSubmit={handleAuthSubmit}>

            {authMode === "signup" && (
              <label>
                Full name
                <input
                  type="text"
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({
                      ...authForm,
                      name: e.target.value
                    })
                  }
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({
                    ...authForm,
                    email: e.target.value
                  })
                }
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({
                    ...authForm,
                    password: e.target.value
                  })
                }
                placeholder="Enter your password"
                minLength={8}
                autoComplete={
                  authMode === "login"
                    ? "current-password"
                    : "new-password"
                }
                required
              />
            </label>

            {authError && (
              <div className="auth-error">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={authLoading}
            >
              {authLoading
                ? "Please wait..."
                : authMode === "login"
                  ? "Log in to 8Berries"
                  : "Create account"}
            </button>

          </form>

          <p className="auth-switch">
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setAuthMode(
                  authMode === "login" ? "signup" : "login"
                );
                setAuthError("");
              }}
            >
              {authMode === "login" ? "Sign up" : "Log in"}
            </button>
          </p>

          <button
            className="auth-back"
            onClick={() => setActivePage("chat")}
          >
            ← Back to workspace
          </button>

        </div>
      </section>
    )}
    {[
      "prompt-studio",
      "workflow-lab",
      "model-playground",
      "analytics",
      "developer-console",
      "activity-center"
    ].includes(activePage) && renderMoreWorkspacePage()}
            {activePage === "agents" && renderAgentDirectory()}
            {activePage === "projects" && renderProjects()}
            {activePage === "library" && renderLibrary()}
            {activePage === "scheduled" && renderScheduled()}
            {activePage === "integrations" && renderIntegrations()}
            {activePage === "project" && renderProjectExplorer()}
          </main>


    {showAccountSettings && (
      <div
        className="settings-overlay"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            setShowAccountSettings(false);
          }
        }}
      >
        <div className="settings-window">

          {/* SETTINGS HEADER */}
          <div className="settings-header">
            <div>
              <p className="eyebrow">8BERRIES 2.0</p>
              <h2>Settings</h2>
            </div>

            <button
              className="settings-close"
              onClick={() => setShowAccountSettings(false)}
            >
              ×
            </button>
          </div>

          <div className="settings-layout">

            {/* LEFT NAVIGATION */}
            <aside className="settings-sidebar">

              {[
                ["general", "⚙", "General"],
                ["personalization", "✦", "Personalization"],
                ["appearance", "◐", "Appearance"],
                ["notifications", "♢", "Notifications"],
                ["data", "▤", "Data controls"],
                ["privacy", "♧", "Privacy"],
                ["about", "ⓘ", "About"]
  ].map(([id, icon, label]) => (
    <button
      key={id}
      className={`settings-nav-item ${
        settingsTab === id ? "active" : ""
      }`}
      onClick={() => setSettingsTab(id)}
    >
      <span>{icon}</span>
      {t(label)}
    </button>
  ))}

              {authUser && (
                <div className="settings-user">
                  <div className="account-avatar">
                    {(authUser.name || "U").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <strong>{authUser.name || "Account"}</strong>
                    <small>{authUser.email}</small>
                  </div>
                </div>
              )}

            </aside>

            {/* SETTINGS CONTENT */}
            <main className="settings-content">

              {settingsTab === "general" && (
                <>
                  <h2>General</h2>
                  <p className="settings-description">
                    Manage your basic application preferences.
                  </p>

                  <div className="settings-row">
                    <div>
                      <strong>Language</strong>
                      <p>Choose your interface language.</p>
                    </div>

                    <select
                      value={appSettings.language}
                      onChange={(e) =>
                        updateAppSetting("language", e.target.value)
                      }
                    >
                      <option>English</option>
                      <option>Hindi</option>
                      <option>Kannada</option>
                      <option>Spanish</option>
                      <option>French</option>
                    </select>
                  </div>

                  <div className="settings-row">
                    <div>
                      <strong>Theme</strong>
                      <p>Choose your preferred appearance.</p>
                    </div>

                    <select
                      value={appSettings.theme}
                      onChange={(e) =>
                        updateAppSetting("theme", e.target.value)
                      }
                    >
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                      <option value="system">System</option>
                    </select>
                  </div>
                </>
              )}

              {settingsTab === "personalization" && (
                <>
                  <h2>Personalization</h2>
                  <p className="settings-description">
                    Customize how 8Berries responds to you.
                  </p>

                  <div className="settings-row">
                    <div>
                      <strong>Response style</strong>
                      <p>Choose the default answer style.</p>
                    </div>

                    <select
                      value={appSettings.responseStyle}
                      onChange={(e) =>
                        updateAppSetting("responseStyle", e.target.value)
                      }
                    >
                      <option value="concise">Concise</option>
                      <option value="balanced">Balanced</option>
                      <option value="detailed">Detailed</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <strong>Custom instructions</strong>
                    <p>
                      Tell 8Berries how you want it to respond.
                    </p>

                    <textarea
                      value={appSettings.customInstructions}
                      onChange={(e) =>
                        updateAppSetting(
                          "customInstructions",
                          e.target.value
                        )
                      }
                      placeholder="Example: Explain technical topics step by step..."
                      rows={5}
                    />
                  </div>
                </>
              )}

              {settingsTab === "appearance" && (
                <>
                  <h2>Appearance</h2>
                  <p className="settings-description">
                    Adjust the visual interface.
                  </p>

                  <div className="settings-row">
                    <div>
                      <strong>Accent colour</strong>
                      <p>Choose your interface highlight colour.</p>
                    </div>

                    <select
                      value={appSettings.accent}
                      onChange={(e) =>
                        updateAppSetting("accent", e.target.value)
                      }
                    >
                      <option value="teal">Teal</option>
                      <option value="blue">Blue</option>
                      <option value="green">Green</option>
                      <option value="orange">Orange</option>
                    </select>
                  </div>

                  <div className="settings-row">
                    <div>
                      <strong>Font size</strong>
                      <p>Adjust text size.</p>
                    </div>

                    <select
                      value={appSettings.fontSize}
                      onChange={(e) =>
                        updateAppSetting("fontSize", e.target.value)
                      }
                    >
                      <option value="small">Small</option>
                      <option value="medium">Medium</option>
                      <option value="large">Large</option>
                    </select>
                  </div>

                  <SettingsToggle
                    label="Compact layout"
                    description="Reduce spacing between interface elements."
                    checked={appSettings.compactMode}
                    onChange={(value) =>
                      updateAppSetting("compactMode", value)
                    }
                  />

                  <SettingsToggle
                    label="Animations"
                    description="Enable interface transitions and animations."
                    checked={appSettings.animations}
                    onChange={(value) =>
                      updateAppSetting("animations", value)
                    }
                  />
                </>
              )}

              {settingsTab === "notifications" && (
                <>
                  <h2>Notifications</h2>
                  <p className="settings-description">
                    Manage notification preferences.
                  </p>

                  <SettingsToggle
                    label="Sound effects"
                    description="Play sounds for supported app events."
                    checked={appSettings.sounds}
                    onChange={(value) =>
                      updateAppSetting("sounds", value)
                    }
                  />

                  <SettingsToggle
                    label="Desktop notifications"
                    description="Allow browser notifications where supported."
                    checked={appSettings.desktopNotifications}
                    onChange={async (value) => {
                      if (
                        value &&
                        "Notification" in window &&
                        Notification.permission === "default"
                      ) {
                        const permission =
                          await Notification.requestPermission();

                        if (permission !== "granted") return;
                      }

                      if (
                        value &&
                        "Notification" in window &&
                        Notification.permission !== "granted"
                      ) {
                        return;
                      }

                      updateAppSetting("desktopNotifications", value);
                    }}
                  />
                </>
              )}

              {settingsTab === "data" && (
                <>
                  <h2>Data controls</h2>
                  <p className="settings-description">
                    Manage your conversations and local preferences.
                  </p>

                  <SettingsToggle
                    label="Chat history"
                    description="Enable chat history in the application."
                    checked={appSettings.chatHistory}
                    onChange={(value) =>
                      updateAppSetting("chatHistory", value)
                    }
                  />

                  <div className="settings-info">
                    Your current settings are stored in this browser.
                    This option does not delete existing conversations
                    or server-side data.
                  </div>
                </>
              )}

              {settingsTab === "privacy" && (
                <>
                  <h2>Privacy</h2>
                  <p className="settings-description">
                    Review your privacy preferences.
                  </p>

                  <div className="settings-info">
                    <strong>Privacy information</strong>
                    <p>
                      Review how your application stores conversations,
                      uploaded files and account information.
                    </p>
                    <p>
                      These controls do not change backend data retention
                      or server permissions.
                    </p>
                  </div>
                </>
              )}

    {settingsTab === "about" && (
      <>
        <h2>About 8Berries</h2>
        <p className="settings-description">
          Everything you need to know about your AI development workspace.
        </p>

        {/* APP BRAND CARD */}
        <div className="settings-about-card">
          <div className="settings-about-logo">8</div>
          <div>
            <strong>8Berries 2.0</strong>
            <p>AI Development Workspace</p>
            <small>Version 2.0</small>
          </div>
          <span className="about-status">Active</span>
        </div>

        {/* APP DESCRIPTION */}
        <div className="about-section">
          <h3>About the application</h3>
          <p>
            8Berries is an AI-powered development workspace designed
            to bring AI conversations, project management, file
            exploration and productivity tools into one interface.
          </p>
        </div>

        {/* FEATURES */}
        <div className="about-section">
          <h3>Workspace capabilities</h3>

          <div className="about-feature-grid">
            <div className="about-feature">
              <span>✦</span>
              <strong>AI Assistant</strong>
              <small>AI-powered conversations and assistance</small>
            </div>

            <div className="about-feature">
              <span>📁</span>
              <strong>Projects</strong>
              <small>Organize development projects and files</small>
            </div>

            <div className="about-feature">
              <span>◷</span>
              <strong>Scheduled Tasks</strong>
              <small>Manage scheduled activities</small>
            </div>

            <div className="about-feature">
              <span>▤</span>
              <strong>Library</strong>
              <small>Access stored resources and files</small>
            </div>

            <div className="about-feature">
              <span>⌘</span>
              <strong>Integrations</strong>
              <small>Manage connected services</small>
            </div>

            <div className="about-feature">
              <span>⚙</span>
              <strong>Personal Settings</strong>
              <small>Configure your workspace preferences</small>
            </div>
          </div>
        </div>

        {/* TECHNICAL INFORMATION */}
        <div className="about-section">
          <h3>Application information</h3>

          <div className="settings-row">
            <strong>Application</strong>
            <span>8Berries 2.0</span>
          </div>

          <div className="settings-row">
            <strong>Version</strong>
            <span>2.0</span>
          </div>

          <div className="settings-row">
            <strong>AI provider</strong>
            <span>Google Gemini</span>
          </div>

          <div className="settings-row">
            <strong>Platform</strong>
            <span>Web application</span>
          </div>

          <div className="settings-row">
            <strong>Frontend</strong>
            <span>React + Vite</span>
          </div>

          <div className="settings-row">
            <strong>Backend</strong>
            <span>Python + FastAPI</span>
          </div>
        </div>

        {/* FOOTER */}
        <div className="about-footer">
          <div className="about-footer-logo">8</div>
          <strong>8Berries 2.0</strong>
          <p>One workspace. Multiple possibilities.</p>
          <small>© 2026 8Berries. All rights reserved.</small>
        </div>
      </>
    )}


            </main>
          </div>

          {/* SETTINGS ACTIONS */}
          <div className="settings-footer">
            <button
              type="button"
              className="settings-apply-button"
              onClick={() => {
                localStorage.setItem(
                  "8berries-settings",
                  JSON.stringify(appSettings)
                );
              }}
            >
              Apply
            </button>

            <button
              type="button"
              className="settings-save-button"
              onClick={() => {
                localStorage.setItem(
                  "8berries-settings",
                  JSON.stringify(appSettings)
                );
                setShowAccountSettings(false);
              }}
            >
              Save
            </button>
          </div>

        </div>
      </div>
    )}
          {showAgentBuilder && (
            <div
              className="modal-overlay"
              onClick={() => setShowAgentBuilder(false)}
            >
              <form
                className="modal"
                onSubmit={createAgent}
                onClick={(event) => event.stopPropagation()}
              >
                <div className="modal-header">
                  <div>
                    <p className="eyebrow">AGENT CONFIGURATION</p>
                    <h2>Create an agent</h2>
                  </div>

                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setShowAgentBuilder(false)}
                  >
                    ×
                  </button>
                </div>

                <label>
                  Agent name
                  <input
                    value={newAgentName}
                    onChange={(event) => setNewAgentName(event.target.value)}
                    placeholder="e.g. Python Specialist"
                    required
                  />
                </label>

                <label>
                  Description
                  <input
                    value={newAgentDescription}
                    onChange={(event) => setNewAgentDescription(event.target.value)}
                    placeholder="What does this agent do?"
                  />
                </label>

                <label>
                  System instructions
                  <textarea
                    value={newAgentInstructions}
                    onChange={(event) => setNewAgentInstructions(event.target.value)}
                    placeholder="Define the agent's role, expertise and rules..."
                    rows={5}
                  />
                </label>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setShowAgentBuilder(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                  >
                    Create agent
                  </button>
                </div>
              </form>
            </div>
          )}


    {showProjectInput && (
      <div
        className="modal-overlay"
        onClick={() => {
          if (!projectCreating) {
            setShowProjectInput(false);
            setProjectsError("");
          }
        }}
      >
        <form
          className="modal"
          onSubmit={createProject}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-header">
            <div>
              <p className="eyebrow">WORKSPACE MANAGEMENT</p>
              <h2>Create project</h2>
            </div>

            <button
              type="button"
              className="icon-button"
              disabled={projectCreating}
              onClick={() => {
                setShowProjectInput(false);
                setProjectsError("");
              }}
            >
              ×
            </button>
          </div>

          <label>
            Project name

            <input
              value={newProjectName}
              onChange={(event) => {
                setNewProjectName(event.target.value);
                setProjectsError("");
              }}
              placeholder="Enter project name"
              autoFocus
              required
            />
          </label>

          {projectsError && (
            <div className="error project-modal-error">
              {projectsError}
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              disabled={projectCreating}
              onClick={() => {
                setShowProjectInput(false);
                setProjectsError("");
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={projectCreating || !newProjectName.trim()}
            >
              {projectCreating ? "Creating..." : "Create project"}
            </button>
          </div>
        </form>
      </div>
    )}


    {showScheduleModal && (
      <div
        className="modal-overlay"
        onClick={() => setShowScheduleModal(false)}
      >
        <form
          className="modal schedule-modal"
          onSubmit={saveSchedule}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-header">
            <div>
              <p className="eyebrow">AUTOMATION BUILDER</p>
              <h2>{editingScheduleId ? "Edit scheduled task" : "Create scheduled task"}</h2>
            </div>

            <button
              type="button"
              className="icon-button"
              onClick={() => setShowScheduleModal(false)}
            >
              ×
            </button>
          </div>

          <label>
            Task name
            <input
              value={scheduleForm.name}
              onChange={(e) =>
                setScheduleForm({ ...scheduleForm, name: e.target.value })
              }
              placeholder="e.g. Daily code review"
              required
            />
          </label>

          <label>
            Instructions for the AI agent
            <textarea
              value={scheduleForm.instruction}
              onChange={(e) =>
                setScheduleForm({ ...scheduleForm, instruction: e.target.value })
              }
              placeholder="Describe exactly what the agent should do..."
              rows={4}
              required
            />
          </label>

          <label>
            AI model
            <select
              value={scheduleForm.model}
              onChange={(e) =>
                setScheduleForm({ ...scheduleForm, model: e.target.value })
              }
              required
            >
              <option value="">Select model</option>
              {models.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id}
                </option>
              ))}
            </select>
          </label>

          <label>
            Schedule frequency
            <select
              value={scheduleForm.schedule_type}
              onChange={(e) =>
                setScheduleForm({
                  ...scheduleForm,
                  schedule_type: e.target.value
                })
              }
            >
              <option value="once">One-time</option>
              <option value="daily">Every day</option>
              <option value="weekly">Specific weekdays</option>
              <option value="interval">Every fixed interval</option>
            </select>
          </label>

          {scheduleForm.schedule_type === "once" && (
            <div className="schedule-form-row">
              <label>
                Date
                <input
                  type="date"
                  value={scheduleForm.date}
                  min={formatLocalDate(new Date())}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, date: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Time
                <input
                  type="time"
                  value={scheduleForm.time}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, time: e.target.value })
                  }
                  required
                />
              </label>
            </div>
          )}

          {["daily", "weekly"].includes(scheduleForm.schedule_type) && (
            <label>
              Execution time
              <input
                type="time"
                value={scheduleForm.time}
                onChange={(e) =>
                  setScheduleForm({ ...scheduleForm, time: e.target.value })
                }
                required
              />
            </label>
          )}

          {scheduleForm.schedule_type === "weekly" && (
            <div className="weekday-picker">
              <span>Repeat on</span>

              <div className="weekday-options">
                {[
      ["Mon", 0],
      ["Tue", 1],
      ["Wed", 2],
      ["Thu", 3],
      ["Fri", 4],
      ["Sat", 5],
      ["Sun", 6]
    ].map(([label, day]) => (
                  <button
                    type="button"
                    key={day}
                    className={
                      scheduleForm.weekdays.includes(day) ? "chosen" : ""
                    }
                    onClick={() => {
                      const current = scheduleForm.weekdays;

                      setScheduleForm({
                        ...scheduleForm,
                        weekdays: current.includes(day)
                          ? current.filter((value) => value !== day)
                          : [...current, day]
                      });
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {scheduleForm.schedule_type === "interval" && (
            <label>
              Repeat every (minutes)
              <input
                type="number"
                min="5"
                max="525600"
                value={scheduleForm.interval_minutes}
                onChange={(e) =>
                  setScheduleForm({
                    ...scheduleForm,
                    interval_minutes: e.target.value
                  })
                }
                required
              />
            </label>
          )}

          <div className="schedule-permissions">
            <label>
              <input
                type="checkbox"
                checked={scheduleForm.allow_file_changes}
                onChange={(e) =>
                  setScheduleForm({
                    ...scheduleForm,
                    allow_file_changes: e.target.checked
                  })
                }
              />
              Allow file modifications
            </label>

            <label>
              <input
                type="checkbox"
                checked={scheduleForm.allow_checks}
                onChange={(e) =>
                  setScheduleForm({
                    ...scheduleForm,
                    allow_checks: e.target.checked
                  })
                }
              />
              Allow approved checks
            </label>
          </div>

          {scheduleError && (
            <div className="error">{scheduleError}</div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setShowScheduleModal(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={scheduleLoading}
            >
              {scheduleLoading ? "Saving..." : editingScheduleId ? "Save changes" : "Create schedule"}
            </button>
          </div>
        </form>
      </div>
    )}
    {projectToDelete && (
      <div className="project-delete-overlay">
        <div className="project-delete-dialog">
          <h2>Delete project?</h2>

          <p>
            Permanently delete {projectToDelete.name} and all its files?
          </p>

          <div className="project-delete-actions">
            <button
              className="project-delete-cancel"
              onClick={() => setProjectToDelete(null)}
            >
              Cancel
            </button>

            <button
              className="project-delete-confirm"
              disabled={projectDeleting}
              onClick={confirmDeleteProject}
            >
              {projectDeleting ? "Deleting..." : "Delete project"}
            </button>
          </div>
        </div>
      </div>
          )}
          
    {chatDialog && (
      <div
        className="dialog-overlay"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            setChatDialog(null);
          }
        }}
      >
        <div
          className="dialog-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="chat-dialog-title"
        >
          <div className="dialog-header">
            <div className="dialog-heading-icon">
              {chatDialog.type === "rename" && "✎"}
              {chatDialog.type === "move" && "▱"}
              {chatDialog.type === "success" && "✓"}
            </div>

            <button
              type="button"
              className="dialog-close"
              onClick={() => setChatDialog(null)}
            >
              ×
            </button>
          </div>

          <div className="dialog-content">
            <p className="eyebrow">8BERRIES WORKSPACE</p>

            <h2 id="chat-dialog-title">
              {chatDialog.type === "rename" && "Rename conversation"}
              {chatDialog.type === "move" && "Move to project"}
              {chatDialog.type === "success" && "Completed"}
            </h2>

            <p className="dialog-description">
              {chatDialog.type === "rename" &&
                "Give this conversation a new name."}

              {chatDialog.type === "move" &&
                "Choose the project where this conversation belongs."}

              {chatDialog.type === "success" && chatDialogMessage}
            </p>

            {chatDialog.type !== "success" && (
              <form onSubmit={submitChatDialog}>
                {chatDialog.type === "rename" && (
                  <input
                    className="dialog-input"
                    autoFocus
                    value={chatDialogValue}
                    onChange={(event) =>
                      setChatDialogValue(event.target.value)
                    }
                    placeholder="Conversation name"
                    maxLength={100}
                    required
                  />
                )}

                {chatDialog.type === "move" && (
                  <select
                    className="dialog-input"
                    autoFocus
                    value={chatDialogValue}
                    onChange={(event) =>
                      setChatDialogValue(event.target.value)
                    }
                  >
                    <option value="">No project</option>

    {projects.map((project) => (
      <button
        key={project.path}
        className={`side-item project-side-item ${
          activeProject === project.name ? "active" : ""
        }`}
        onClick={() => openProject(project)}
      >
        <span>📁</span>
        {project.name}
      </button>
    ))}

                  </select>
                )}

                <div className="dialog-actions">
                  <button
                    type="button"
                    className="dialog-cancel"
                    onClick={() => setChatDialog(null)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="dialog-confirm"
                    disabled={
                      chatDialog.type === "rename" &&
                      !chatDialogValue.trim()
                    }
                  >
                    {chatDialog.type === "rename"
                      ? "Save changes"
                      : "Move chat"}
                  </button>
                </div>
              </form>
            )}

  {voiceAssistantOpen && (
    <section className="voice-assistant-overlay">
      <div
        className="voice-assistant-backdrop"
        onClick={() => setVoiceAssistantOpen(false)}
      />

      <div className="voice-assistant-panel">

        <div className="voice-assistant-header">
          <div>
            <span>8BERRIES 2.0</span>
            <h2>AI Voice Assistant</h2>
          </div>

          <button onClick={() => setVoiceAssistantOpen(false)}>
            ×
          </button>
        </div>

        <div className={`voice-assistant-orb ${voiceAssistantStatus}`}>
          <div className="voice-assistant-orb-core">✦</div>
        </div>

        <h3 className="voice-assistant-state">
          {voiceAssistantStatus === "listening"
            ? "Listening..."
            : voiceAssistantStatus === "thinking"
            ? "Thinking..."
            : voiceAssistantStatus === "speaking"
            ? "Speaking..."
            : "Ready"}
        </h3>

        {voiceAssistantTranscript && (
          <p className="voice-assistant-transcript">
            You: {voiceAssistantTranscript}
          </p>
        )}

        {voiceAssistantError && (
          <p className="voice-assistant-error">
            {voiceAssistantError}
          </p>
        )}

        <form
          className="voice-assistant-input"
          onSubmit={(event) => {
            event.preventDefault();
            submitVoiceAssistantText();
          }}
        >
          <input
            value={voiceAssistantText}
            onChange={(event) =>
              setVoiceAssistantText(event.target.value)
            }
            placeholder="Ask 8Berries anything..."
          />

          <button type="submit" disabled={!voiceAssistantText.trim()}>
            Send
          </button>
        </form>

        <div className="voice-assistant-controls">
          <button
            onClick={
              isListening
                ? stopVoiceAssistantAudio
                : startVoiceAssistantListening
            }
            disabled={
              loading ||
              voiceAssistantStatus === "thinking" ||
              voiceAssistantStatus === "speaking"
            }
          >
            {isListening ? "Stop listening" : "🎙 Talk"}
          </button>

          <button
            onClick={() => {
              const next = !voiceAssistantMuted;
              setVoiceAssistantMuted(next);
              if (next) stopVoiceAssistantAudio();
            }}
          >
            {voiceAssistantMuted ? "Unmute" : "Mute"}
          </button>

          {(isSpeaking || isListening) && (
            <button onClick={stopVoiceAssistantAudio}>
              Stop
            </button>
          )}
        </div>

      </div>
    </section>
  )}

  <button
    className="voice-assistant-launcher"
    onClick={() => setVoiceAssistantOpen(true)}
    title="Talk to 8Berries"
  >
    ✦
    <small>AI</small>
  </button>

            {chatDialog.type === "success" && (
              <div className="dialog-actions">
                <button
                  type="button"
                  className="dialog-confirm"
                  onClick={() => setChatDialog(null)}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    )}

        </div>
      );
    }

    export default App;
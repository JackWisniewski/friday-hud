import { useState, useEffect, useRef } from "react";
import {
  Send,
  CheckCircle2,
  Circle,
  Trash2,
  Plus,
  Mail,
  Dumbbell,
  BookOpen,
  Flame,
  Copy,
  Check,
  Clock,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
} from "lucide-react";

const INITIAL_ALERTS = [
  {
    id: "whoop-support",
    title: "WHOOP Support reply still open",
    tag: "ACTION NEEDED",
    summary:
      "Support asked your preferred tier on Dec 29 right before your $216.41 WHOOP One order went through. Confirm One and ask to close out the $259.91 retry.",
    done: false,
  },
  {
    id: "mt-bank",
    title: "M&T Bank alert ($259.91 flagged)",
    tag: "BANKING",
    summary:
      "Flagged charge reported Dec 25-27. Double-check your M&T statement once WHOOP confirms the duplicate retry is cleared.",
    done: false,
  },
  {
    id: "career",
    title: "Career & networking updates",
    tag: "CAREER",
    summary:
      "1 new LinkedIn profile view, Handshake 2027 job/internship prep reminder, and Investigative Analyst job insights.",
    done: false,
  },
];

const INITIAL_TASKS = [
  { id: 1, text: "Reply to WHOOP Support on tier", done: false },
  { id: 2, text: "Organize Gmail labels (Banking, Orders, Career, Learning)", done: false },
  { id: 3, text: "Complete weekly AWS security check-in", done: false },
  { id: 4, text: "Test live Gemini chat on phone", done: false },
];

const WHOOP_DRAFT = `Hi Áine,

Thanks for following up. I went ahead and completed the WHOOP One order ($216.41) on Dec 29, so I'm all set on that tier. Could you confirm everything looks good on your end and make sure the earlier $259.91 charge retry is closed out?

Thanks,
Jack`;

function loadSaved(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function HudCard({ children, className = "" }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-sky-300/[0.08] bg-[#10141b]/95 shadow-[0_18px_60px_rgba(0,0,0,0.28)] ${className}`}
    >
      {children}
    </div>
  );
}

function VoiceCore({ voiceState, onClick }) {
  const active =
    voiceState === "listening" ||
    voiceState === "thinking" ||
    voiceState === "speaking";
  return (
    <button
      onClick={onClick}
      title="Tap to talk to FRIDAY"
      className="group relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
    >
      <span
        className={`absolute inset-1.5 rounded-full border transition-all duration-300 ${
          active
            ? "border-cyan-300/60 shadow-[0_0_22px_rgba(103,232,249,0.24)] voice-arc-active"
            : "border-cyan-300/20"
        }`}
      />
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 ${
          voiceState === "listening"
            ? "border-cyan-200 bg-cyan-300 text-slate-950 shadow-[0_0_26px_rgba(103,232,249,0.38)] scale-105"
            : voiceState === "speaking"
            ? "border-cyan-200/80 bg-cyan-300/90 text-slate-950 shadow-[0_0_24px_rgba(103,232,249,0.30)]"
            : voiceState === "thinking"
            ? "border-cyan-300/50 bg-cyan-400/15 text-cyan-100"
            : "border-white/10 bg-white/[0.06] text-slate-200 group-hover:border-cyan-300/30 group-hover:bg-cyan-300/[0.08]"
        }`}
      >
        <TechVoiceOrb active={active} compact />
      </div>
    </button>
  );
}

function TechVoiceOrb({ active = false, compact = false }) {
  return (
    <span
      className={`tech-voice-orb ${compact ? "tech-voice-orb-compact" : ""} ${active ? "tech-voice-orb-active" : ""}`}
      aria-hidden="true"
    >
      <span className="tech-voice-orbit tech-voice-orbit-a" />
      <span className="tech-voice-orbit tech-voice-orbit-b" />
      <span className="tech-voice-core" />
    </span>
  );
}

function Waveform({ active }) {
  const bars = [0, 0.15, 0.3, 0.1, 0.25, 0.05, 0.2];
  return (
    <div className="hidden items-end gap-1 sm:flex h-6">
      {bars.map((delay, i) => (
        <span
          key={i}
          className={`w-1 rounded-full transition-all ${
            active ? "h-5 bg-sky-400 animate-wave" : "h-1.5 bg-sky-500/30"
          }`}
          style={active ? { animationDelay: `${delay}s` } : undefined}
        />
      ))}
    </div>
  );
}

function SphereInterface({
  now,
  voiceState,
  voiceReplies,
  setVoiceReplies,
  toggleVoice,
  input,
  setInput,
  runCommand,
  unlockAudio,
  messages,
  alerts,
  setAlerts,
  tasks,
  toggleTask,
  deleteTask,
  addTask,
  awsSessions,
  setAwsSessions,
  whoopChecked,
  setWhoopChecked,
  gymDone,
  setGymDone,
  duolingoStreak,
  setDuolingoStreak,
  openAlertCount,
  openTaskCount,
  activePrompt,
}) {
  const latestResponse = [...messages].reverse().find((message) => message.role === "friday");

  return (
    <main className="relative mx-auto flex min-h-screen max-w-[1500px] flex-col px-4 py-4 sm:px-6 sm:py-5">
      <header className="relative z-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleVoice}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-300/25 bg-cyan-300/[0.08] text-cyan-200 transition hover:border-cyan-300/50"
            title="Activate voice"
          >
            <TechVoiceOrb active={voiceState !== "ready"} compact />
          </button>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">FRIDAY</p>
            <p className="text-[10px] text-slate-500">Personal intelligence</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-medium text-slate-300">
              {now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
            </p>
            <p className="text-[10px] text-slate-500">
              {now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (voiceReplies) window.speechSynthesis?.cancel();
              setVoiceReplies((v) => !v);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-slate-400 transition hover:text-cyan-200"
            title={voiceReplies ? "Mute voice replies" : "Unmute voice replies"}
          >
            {voiceReplies ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <section className="sphere-layout relative z-10 flex flex-1 items-center">
        <aside className={`sphere-context hidden h-[520px] w-[260px] flex-col justify-between transition-opacity duration-300 xl:flex ${activePrompt ? "opacity-[0.55]" : "opacity-100"}`}>
          <div className="sphere-glass p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-medium text-slate-200">Priority</p>
              <span className="rounded-full border border-cyan-300/15 px-2 py-0.5 text-[9px] text-cyan-300">
                {openAlertCount} active
              </span>
            </div>
            <div className="space-y-2">
              {alerts.slice(0, 3).map((alert) => (
                <button
                  type="button"
                  key={alert.id}
                  onClick={() =>
                    setAlerts((prev) =>
                      prev.map((item) =>
                        item.id === alert.id ? { ...item, done: !item.done } : item
                      )
                    )
                  }
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    alert.done
                      ? "border-white/[0.04] opacity-45"
                      : "border-white/[0.07] bg-white/[0.025] hover:border-cyan-300/20"
                  }`}
                >
                  <p className="text-[11px] leading-snug text-slate-200">{alert.title}</p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-cyan-300/60">{alert.tag}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="sphere-glass p-4">
            <p className="mb-3 text-xs font-medium text-slate-200">System</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAwsSessions((v) => Math.max(0, v - 1))}
                className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3 text-left"
              >
                <p className="text-[9px] text-slate-500">AWS</p>
                <p className="mt-1 text-lg font-semibold text-cyan-200">{awsSessions}/3</p>
              </button>
              <button
                type="button"
                onClick={() => setDuolingoStreak((v) => v + 1)}
                className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3 text-left"
              >
                <p className="text-[9px] text-slate-500">Duolingo</p>
                <p className="mt-1 text-lg font-semibold text-cyan-200">{duolingoStreak}d</p>
              </button>
              <button
                type="button"
                onClick={() => setWhoopChecked((v) => !v)}
                className={`rounded-xl border p-3 text-left ${whoopChecked ? "border-cyan-300/30 bg-cyan-300/[0.07]" : "border-white/[0.06] bg-white/[0.025]"}`}
              >
                <p className="text-[9px] text-slate-500">WHOOP</p>
                <p className="mt-1 text-xs font-medium text-slate-200">{whoopChecked ? "Checked" : "Pending"}</p>
              </button>
              <button
                type="button"
                onClick={() => setGymDone((v) => !v)}
                className={`rounded-xl border p-3 text-left ${gymDone ? "border-cyan-300/30 bg-cyan-300/[0.07]" : "border-white/[0.06] bg-white/[0.025]"}`}
              >
                <p className="text-[9px] text-slate-500">Training</p>
                <p className="mt-1 text-xs font-medium text-slate-200">{gymDone ? "Complete" : "Pending"}</p>
              </button>
            </div>
          </div>
        </aside>

        <div className="relative flex min-h-[560px] flex-1 items-center justify-center">
          <div className={`sphere-stage ${activePrompt ? "sphere-stage-focused" : ""}`} aria-label="FRIDAY voice system">
            <div className="sphere-orbit sphere-orbit-one" />
            <div className="sphere-orbit sphere-orbit-two" />
            <div className="sphere-orbit sphere-orbit-three" />
            <div className="sphere-node sphere-node-top"><span>{openTaskCount}</span><small>Tasks</small></div>
            <div className="sphere-node sphere-node-right"><span>{openAlertCount}</span><small>Priority</small></div>
            <div className="sphere-node sphere-node-bottom"><span>{awsSessions}/3</span><small>AWS</small></div>
            <button
              type="button"
              onClick={toggleVoice}
              className={`sphere-core ${voiceState !== "ready" ? "sphere-core-active" : ""}`}
              title="Talk to FRIDAY"
            >
              <span className="sphere-core-ring" />
              <span className="sphere-core-inner">
                <TechVoiceOrb active={voiceState !== "ready"} />
              </span>
            </button>
            <p className="sphere-state">{voiceState === "ready" ? "READY" : voiceState.toUpperCase()}</p>
          </div>
          {(voiceState === "thinking" || latestResponse) && (
            <div className="sphere-response" role="status" aria-live="polite">
              {activePrompt && (
                <p className="mb-2 truncate text-[10px] text-slate-500">
                  {activePrompt}
                </p>
              )}
              <p className="text-sm leading-relaxed text-slate-200">
                {voiceState === "thinking" ? "Thinking..." : latestResponse.text}
              </p>
            </div>
          )}
        </div>

        <aside className={`sphere-context hidden h-[520px] w-[260px] flex-col justify-between transition-opacity duration-300 xl:flex ${activePrompt ? "opacity-[0.55]" : "opacity-100"}`}>
          <div className="sphere-glass flex min-h-[330px] flex-col p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-medium text-slate-200">Today</p>
              <span className="text-[9px] text-slate-500">{openTaskCount} open</span>
            </div>
            <div className="space-y-1.5">
              {tasks.slice(0, 5).map((task) => (
                <div key={task.id} className="group flex items-center gap-2 rounded-lg px-1 py-1.5">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className={task.done ? "text-cyan-300" : "text-slate-600"}
                  >
                    {task.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                  </button>
                  <p className={`min-w-0 flex-1 truncate text-[11px] ${task.done ? "text-slate-600 line-through" : "text-slate-300"}`}>
                    {task.text}
                  </p>
                  <button type="button" onClick={() => deleteTask(task.id)} className="text-slate-700 opacity-0 transition group-hover:opacity-100 hover:text-red-400">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const inputElement = e.currentTarget.elements.task;
                const taskText = inputElement.value;
                if (taskText.trim()) {
                  addTask(taskText);
                  inputElement.value = "";
                }
              }}
              className="mt-auto flex gap-2 pt-3"
            >
              <input
                name="task"
                placeholder="Add task"
                className="min-w-0 flex-1 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-[11px] text-slate-200 placeholder-slate-600 outline-none focus:border-cyan-300/30"
              />
              <button type="submit" className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-200">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          <div className="sphere-glass max-h-[170px] overflow-y-auto p-4">
            <p className="mb-2 text-xs font-medium text-slate-200">Last response</p>
            {voiceState === "thinking" ? (
              <p className="text-[11px] leading-relaxed text-cyan-200/70">Thinking...</p>
            ) : latestResponse ? (
              <p className="text-[11px] leading-relaxed text-slate-400">{latestResponse.text}</p>
            ) : (
              <p className="text-[11px] text-slate-600">Waiting for a prompt</p>
            )}
          </div>
        </aside>
      </section>

      <div className="relative z-20 mx-auto w-full max-w-3xl pb-1">
        <div className="mb-2 flex justify-center gap-2">
          {["What's on my plate?", "Draft WHOOP reply", "AWS study plan"].map((chip) => (
            <button
              type="button"
              key={chip}
              onClick={() => runCommand(chip)}
              className="hidden rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 text-[10px] text-slate-400 transition hover:border-cyan-300/20 hover:text-cyan-200 sm:block"
            >
              {chip}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim()) {
              unlockAudio();
              runCommand(input);
            }
          }}
          className="prompt-bar flex items-center gap-2 rounded-2xl border border-cyan-300/[0.12] bg-[#0d1118]/95 p-2 shadow-[0_16px_50px_rgba(0,0,0,0.35)]"
        >
          <button
            type="button"
            onClick={toggleVoice}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-cyan-300/[0.08] hover:text-cyan-200"
            title="Voice command"
          >
            <TechVoiceOrb active={voiceState !== "ready"} compact />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask FRIDAY..."
            className="h-10 flex-1 bg-transparent px-2 text-sm text-slate-100 outline-none placeholder:text-slate-600"
          />
          <button type="submit" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-300 text-slate-950 transition hover:bg-cyan-200">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </main>
  );
}

export default function App() {
  const [now, setNow] = useState(new Date());
  const [alerts, setAlerts] = useState(() => loadSaved("friday_alerts", INITIAL_ALERTS));
  const [expandedAlert, setExpandedAlert] = useState("whoop-support");

  const [awsSessions, setAwsSessions] = useState(() => loadSaved("friday_aws", 1));
  const [whoopChecked, setWhoopChecked] = useState(() => loadSaved("friday_whoop", false));
  const [gymDone, setGymDone] = useState(() => loadSaved("friday_gym", false));
  const [duolingoStreak, setDuolingoStreak] = useState(() => loadSaved("friday_duo", 0));

  const [tasks, setTasks] = useState(() => loadSaved("friday_tasks", INITIAL_TASKS));
  const [newTask, setNewTask] = useState("");
  const [taskFilter, setTaskFilter] = useState("all");

  const [messages, setMessages] = useState([
    {
      role: "friday",
      text: "Hey Jack. FRIDAY is live with Gemini connected, auto-save on, and voice replies ready.",
    },
  ]);
  const [input, setInput] = useState("");
  const [voiceState, setVoiceState] = useState("ready");
  const [voiceReplies, setVoiceReplies] = useState(() => loadSaved("friday_voice_on", true));
  const [copiedId, setCopiedId] = useState(null);
  const [activePrompt, setActivePrompt] = useState("");

  const chatEndRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const mediaChunksRef = useRef([]);

  useEffect(() => { localStorage.setItem("friday_alerts", JSON.stringify(alerts)); }, [alerts]);
  useEffect(() => { localStorage.setItem("friday_aws", JSON.stringify(awsSessions)); }, [awsSessions]);
  useEffect(() => { localStorage.setItem("friday_whoop", JSON.stringify(whoopChecked)); }, [whoopChecked]);
  useEffect(() => { localStorage.setItem("friday_gym", JSON.stringify(gymDone)); }, [gymDone]);
  useEffect(() => { localStorage.setItem("friday_duo", JSON.stringify(duolingoStreak)); }, [duolingoStreak]);
  useEffect(() => { localStorage.setItem("friday_tasks", JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem("friday_voice_on", JSON.stringify(voiceReplies)); }, [voiceReplies]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const timeString = now.toLocaleTimeString("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });

  const dateString = now.toLocaleDateString("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const speakText = (text) => {
    if (!voiceReplies || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    try {
      window.speechSynthesis.resume();
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }

      const spokenText = text
        .normalize("NFKC")
        .replace(/[*_`#>]/g, "")
        .replace(/\s+/g, " ")
        .replace(/\.{3}/g, ",")
        .trim();
      if (!spokenText) return;

      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.lang = "en-US";
      utterance.rate = 1.08;
      utterance.pitch = 0.98;
      utterance.volume = 0.95;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang === "en-US" && /Ava|Ava Multilingual|Serena|Samantha|Enhanced|Natural/i.test(v.name)) ||
        voices.find((v) => v.lang === "en-US" && /Aria|Jenny|Karen|Moira|Tessa|Victoria|Zira|Google US English/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith("en") && /Ava|Serena|Samantha|Aria|Jenny|Karen|Moira|Tessa|Victoria|Zira|Natural|Enhanced/i.test(v.name)) ||
        voices.find((v) => v.lang === "en-US");
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => setVoiceState("speaking");
      utterance.onend = () => setVoiceState("ready");
      utterance.onerror = () => setVoiceState("ready");
      window.speechSynthesis.speak(utterance);
    } catch {
      setVoiceState("ready");
    }
  };

  // Unlock iOS audio on user gesture
  const unlockAudio = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const silent = new SpeechSynthesisUtterance("");
      window.speechSynthesis.speak(silent);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const addTask = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTasks((prev) => [{ id: Date.now(), text: trimmed, done: false }, ...prev]);
    setNewTask("");
  };

  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTasks = tasks.filter((t) => {
    if (taskFilter === "open") return !t.done;
    if (taskFilter === "done") return t.done;
    return true;
  });

  const buildContext = () => {
    const openAlerts = alerts.filter((a) => !a.done).map((a) => `- ${a.title}: ${a.summary}`);
    const openTasks = tasks.filter((t) => !t.done).map((t) => `- ${t.text}`);
    return [
      `Location/Time: West Seneca, NY (${dateString} ${timeString})`,
      `AWS Security sessions this week: ${awsSessions}/3`,
      `WHOOP checked today: ${whoopChecked ? "yes" : "no"}, Workout done: ${gymDone ? "yes" : "no"}, Duolingo streak: ${duolingoStreak} days`,
      `Open inbox alerts:\n${openAlerts.join("\n") || "None"}`,
      `Open tasks:\n${openTasks.join("\n") || "None"}`,
    ].join("\n");
  };

  const runCommand = async (rawText) => {
    const query = rawText.trim();
    if (!query) return;

    setActivePrompt(query);
    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setInput("");
    const lower = query.toLowerCase();

    if (lower.startsWith("add task:") || lower.startsWith("add:")) {
      const taskText = query.split(":").slice(1).join(":").trim();
      if (taskText) {
        addTask(taskText);
        const reply = `Added "${taskText}" to your task list.`;
        setMessages((prev) => [...prev, { role: "friday", text: reply }]);
        speakText(reply);
      } else {
        const reply = "Tell me what to add after the colon, like: Add task: Call dentist";
        setMessages((prev) => [...prev, { role: "friday", text: reply }]);
        speakText(reply);
      }
      return;
    }

    if (lower === "draft whoop reply") {
      setMessages((prev) => [...prev, { role: "friday", text: WHOOP_DRAFT, copyText: WHOOP_DRAFT }]);
      speakText("Here's your WHOOP reply draft. Tap the copy button whenever you're ready.");
      return;
    }

    setVoiceState("thinking");
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          context: buildContext(),
          history: messages.slice(-10),
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error ||
          (res.status === 404
            ? "Chat endpoint not found"
            : `API request failed (${res.status})`)
        );
      }
      if (!data.reply) {
        throw new Error("Gemini returned an empty response");
      }
      setMessages((prev) => [...prev, { role: "friday", text: data.reply }]);
      if (voiceReplies && typeof window !== "undefined" && "speechSynthesis" in window) {
        speakText(data.reply);
      } else {
        setVoiceState("ready");
      }
    } catch (err) {
      const reply =
        err.name === "AbortError"
          ? "The request took too long. Try again."
          : `Couldn't reach Gemini right now (${err.message}).`;
      setMessages((prev) => [...prev, { role: "friday", text: reply }]);
      setVoiceState("ready");
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const toggleVoice = () => {
    if (voiceState === "listening") {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      } else {
        mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      setVoiceState("ready");
      return;
    }

    if (voiceState === "speaking") {
      window.speechSynthesis?.cancel();
      setVoiceState("ready");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMessages((prev) => [
        ...prev,
        {
          role: "friday",
          text: "Recording isn't supported in this webview. Tap the text box and use your phone keyboard's mic button instead.",
        },
      ]);
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        mediaStreamRef.current = stream;
        mediaChunksRef.current = [];

        const preferredTypes = [
          "audio/mp4",
          "audio/aac",
          "audio/webm;codecs=opus",
          "audio/webm",
        ];
        const mimeType = preferredTypes.find((type) => MediaRecorder.isTypeSupported?.(type));
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) mediaChunksRef.current.push(event.data);
        };

        recorder.onstop = async () => {
          const recordingType = recorder.mimeType || mediaChunksRef.current[0]?.type || "audio/webm";
          stream.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;

          if (!mediaChunksRef.current.length) {
            setVoiceState("ready");
            setMessages((prev) => [
              ...prev,
              { role: "friday", text: "No audio was captured. Try tapping the voice button again." },
            ]);
            return;
          }

          setVoiceState("thinking");
          const blob = new Blob(mediaChunksRef.current, { type: recordingType });
          mediaChunksRef.current = [];

          try {
            const arrayBuffer = await blob.arrayBuffer();
            const bytes = new Uint8Array(arrayBuffer);
            let binary = "";
            for (let i = 0; i < bytes.length; i += 1) {
              binary += String.fromCharCode(bytes[i]);
            }
            const audioBase64 = btoa(binary);

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);
            try {
              const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  audioBase64,
                  mimeType: recordingType,
                  context: buildContext(),
                  history: messages.slice(-10),
                }),
                signal: controller.signal,
              });
              const data = await res.json().catch(() => ({}));
              if (!res.ok) throw new Error(data.error || `API request failed (${res.status})`);
              if (!data.reply) throw new Error("Gemini returned an empty response");

              setMessages((prev) => [...prev, { role: "friday", text: data.reply }]);
              if (voiceReplies && typeof window !== "undefined" && "speechSynthesis" in window) {
                speakText(data.reply);
              } else {
                setVoiceState("ready");
              }
            } catch (err) {
              const reply =
                err.name === "AbortError"
                  ? "The voice request took too long. Try again."
                  : `Couldn't reach Gemini right now (${err.message}).`;
              setMessages((prev) => [...prev, { role: "friday", text: reply }]);
              setVoiceState("ready");
            } finally {
              clearTimeout(timeoutId);
            }
          } catch {
            setMessages((prev) => [
              ...prev,
              { role: "friday", text: "Couldn't process that recording. Try again." },
            ]);
            setVoiceState("ready");
          }
        };

        recorder.start();
        setVoiceState("listening");
      })
      .catch((error) => {
        setVoiceState("ready");
        const message =
          error?.name === "NotAllowedError"
            ? "Mic access is blocked. Check Settings → Safari → Microphone."
            : "Couldn't access the microphone. Try again.";
        setMessages((prev) => [...prev, { role: "friday", text: message }]);
      });
  };

  const openAlertCount = alerts.filter((a) => !a.done).length;
  const openTaskCount = tasks.filter((t) => !t.done).length;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#080a0f] text-slate-100 selection:bg-cyan-400/30">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_-12%,rgba(34,211,238,0.11),transparent_34%),linear-gradient(135deg,rgba(56,189,248,0.025),transparent_36%)]" />
      <SphereInterface
        now={now}
        voiceState={voiceState}
        voiceReplies={voiceReplies}
        setVoiceReplies={setVoiceReplies}
        toggleVoice={toggleVoice}
        input={input}
        setInput={setInput}
        runCommand={runCommand}
        unlockAudio={unlockAudio}
        messages={messages}
        alerts={alerts}
        setAlerts={setAlerts}
        tasks={tasks}
        toggleTask={toggleTask}
        deleteTask={deleteTask}
        addTask={addTask}
        awsSessions={awsSessions}
        setAwsSessions={setAwsSessions}
        whoopChecked={whoopChecked}
        setWhoopChecked={setWhoopChecked}
        gymDone={gymDone}
        setGymDone={setGymDone}
        duolingoStreak={duolingoStreak}
        setDuolingoStreak={setDuolingoStreak}
        openAlertCount={openAlertCount}
        openTaskCount={openTaskCount}
        activePrompt={activePrompt}
      />

      <div className="hidden">
        <HudCard className="mb-5 px-4 py-3 sm:px-5">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <VoiceCore voiceState={voiceState} onClick={toggleVoice} />
              <div>
                <h1 className="font-hud text-xl font-semibold text-white">
                  FRIDAY
                </h1>
                <p className="text-[11px] text-slate-400">
                  Personal intelligence • West Seneca, NY
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Waveform active={voiceState !== "ready"} />
              <button
                onClick={() => {
                  if (voiceReplies) window.speechSynthesis?.cancel();
                  setVoiceReplies((v) => !v);
                }}
                className={`rounded-lg border p-2 transition ${
                  voiceReplies
                    ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                    : "border-zinc-700 bg-black/40 text-zinc-500"
                }`}
                title={voiceReplies ? "Mute voice replies" : "Unmute voice replies"}
              >
                {voiceReplies ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
              <div className="text-right">
                <div className="font-hud flex items-center justify-end gap-1.5 text-sm tracking-wider text-sky-300">
                  <Clock className="h-3.5 w-3.5 text-sky-400" />
                  <span>{timeString}</span>
                </div>
                <p className="font-mono-hud text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  {dateString}
                </p>
              </div>
              <span
                className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                  voiceState === "listening"
                    ? "border-cyan-300/40 bg-cyan-400/10 text-cyan-200"
                    : voiceState === "speaking"
                    ? "border-cyan-300/40 bg-cyan-400/10 text-cyan-100"
                    : voiceState === "thinking"
                    ? "border-cyan-300/30 bg-cyan-400/10 text-cyan-200"
                    : "border-white/10 bg-white/[0.04] text-slate-400"
                }`}
              >
                {voiceState}
              </span>
            </div>
          </header>
        </HudCard>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <HudCard className="p-4">
              <div className="mb-3 flex items-center justify-between border-b border-sky-500/15 pb-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-sky-400" />
                  <h2 className="font-hud text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">
                    Priority Inbox ({openAlertCount})
                  </h2>
                </div>
                <span className="font-mono-hud text-[9px] uppercase tracking-widest text-zinc-500">
                  Snapshot
                </span>
              </div>

              <div className="space-y-2">
                {alerts.map((alert) => {
                  const isOpen = expandedAlert === alert.id;
                  return (
                    <div
                      key={alert.id}
                      className={`rounded-lg border transition ${
                        alert.done
                          ? "border-zinc-800 bg-zinc-900/30 opacity-50"
                          : "border-sky-500/20 bg-black/40 hover:border-sky-400/40"
                      }`}
                    >
                      <div className="flex items-center gap-2 p-2.5">
                        <button
                          onClick={() =>
                            setAlerts((prev) =>
                              prev.map((a) =>
                                a.id === alert.id ? { ...a, done: !a.done } : a
                              )
                            )
                          }
                          className="text-sky-400 hover:text-sky-300"
                        >
                          {alert.done ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          onClick={() => setExpandedAlert(isOpen ? null : alert.id)}
                          className="flex flex-1 items-center justify-between text-left"
                        >
                          <div>
                            <p
                              className={`text-xs font-medium ${
                                alert.done ? "line-through text-zinc-500" : "text-sky-50"
                              }`}
                            >
                              {alert.title}
                            </p>
                            <span className="font-mono-hud text-[9px] tracking-[0.18em] text-sky-400/80">
                              {alert.tag}
                            </span>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5 text-sky-400/70" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
                          )}
                        </button>
                      </div>
                      {isOpen && (
                        <p className="border-t border-sky-500/10 px-3 py-2 text-xs leading-relaxed text-zinc-300/90">
                          {alert.summary}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </HudCard>

            <HudCard className="p-4">
              <div className="mb-3 border-b border-sky-500/15 pb-2">
                <h2 className="font-hud text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">
                  Learning & Fitness
                </h2>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg border border-sky-500/15 bg-black/40 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs text-sky-50">
                      <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                      AWS Security
                      <span className="font-mono-hud text-[11px] text-sky-400">
                        {awsSessions}/3
                      </span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setAwsSessions((v) => Math.max(0, v - 1))}
                        className="font-mono-hud rounded border border-zinc-700 px-2 text-xs text-zinc-300 hover:border-sky-400"
                      >
                        -
                      </button>
                      <button
                        onClick={() => setAwsSessions((v) => Math.min(3, v + 1))}
                        className="font-mono-hud rounded border border-sky-500/40 bg-sky-500/15 px-2 text-xs text-sky-300 hover:bg-sky-500/25"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-sky-300 shadow-[0_0_12px_rgba(59,130,246,0.7)] transition-all"
                      style={{ width: `${(awsSessions / 3) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setWhoopChecked((v) => !v)}
                    className={`font-mono-hud flex items-center justify-between rounded-lg border px-3 py-2 text-[11px] uppercase tracking-wider transition ${
                      whoopChecked
                        ? "border-sky-400 bg-sky-500/20 text-sky-200 shadow-[0_0_14px_rgba(59,130,246,0.2)]"
                        : "border-zinc-800 bg-black/40 text-zinc-400 hover:border-sky-500/40"
                    }`}
                  >
                    <span>WHOOP</span>
                    {whoopChecked ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Circle className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => setGymDone((v) => !v)}
                    className={`font-mono-hud flex items-center justify-between rounded-lg border px-3 py-2 text-[11px] uppercase tracking-wider transition ${
                      gymDone
                        ? "border-sky-400 bg-sky-500/20 text-sky-200 shadow-[0_0_14px_rgba(59,130,246,0.2)]"
                        : "border-zinc-800 bg-black/40 text-zinc-400 hover:border-sky-500/40"
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <Dumbbell className="h-3.5 w-3.5" />
                      Gym
                    </span>
                    {gymDone ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Circle className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-sky-500/15 bg-black/40 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-xs text-sky-50">
                    <Flame className="h-3.5 w-3.5 text-sky-400" />
                    Duolingo 2027
                    <span className="font-mono-hud text-sky-300">
                      {duolingoStreak}d
                    </span>
                  </span>
                  <button
                    onClick={() => setDuolingoStreak((s) => s + 1)}
                    className="font-mono-hud rounded border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-sky-300 hover:bg-sky-500/25"
                  >
                    +1 Day
                  </button>
                </div>
              </div>
            </HudCard>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            <HudCard className="p-4">
              <div className="mb-3 flex items-center justify-between border-b border-sky-500/15 pb-2">
                <h2 className="font-hud text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">
                  Tasks ({openTaskCount} open)
                </h2>
                <div className="font-mono-hud flex gap-1 text-[10px] uppercase tracking-wider">
                  {["all", "open", "done"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setTaskFilter(f)}
                      className={`rounded px-2 py-0.5 transition ${
                        taskFilter === f
                          ? "border border-sky-500/40 bg-sky-500/20 text-sky-300"
                          : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addTask(newTask);
                }}
                className="mb-3 flex gap-2"
              >
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Add a task..."
                  className="flex-1 rounded-lg border border-sky-500/20 bg-black/50 px-3 py-2 text-xs text-sky-50 placeholder-zinc-500 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="font-mono-hud flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-black shadow-[0_0_16px_rgba(59,130,246,0.35)] hover:bg-sky-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>

              <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between rounded-lg border border-sky-500/15 bg-black/40 px-3 py-2 hover:border-sky-500/35"
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="flex flex-1 items-center gap-2 text-left"
                    >
                      {task.done ? (
                        <CheckCircle2 className="h-4 w-4 text-sky-400" />
                      ) : (
                        <Circle className="h-4 w-4 text-zinc-500" />
                      )}
                      <span
                        className={`text-xs ${
                          task.done ? "line-through text-zinc-500" : "text-sky-50/90"
                        }`}
                      >
                        {task.text}
                      </span>
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-zinc-600 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </HudCard>

            <HudCard className="flex flex-1 flex-col p-4">
              <div className="mb-3 flex flex-wrap gap-1.5 border-b border-sky-500/15 pb-3">
                {[
                  "What's on my plate?",
                  "Draft WHOOP reply",
                  "AWS study plan",
                ].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => {
                      unlockAudio();
                      runCommand(chip);
                    }}
                    className="font-mono-hud rounded border border-sky-500/35 bg-sky-500/10 px-2.5 py-1 text-[10px] uppercase tracking-wider text-sky-300 transition hover:border-sky-400 hover:bg-sky-500/20 hover:shadow-[0_0_12px_rgba(59,130,246,0.25)]"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="mb-3 max-h-56 flex-1 space-y-2 overflow-y-auto pr-1">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "ml-8 border border-sky-400/40 bg-sky-500/15 text-sky-100"
                        : "mr-4 border border-sky-500/15 bg-black/50 text-zinc-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span>{m.text}</span>
                      {m.copyText && (
                        <button
                          onClick={() => handleCopy(m.copyText, idx)}
                          className="shrink-0 rounded border border-sky-500/35 p-1 text-sky-300 hover:bg-sky-500/20"
                          title="Copy draft"
                        >
                          {copiedId === idx ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  unlockAudio();
                  runCommand(input);
                }}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={toggleVoice}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                    voiceState === "listening"
                      ? "border-sky-300 bg-sky-400 text-black shadow-[0_0_18px_rgba(59,130,246,0.7)]"
                      : "border-sky-500/35 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20"
                  }`}
                  title="Voice command"
                >
                  <TechVoiceOrb active={voiceState !== "ready"} compact />
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask FRIDAY anything or type 'Add task: ...'"
                  className="flex-1 rounded-lg border border-sky-500/20 bg-black/50 px-3 py-2 text-xs text-sky-50 placeholder-zinc-500 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500 text-black shadow-[0_0_16px_rgba(59,130,246,0.35)] hover:bg-sky-400"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </HudCard>
          </div>
        </div>
      </div>
    </div>
  );
}

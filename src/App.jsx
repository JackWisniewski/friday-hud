import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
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
      className={`relative rounded-xl border border-amber-500/25 bg-[#0b0f17]/80 backdrop-blur-md shadow-[0_0_25px_rgba(245,158,11,0.06)] ${className}`}
    >
      <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 rounded-tl-xl border-l-2 border-t-2 border-amber-400/90" />
      <span className="pointer-events-none absolute right-0 top-0 h-3 w-3 rounded-tr-xl border-r-2 border-t-2 border-amber-400/90" />
      <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 rounded-bl-xl border-b-2 border-l-2 border-amber-400/90" />
      <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 rounded-br-xl border-b-2 border-r-2 border-amber-400/90" />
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
      className="group relative flex h-16 w-16 shrink-0 items-center justify-center focus:outline-none"
    >
      <svg
        viewBox="0 0 100 100"
        className={`absolute inset-0 h-full w-full ${
          active ? "animate-spin-fast" : "animate-spin-slow"
        }`}
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="#f59e0b"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="18 8 6 8"
        />
      </svg>
      <svg
        viewBox="0 0 100 100"
        className={`absolute inset-1.5 h-[calc(100%-12px)] w-[calc(100%-12px)] ${
          active ? "animate-spin-fast" : "animate-spin-rev"
        }`}
      >
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="#fbbf24"
          strokeOpacity="0.7"
          strokeWidth="2"
          strokeDasharray="30 14"
        />
      </svg>
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/80 transition ${
          voiceState === "listening"
            ? "bg-amber-400 text-black shadow-[0_0_28px_rgba(245,158,11,0.95)] scale-105"
            : voiceState === "speaking"
            ? "bg-amber-300 text-black shadow-[0_0_26px_rgba(251,191,36,0.9)]"
            : voiceState === "thinking"
            ? "bg-amber-500/40 text-amber-100 shadow-[0_0_22px_rgba(251,191,36,0.75)]"
            : "bg-amber-500/15 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.4)] group-hover:bg-amber-500/25"
        }`}
      >
        {voiceState === "listening" ? (
          <MicOff className="h-4 w-4" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
      </div>
    </button>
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
            active ? "h-5 bg-amber-400 animate-wave" : "h-1.5 bg-amber-500/30"
          }`}
          style={active ? { animationDelay: `${delay}s` } : undefined}
        />
      ))}
    </div>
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

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const recognitionTimeoutRef = useRef(null);
  const gotTranscriptRef = useRef(false);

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
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 1.03;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /Samantha|Karen|Serena|Moira|Google US English/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith("en"));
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
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: query, context: buildContext() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "API request failed");
      }
      setMessages((prev) => [...prev, { role: "friday", text: data.reply }]);
      speakText(data.reply);
    } catch (err) {
      const reply = `Couldn't reach Gemini right now (${err.message}).`;
      setMessages((prev) => [...prev, { role: "friday", text: reply }]);
      setVoiceState("ready");
    }
  };

  const toggleVoice = () => {
    if (recognitionTimeoutRef.current) {
      clearTimeout(recognitionTimeoutRef.current);
      recognitionTimeoutRef.current = null;
    }

    recognitionRef.current?.abort();

    if (voiceState === "listening") {
      setVoiceState("ready");
      return;
    }

    if (voiceState === "speaking") {
      window.speechSynthesis?.cancel();
      setVoiceState("ready");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          role: "friday",
          text: "Live mic capture isn't supported in this webview. Tap the text box and use your phone keyboard's mic button instead—I'll still speak back out loud.",
        },
      ]);
      return;
    }

    gotTranscriptRef.current = false;
    recognitionTimeoutRef.current = setTimeout(() => {
      recognitionTimeoutRef.current = null;
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        gotTranscriptRef.current = false;
        setVoiceState("listening");
      };

      recognition.onerror = (event) => {
        if (event.error === "aborted") return;
        setVoiceState("ready");
        const msg =
          event.error === "not-allowed"
            ? "Mic access is blocked. Check Settings → Safari → Microphone, or use your keyboard's mic key in the text box."
            : event.error === "no-speech"
            ? "Didn't hear anything—try tapping the mic again or use your keyboard dictation key."
            : `Mic issue (${event.error}). Try using your keyboard's mic button inside the text box—I'll still answer out loud.`;
        setMessages((prev) => [...prev, { role: "friday", text: msg }]);
      };

      recognition.onresult = (event) => {
        if (gotTranscriptRef.current) return;

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (!result?.isFinal) continue;

          const transcript = result[0]?.transcript?.trim() || "";
          if (transcript) {
            gotTranscriptRef.current = true;
            runCommand(transcript);
          }
          break;
        }
      };

      recognition.onend = () => {
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
        setVoiceState((s) => (s === "listening" ? "ready" : s));
      };

      try {
        recognition.start();
      } catch {
        setVoiceState("ready");
      }
    }, 100);
  };

  const openAlertCount = alerts.filter((a) => !a.done).length;
  const openTaskCount = tasks.filter((t) => !t.done).length;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05070b] text-amber-50 selection:bg-amber-500/30">
      <div className="hud-grid pointer-events-none fixed inset-0" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,158,11,0.16),transparent_48%)]" />
      <div className="hud-scanlines pointer-events-none fixed inset-0" />

      <div className="relative mx-auto max-w-5xl px-4 py-5 sm:px-6">
        <HudCard className="mb-5 px-4 py-3 sm:px-5">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <VoiceCore voiceState={voiceState} onClick={toggleVoice} />
              <div>
                <h1 className="font-hud text-xl font-bold tracking-[0.2em] text-amber-400 drop-shadow-[0_0_12px_rgba(245,158,11,0.45)]">
                  FRIDAY
                </h1>
                <p className="font-mono-hud text-[11px] uppercase tracking-[0.18em] text-amber-200/55">
                  Personal Hub • West Seneca, NY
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
                    ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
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
                <div className="font-hud flex items-center justify-end gap-1.5 text-sm tracking-wider text-amber-300">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  <span>{timeString}</span>
                </div>
                <p className="font-mono-hud text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  {dateString}
                </p>
              </div>
              <span
                className={`font-mono-hud rounded border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                  voiceState === "listening"
                    ? "border-amber-300 bg-amber-400/20 text-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.45)]"
                    : voiceState === "speaking"
                    ? "border-amber-300 bg-amber-500/25 text-amber-100"
                    : voiceState === "thinking"
                    ? "border-amber-400/60 bg-amber-500/15 text-amber-300"
                    : "border-amber-500/35 bg-amber-500/10 text-amber-400"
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
              <div className="mb-3 flex items-center justify-between border-b border-amber-500/15 pb-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-amber-400" />
                  <h2 className="font-hud text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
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
                          : "border-amber-500/20 bg-black/40 hover:border-amber-400/40"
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
                          className="text-amber-400 hover:text-amber-300"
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
                                alert.done ? "line-through text-zinc-500" : "text-amber-50"
                              }`}
                            >
                              {alert.title}
                            </p>
                            <span className="font-mono-hud text-[9px] tracking-[0.18em] text-amber-400/80">
                              {alert.tag}
                            </span>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5 text-amber-400/70" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
                          )}
                        </button>
                      </div>
                      {isOpen && (
                        <p className="border-t border-amber-500/10 px-3 py-2 text-xs leading-relaxed text-zinc-300/90">
                          {alert.summary}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </HudCard>

            <HudCard className="p-4">
              <div className="mb-3 border-b border-amber-500/15 pb-2">
                <h2 className="font-hud text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
                  Learning & Fitness
                </h2>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg border border-amber-500/15 bg-black/40 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs text-amber-50">
                      <BookOpen className="h-3.5 w-3.5 text-amber-400" />
                      AWS Security
                      <span className="font-mono-hud text-[11px] text-amber-400">
                        {awsSessions}/3
                      </span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setAwsSessions((v) => Math.max(0, v - 1))}
                        className="font-mono-hud rounded border border-zinc-700 px-2 text-xs text-zinc-300 hover:border-amber-400"
                      >
                        -
                      </button>
                      <button
                        onClick={() => setAwsSessions((v) => Math.min(3, v + 1))}
                        className="font-mono-hud rounded border border-amber-500/40 bg-amber-500/15 px-2 text-xs text-amber-300 hover:bg-amber-500/25"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.7)] transition-all"
                      style={{ width: `${(awsSessions / 3) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setWhoopChecked((v) => !v)}
                    className={`font-mono-hud flex items-center justify-between rounded-lg border px-3 py-2 text-[11px] uppercase tracking-wider transition ${
                      whoopChecked
                        ? "border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.2)]"
                        : "border-zinc-800 bg-black/40 text-zinc-400 hover:border-amber-500/40"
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
                        ? "border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.2)]"
                        : "border-zinc-800 bg-black/40 text-zinc-400 hover:border-amber-500/40"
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

                <div className="flex items-center justify-between rounded-lg border border-amber-500/15 bg-black/40 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-xs text-amber-50">
                    <Flame className="h-3.5 w-3.5 text-amber-400" />
                    Duolingo 2027
                    <span className="font-mono-hud text-amber-300">
                      {duolingoStreak}d
                    </span>
                  </span>
                  <button
                    onClick={() => setDuolingoStreak((s) => s + 1)}
                    className="font-mono-hud rounded border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-amber-300 hover:bg-amber-500/25"
                  >
                    +1 Day
                  </button>
                </div>
              </div>
            </HudCard>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            <HudCard className="p-4">
              <div className="mb-3 flex items-center justify-between border-b border-amber-500/15 pb-2">
                <h2 className="font-hud text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
                  Tasks ({openTaskCount} open)
                </h2>
                <div className="font-mono-hud flex gap-1 text-[10px] uppercase tracking-wider">
                  {["all", "open", "done"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setTaskFilter(f)}
                      className={`rounded px-2 py-0.5 transition ${
                        taskFilter === f
                          ? "border border-amber-500/40 bg-amber-500/20 text-amber-300"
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
                  className="flex-1 rounded-lg border border-amber-500/20 bg-black/50 px-3 py-2 text-xs text-amber-50 placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="font-mono-hud flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-black shadow-[0_0_16px_rgba(245,158,11,0.35)] hover:bg-amber-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>

              <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between rounded-lg border border-amber-500/15 bg-black/40 px-3 py-2 hover:border-amber-500/35"
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="flex flex-1 items-center gap-2 text-left"
                    >
                      {task.done ? (
                        <CheckCircle2 className="h-4 w-4 text-amber-400" />
                      ) : (
                        <Circle className="h-4 w-4 text-zinc-500" />
                      )}
                      <span
                        className={`text-xs ${
                          task.done ? "line-through text-zinc-500" : "text-amber-50/90"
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
              <div className="mb-3 flex flex-wrap gap-1.5 border-b border-amber-500/15 pb-3">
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
                    className="font-mono-hud rounded border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[10px] uppercase tracking-wider text-amber-300 transition hover:border-amber-400 hover:bg-amber-500/20 hover:shadow-[0_0_12px_rgba(245,158,11,0.25)]"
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
                        ? "ml-8 border border-amber-400/40 bg-amber-500/15 text-amber-100"
                        : "mr-4 border border-amber-500/15 bg-black/50 text-zinc-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span>{m.text}</span>
                      {m.copyText && (
                        <button
                          onClick={() => handleCopy(m.copyText, idx)}
                          className="shrink-0 rounded border border-amber-500/35 p-1 text-amber-300 hover:bg-amber-500/20"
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
                      ? "border-amber-300 bg-amber-400 text-black shadow-[0_0_18px_rgba(245,158,11,0.7)]"
                      : "border-amber-500/35 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                  }`}
                  title="Voice command"
                >
                  {voiceState === "listening" ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask FRIDAY anything or type 'Add task: ...'"
                  className="flex-1 rounded-lg border border-amber-500/20 bg-black/50 px-3 py-2 text-xs text-amber-50 placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-black shadow-[0_0_16px_rgba(245,158,11,0.35)] hover:bg-amber-400"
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

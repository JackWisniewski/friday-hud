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
} from "lucide-react";

const INITIAL_ALERTS = [
  {
    id: "whoop-support",
    title: "WHOOP Support reply still open",
    tag: "Action Needed",
    summary:
      "Support asked your preferred tier on Dec 29 right before your $216.41 WHOOP One order went through. Confirm One and ask to close out the $259.91 retry.",
    done: false,
  },
  {
    id: "mt-bank",
    title: "M&T Bank alert ($259.91 flagged)",
    tag: "Banking",
    summary:
      "Flagged charge reported Dec 25-27. Double-check your M&T statement once WHOOP confirms the duplicate retry is cleared.",
    done: false,
  },
  {
    id: "career",
    title: "Career & networking updates",
    tag: "Career",
    summary:
      "1 new LinkedIn profile view, Handshake 2027 job/internship prep reminder, and Investigative Analyst job insights.",
    done: false,
  },
];

const INITIAL_TASKS = [
  { id: 1, text: "Reply to WHOOP Support on tier", done: false },
  { id: 2, text: "Organize Gmail labels (Banking, Orders, Career, Learning)", done: false },
  { id: 3, text: "Complete weekly AWS security check-in", done: false },
  { id: 4, text: "Get FRIDAY Hub deployed to phone", done: false },
];

const WHOOP_DRAFT = `Hi Áine,

Thanks for following up. I went ahead and completed the WHOOP One order ($216.41) on Dec 29, so I'm all set on that tier. Could you confirm everything looks good on your end and make sure the earlier $259.91 charge retry is closed out?

Thanks,
Jack`;

export default function App() {
  const [now, setNow] = useState(new Date());
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [expandedAlert, setExpandedAlert] = useState("whoop-support");

  const [awsSessions, setAwsSessions] = useState(1);
  const [whoopChecked, setWhoopChecked] = useState(false);
  const [gymDone, setGymDone] = useState(false);
  const [duolingoStreak, setDuolingoStreak] = useState(0);

  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTask, setNewTask] = useState("");
  const [taskFilter, setTaskFilter] = useState("all");

  const [messages, setMessages] = useState([
    {
      role: "friday",
      text: "Hey Jack. FRIDAY is live. Ask what's on your plate, draft your WHOOP reply, or type 'Add task: ...' to update your list.",
    },
  ]);
  const [input, setInput] = useState("");
  const [voiceState, setVoiceState] = useState("ready"); // ready | listening | thinking
  const [copiedId, setCopiedId] = useState(null);

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);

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

  const runCommand = (rawText) => {
    const query = rawText.trim();
    if (!query) return;

    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setInput("");
    setVoiceState("thinking");

    setTimeout(() => {
      const lower = query.toLowerCase();
      let reply = "";
      let copyText = null;

      if (lower.startsWith("add task:") || lower.startsWith("add:")) {
        const taskText = query.split(":").slice(1).join(":").trim();
        if (taskText) {
          addTask(taskText);
          reply = `Added "${taskText}" to your task list.`;
        } else {
          reply = "Tell me what you want to add after the colon, like: Add task: Call dentist";
        }
      } else if (lower.includes("whoop") || lower.includes("draft")) {
        reply = WHOOP_DRAFT;
        copyText = WHOOP_DRAFT;
      } else if (lower.includes("plate") || lower.includes("status") || lower.includes("today")) {
        const openTasks = tasks.filter((t) => !t.done).length;
        const openAlerts = alerts.filter((a) => !a.done).length;
        reply = `You've got ${openAlerts} open inbox alerts and ${openTasks} open tasks. Biggest one is replying to WHOOP Support so the $259.91 retry gets closed out.`;
      } else if (lower.includes("aws") || lower.includes("study")) {
        reply =
          "Quick AWS security plan for this week:\n1. Review IAM least-privilege policies (20 min)\n2. Walk through CloudTrail + GuardDuty basics (25 min)\n3. Log one session in your tracker above.";
      } else {
        reply =
          "I'm running in local mode right now. Next step is connecting the Gemini API backend so I can answer anything live—for now try 'What's on my plate?', 'Draft WHOOP reply', 'AWS study plan', or 'Add task: ...'.";
      }

      setMessages((prev) => [...prev, { role: "friday", text: reply, copyText }]);
      setVoiceState("ready");
    }, 350);
  };

  const toggleVoice = () => {
    if (voiceState === "listening") {
      recognitionRef.current?.stop();
      setVoiceState("ready");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          role: "friday",
          text: "Your browser doesn't support live voice capture here. Open the deployed HTTPS Vercel link on your phone or Chrome to use the mic.",
        },
      ]);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    recognition.onstart = () => setVoiceState("listening");
    recognition.onerror = () => setVoiceState("ready");
    recognition.onend = () => setVoiceState((s) => (s === "listening" ? "ready" : s));
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      runCommand(transcript);
    };

    recognition.start();
  };

  const openAlertCount = alerts.filter((a) => !a.done).length;
  const openTaskCount = tasks.filter((t) => !t.done).length;

  return (
    <div className="min-h-screen bg-[#0a0c10] text-amber-50 font-sans selection:bg-amber-500/30">
      {/* Subtle amber ambient glow */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.09),transparent_50%)]" />

      <div className="relative mx-auto max-w-5xl px-4 py-5 sm:px-6">
        {/* Top Bar */}
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/20 bg-[#11151d]/90 px-4 py-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <div
              className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                voiceState === "listening"
                  ? "border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.7)] animate-pulse"
                  : voiceState === "thinking"
                  ? "border-amber-300/80 animate-spin"
                  : "border-amber-500/60"
              }`}
            >
              <div className="h-3 w-3 rounded-full bg-amber-400" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-wider text-amber-400">
                FRIDAY HUB
              </h1>
              <p className="text-xs text-zinc-400">West Seneca, NY</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-zinc-300">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span>{dateString}</span>
              <span className="font-mono text-amber-300">{timeString}</span>
            </div>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-amber-300">
              {voiceState}
            </span>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-4 lg:col-span-5">
            {/* Priority Inbox & Alerts */}
            <section className="rounded-2xl border border-amber-500/20 bg-[#11151d]/90 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-amber-400" />
                  <h2 className="text-sm font-semibold text-amber-100">
                    Priority Inbox ({openAlertCount})
                  </h2>
                </div>
                <span className="text-[10px] text-zinc-500">Snapshot</span>
              </div>

              <div className="space-y-2">
                {alerts.map((alert) => {
                  const isOpen = expandedAlert === alert.id;
                  return (
                    <div
                      key={alert.id}
                      className={`rounded-xl border transition ${
                        alert.done
                          ? "border-zinc-800 bg-zinc-900/40 opacity-60"
                          : "border-amber-500/15 bg-black/30"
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
                            <p className={`text-xs font-medium ${alert.done ? "line-through text-zinc-500" : "text-zinc-100"}`}>
                              {alert.title}
                            </p>
                            <span className="text-[10px] text-amber-400/80">{alert.tag}</span>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5 text-zinc-500" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
                          )}
                        </button>
                      </div>
                      {isOpen && (
                        <p className="border-t border-zinc-800/80 px-3 py-2 text-xs leading-relaxed text-zinc-400">
                          {alert.summary}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Weekly Learning & Fitness */}
            <section className="rounded-2xl border border-amber-500/20 bg-[#11151d]/90 p-4">
              <h2 className="mb-3 text-sm font-semibold text-amber-100">
                Learning & Fitness
              </h2>

              <div className="space-y-3">
                {/* AWS */}
                <div className="rounded-xl border border-zinc-800 bg-black/30 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs text-zinc-200">
                      <BookOpen className="h-3.5 w-3.5 text-amber-400" />
                      AWS Security ({awsSessions}/3 this week)
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setAwsSessions((v) => Math.max(0, v - 1))}
                        className="rounded border border-zinc-700 px-1.5 text-xs text-zinc-300 hover:border-amber-400"
                      >
                        -
                      </button>
                      <button
                        onClick={() => setAwsSessions((v) => Math.min(3, v + 1))}
                        className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 text-xs text-amber-300 hover:bg-amber-500/20"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full bg-amber-400 transition-all"
                      style={{ width: `${(awsSessions / 3) * 100}%` }}
                    />
                  </div>
                </div>

                {/* WHOOP & Gym */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setWhoopChecked((v) => !v)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition ${
                      whoopChecked
                        ? "border-amber-400 bg-amber-500/15 text-amber-200"
                        : "border-zinc-800 bg-black/30 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    <span>WHOOP Check</span>
                    {whoopChecked ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => setGymDone((v) => !v)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition ${
                      gymDone
                        ? "border-amber-400 bg-amber-500/15 text-amber-200"
                        : "border-zinc-800 bg-black/30 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <Dumbbell className="h-3.5 w-3.5" />
                      Workout
                    </span>
                    {gymDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {/* Duolingo */}
                <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black/30 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-xs text-zinc-200">
                    <Flame className="h-3.5 w-3.5 text-amber-400" />
                    Duolingo 2027 Streak: {duolingoStreak} days
                  </span>
                  <button
                    onClick={() => setDuolingoStreak((s) => s + 1)}
                    className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-300 hover:bg-amber-500/20"
                  >
                    +1 Day
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            {/* Tasks */}
            <section className="rounded-2xl border border-amber-500/20 bg-[#11151d]/90 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-amber-100">
                  Tasks ({openTaskCount} open)
                </h2>
                <div className="flex gap-1 text-[11px]">
                  {["all", "open", "done"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setTaskFilter(f)}
                      className={`rounded-md px-2 py-0.5 capitalize ${
                        taskFilter === f
                          ? "bg-amber-500/20 text-amber-300"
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
                  className="flex-1 rounded-xl border border-zinc-800 bg-black/40 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-amber-500/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-black hover:bg-amber-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>

              <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-black/30 px-3 py-2"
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
                          task.done ? "line-through text-zinc-500" : "text-zinc-200"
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
            </section>

            {/* FRIDAY Console */}
            <section className="flex flex-1 flex-col rounded-2xl border border-amber-500/20 bg-[#11151d]/90 p-4">
              <div className="mb-3 flex flex-wrap gap-1.5">
                {[
                  "What's on my plate?",
                  "Draft WHOOP reply",
                  "AWS study plan",
                ].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => runCommand(chip)}
                    className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] text-amber-300 hover:bg-amber-500/20"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="mb-3 max-h-56 flex-1 space-y-2 overflow-y-auto pr-1">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "ml-8 border border-amber-500/30 bg-amber-500/10 text-amber-100"
                        : "mr-4 border border-zinc-800 bg-black/40 text-zinc-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span>{m.text}</span>
                      {m.copyText && (
                        <button
                          onClick={() => handleCopy(m.copyText, idx)}
                          className="shrink-0 rounded-md border border-amber-500/30 p-1 text-amber-300 hover:bg-amber-500/20"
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
                  runCommand(input);
                }}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={toggleVoice}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                    voiceState === "listening"
                      ? "border-amber-400 bg-amber-500 text-black"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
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
                  placeholder="Ask FRIDAY or type 'Add task: ...'"
                  className="flex-1 rounded-xl border border-zinc-800 bg-black/40 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-amber-500/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-black hover:bg-amber-400"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

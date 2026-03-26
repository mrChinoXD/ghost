import { useState, useEffect, useRef, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { register } from "@tauri-apps/plugin-global-shortcut";
import { getCurrentWindow } from "@tauri-apps/api/window";
import ReactMarkdown from "react-markdown";
import TextareaAutosize from "react-textarea-autosize";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const API_KEY_STORAGE = "ghost_api_key";
const SYSTEM_STORAGE = "ghost_system";
const OPACITY_STORAGE = "ghost_opacity";

const DEFAULT_SYSTEM =
  "You are Ghost — a silent AI assistant visible only to the user. Give concise, direct answers. Use markdown when it helps. Be the smartest person in the room that nobody knows about.";

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem(API_KEY_STORAGE) || ""
  );
  const [systemPrompt, setSystemPrompt] = useState(
    () => localStorage.getItem(SYSTEM_STORAGE) || DEFAULT_SYSTEM
  );
  const [opacity, setOpacityState] = useState(
    () => Number(localStorage.getItem(OPACITY_STORAGE) || "0.9")
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const win = getCurrentWindow();

  // Register global hotkey
  useEffect(() => {
    register("CommandOrControl+Shift+G", async () => {
      const visible = await win.isVisible();
      if (visible) {
        await win.hide();
      } else {
        await win.show();
        await win.setFocus();
      }
    }).catch(console.error);
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Persist settings
  useEffect(() => {
    localStorage.setItem(API_KEY_STORAGE, apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem(SYSTEM_STORAGE, systemPrompt);
  }, [systemPrompt]);

  const setOpacity = useCallback(
    async (val: number) => {
      setOpacityState(val);
      localStorage.setItem(OPACITY_STORAGE, String(val));
      try {
        await win.setOpacity(val);
      } catch {}
    },
    [win]
  );

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    if (!apiKey) {
      setShowSettings(true);
      return;
    }

    const userMsg: Message = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await invoke<string>("ask_claude", {
        apiKey,
        prompt: input.trim(),
        system: systemPrompt,
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ Error: ${err}`,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
    if (e.key === "Escape") {
      setShowSettings(false);
    }
  };

  const clearChat = () => setMessages([]);

  return (
    <div className="ghost-window">
      {/* Header */}
      <div
        className="drag-region flex items-center justify-between px-4 py-3 border-b border-white/5"
        style={{ paddingTop: "env(titlebar-area-height, 12px)" }}
      >
        <div className="flex items-center gap-2 no-drag">
          <div className="w-2 h-2 rounded-full bg-purple-400 opacity-70" />
          <span className="text-white/40 text-xs font-medium tracking-widest uppercase">
            ghost
          </span>
        </div>
        <div className="flex items-center gap-2 no-drag">
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="text-white/25 hover:text-white/60 text-xs transition-colors px-1"
              title="Clear chat"
            >
              clear
            </button>
          )}
          <button
            onClick={() => setShowSettings((s) => !s)}
            className="text-white/25 hover:text-white/60 transition-colors"
            title="Settings"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="border-b border-white/5 px-4 py-3 space-y-3">
          <div>
            <label className="text-white/30 text-xs block mb-1">
              Anthropic API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
              className="no-drag w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white/80 text-xs outline-none focus:border-purple-500/50 transition-colors"
            />
          </div>
          <div>
            <label className="text-white/30 text-xs block mb-1">
              System Prompt
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={3}
              className="no-drag w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white/80 text-xs outline-none focus:border-purple-500/50 transition-colors resize-none"
            />
          </div>
          <div>
            <label className="text-white/30 text-xs block mb-1">
              Opacity — {Math.round(opacity * 100)}%
            </label>
            <input
              type="range"
              min="0.3"
              max="1"
              step="0.05"
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="no-drag w-full accent-purple-500"
            />
          </div>
          <p className="text-white/20 text-xs">
            Shortcut: ⌘⇧G to show/hide
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && !loading && (
          <div className="flex items-center justify-center h-full">
            <p className="text-white/15 text-sm text-center">
              Ask anything.
              <br />
              <span className="text-white/10 text-xs">⌘⇧G to hide</span>
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`px-3 py-2 text-xs leading-relaxed ${
              msg.role === "user"
                ? "msg-user text-white/80 ml-6"
                : "msg-assistant text-white/70 mr-6"
            }`}
          >
            {msg.role === "assistant" ? (
              <div className="prose-ghost">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            ) : (
              msg.content
            )}
          </div>
        ))}

        {loading && (
          <div className="msg-assistant px-3 py-3 mr-6">
            <div className="flex gap-1 items-center">
              <div className="w-1.5 h-1.5 rounded-full bg-purple-400 dot-1" />
              <div className="w-1.5 h-1.5 rounded-full bg-purple-400 dot-2" />
              <div className="w-1.5 h-1.5 rounded-full bg-purple-400 dot-3" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-3 pb-3">
        <div className="bg-white/5 border border-white/08 rounded-xl flex items-end gap-2 px-3 py-2">
          <TextareaAutosize
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything… (Enter to send, Shift+Enter for newline)"
            maxRows={6}
            className="no-drag flex-1 bg-transparent text-white/80 text-xs resize-none outline-none placeholder-white/20 leading-relaxed"
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="no-drag mb-0.5 p-1.5 rounded-lg bg-purple-600/70 hover:bg-purple-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex-shrink-0"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
            >
              <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

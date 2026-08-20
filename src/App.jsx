import { useState, useRef, useEffect } from "react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

const EXAMPLE_QUERIES = [
  "What conversations do I have in Slack?",
  "Show me my recent emails.",
  "Find the file budget_2025.xlsx in my Drive.",
  "Schedule a 30-minute meeting with everyone on the project next week.",
  "Find the most recent email about timelines and post a summary to the Slack engineering channel.",
];

function ToolCallCard({ call, index }) {
  const [open, setOpen] = useState(false);
  const hasError = !!call.error;

  return (
    <div
      style={{
        border: `1px solid ${hasError ? "#fca5a5" : "#e5e7eb"}`,
        borderRadius: 8,
        overflow: "hidden",
        marginBottom: 6,
        background: hasError ? "#fff5f5" : "#f9fafb",
      }}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 12px",
          background: "none",
          border: "none",
          cursor: "pointer",
          textAlign: "left",
          fontSize: 13,
        }}
      >
        <span
          style={{
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: hasError ? "#ef4444" : "#10b981",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>
            {hasError ? "!" : index + 1}
          </span>
        </span>
        <span style={{ fontFamily: "monospace", color: "#374151", fontWeight: 500 }}>
          {call.name}
        </span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 11,
            color: hasError ? "#ef4444" : "#6b7280",
            background: hasError ? "#fee2e2" : "#e5e7eb",
            padding: "2px 8px",
            borderRadius: 10,
          }}
        >
          {hasError ? "error" : "ok"}
        </span>
        <span style={{ color: "#9ca3af", fontSize: 11 }}>{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div style={{ padding: "0 12px 12px", fontSize: 12 }}>
          <div style={{ marginBottom: 8 }}>
            <div style={{ color: "#6b7280", marginBottom: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", fontSize: 11 }}>
              Arguments
            </div>
            <pre
              style={{
                background: "#1e1e2e",
                color: "#cdd6f4",
                padding: 10,
                borderRadius: 6,
                overflow: "auto",
                fontSize: 12,
                margin: 0,
                maxHeight: 150,
              }}
            >
              {JSON.stringify(call.arguments, null, 2)}
            </pre>
          </div>
          {hasError ? (
            <div>
              <div style={{ color: "#ef4444", marginBottom: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", fontSize: 11 }}>
                Error
              </div>
              <pre
                style={{
                  background: "#fee2e2",
                  color: "#991b1b",
                  padding: 10,
                  borderRadius: 6,
                  overflow: "auto",
                  fontSize: 12,
                  margin: 0,
                }}
              >
                {call.error}
              </pre>
            </div>
          ) : (
            <div>
              <div style={{ color: "#6b7280", marginBottom: 4, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", fontSize: 11 }}>
                Result
              </div>
              <pre
                style={{
                  background: "#1e1e2e",
                  color: "#a6e3a1",
                  padding: 10,
                  borderRadius: 6,
                  overflow: "auto",
                  fontSize: 12,
                  margin: 0,
                  maxHeight: 200,
                }}
              >
                {JSON.stringify(call.result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  const isSystem = msg.role === "system";

  if (isSystem) return null;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isUser ? "flex-end" : "flex-start",
        marginBottom: 20,
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: "#9ca3af",
          marginBottom: 4,
          paddingLeft: isUser ? 0 : 4,
          paddingRight: isUser ? 4 : 0,
          fontWeight: 500,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
        {isUser ? "You" : "Assistant"}
      </div>
      <div
        style={{
          maxWidth: "80%",
          padding: "12px 16px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          background: isUser ? "#2563eb" : "#f3f4f6",
          color: isUser ? "#fff" : "#111827",
          fontSize: 14,
          lineHeight: 1.6,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
        }}
      >
        {msg.content}
      </div>
      {msg.tool_calls && msg.tool_calls.length > 0 && (
        <div style={{ maxWidth: "80%", marginTop: 8, width: "100%" }}>
          <div
            style={{
              fontSize: 11,
              color: "#6b7280",
              marginBottom: 6,
              paddingLeft: 4,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Tool Calls ({msg.tool_calls.length})
          </div>
          {msg.tool_calls.map((tc, i) => (
            <ToolCallCard key={i} call={tc} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", marginBottom: 20 }}>
      <div
        style={{
          padding: "12px 16px",
          borderRadius: "18px 18px 18px 4px",
          background: "#f3f4f6",
          display: "flex",
          gap: 4,
          alignItems: "center",
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#9ca3af",
              display: "inline-block",
              animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const query = text || input.trim();
    if (!query || loading) return;

    setInput("");
    setError(null);

    const userMsg = { role: "user", content: query };
    const newHistory = [...conversationHistory, userMsg];

    setMessages((prev) => [...prev, { role: "user", content: query }]);
    setLoading(true);

    try {
      const res = await fetch(`${BACKEND_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newHistory }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Server error ${res.status}`);
      }

      const data = await res.json();
      const assistantMsg = data.messages[data.messages.length - 1];
      const toolCalls = data.tool_calls || [];

      setConversationHistory([
        ...newHistory,
        { role: "assistant", content: assistantMsg.content },
      ]);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: assistantMsg.content, tool_calls: toolCalls },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleReset = async () => {
    setMessages([]);
    setConversationHistory([]);
    setError(null);
    await fetch(`${BACKEND_URL}/reset`, { method: "POST" }).catch(() => {});
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #fff; }
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        textarea:focus { outline: none; }
        button:hover { opacity: 0.85; }
      `}</style>

      <div style={{ display: "flex", flexDirection: "column", height: "100vh", maxWidth: 780, margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#fff",
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "linear-gradient(135deg, #2563eb, #7c3aed)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ color: "#fff", fontSize: 16 }}>⚡</span>
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>
                  AI Tool Orchestrator
                </div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>
                  Gmail · Slack · Drive · Calendar · Linear · GitHub · Perplexity
                </div>
              </div>
            </div>
          </div>
          {!isEmpty && (
            <button
              onClick={handleReset}
              style={{
                fontSize: 13,
                color: "#6b7280",
                background: "#f3f4f6",
                border: "none",
                borderRadius: 8,
                padding: "6px 12px",
                cursor: "pointer",
                fontWeight: 500,
              }}
            >
              New chat
            </button>
          )}
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "24px 20px",
          }}
        >
          {isEmpty ? (
            <div style={{ textAlign: "center", paddingTop: 60 }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>⚡</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#111827", marginBottom: 8 }}>
                What can I help you with?
              </div>
              <div style={{ fontSize: 14, color: "#6b7280", marginBottom: 32 }}>
                I can orchestrate tools across Gmail, Slack, Drive, Calendar, Linear, GitHub, and more.
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 500, margin: "0 auto" }}>
                {EXAMPLE_QUERIES.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    style={{
                      padding: "10px 16px",
                      borderRadius: 10,
                      border: "1px solid #e5e7eb",
                      background: "#f9fafb",
                      color: "#374151",
                      fontSize: 13,
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => (e.target.style.background = "#f3f4f6")}
                    onMouseLeave={(e) => (e.target.style.background = "#f9fafb")}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <Message key={i} msg={msg} />
              ))}
              {loading && <TypingIndicator />}
              {error && (
                <div
                  style={{
                    background: "#fee2e2",
                    color: "#991b1b",
                    padding: "10px 14px",
                    borderRadius: 8,
                    fontSize: 13,
                    marginBottom: 16,
                  }}
                >
                  {error}
                </div>
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div
          style={{
            padding: "12px 20px 20px",
            borderTop: "1px solid #e5e7eb",
            background: "#fff",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 10,
              alignItems: "flex-end",
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: 14,
              padding: "10px 14px",
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask anything — search emails, post to Slack, check calendar..."
              disabled={loading}
              rows={1}
              style={{
                flex: 1,
                border: "none",
                background: "none",
                fontSize: 14,
                color: "#111827",
                resize: "none",
                lineHeight: 1.5,
                maxHeight: 120,
                overflow: "auto",
                fontFamily: "inherit",
              }}
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: input.trim() && !loading ? "#2563eb" : "#e5e7eb",
                border: "none",
                cursor: input.trim() && !loading ? "pointer" : "default",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transition: "background 0.15s",
              }}
            >
              <span style={{ color: "#fff", fontSize: 16, lineHeight: 1 }}>↑</span>
            </button>
          </div>
          <div style={{ fontSize: 11, color: "#9ca3af", textAlign: "center", marginTop: 8 }}>
            Built by Michael Amay · Powered by GPT-4.1-mini · 191 tools across 7 services
          </div>
        </div>
      </div>
    </>
  );
}

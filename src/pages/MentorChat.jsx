import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import DashboardNavbar from '../components/DashboardNavbar';
import '../styles/MentorChat.css';

// ── Welcome message shown on first load ──────────────────────────────────────
const WELCOME_MESSAGE = {
  id: 0,
  role: 'assistant',
  content: "Hi! I'm your AI Mentor 🎓 Ask me anything about learning, careers, projects, or roadmaps.",
};

// ── TypingIndicator sub-component ────────────────────────────────────────────
// Three animated dots shown while the AI is generating a reply.
function TypingIndicator() {
  return (
    <div className="chat-message chat-message--ai">
      <div className="chat-avatar">🤖</div>
      <div className="chat-bubble chat-bubble--ai typing-bubble">
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
      </div>
    </div>
  );
}

// ── ChatMessage sub-component ─────────────────────────────────────────────────
// Renders a single message bubble — user on the right, AI on the left.
function ChatMessageItem({ message }) {
  const isUser = message.role === 'user';
  // Message timestamp: prefer explicit timestamp, then created_at, then id fallback
  const ts = message.timestamp ?? message.created_at ?? message.id;
  const timeStr = ts ? new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
  // Render message content — for assistant messages we render markdown;
  // for user messages we keep plain text to avoid surprises.
  const renderContent = () => {
    const text = typeof message.content === 'string' ? message.content : String(message.content ?? '');
    if (!isUser) {
      return parseMarkdownToNodes(text);
    }
    return text;
  };

  return (
    <div className={`chat-message ${isUser ? 'chat-message--user' : 'chat-message--ai'}`}>
      {!isUser && <div className="chat-avatar">🤖</div>}
      <div className={`chat-bubble ${isUser ? 'chat-bubble--user' : 'chat-bubble--ai'}`}>
        <div className="chat-bubble-content">{renderContent()}</div>
        <div className="chat-message-time">{timeStr}</div>
      </div>
      {isUser && <div className="chat-avatar chat-avatar--user">🧑‍💻</div>}
    </div>
  );
}

/*
  Minimal, safe markdown -> React nodes renderer.
  - Avoids using external libraries to keep the app runnable without new installs.
  - Supports headings (#), bullets (-), numbered lists, bold **text**, inline code `code`, and fenced code blocks ```.
  - Escapes HTML to prevent XSS.
*/
function parseMarkdownToNodes(md) {
  // Escape HTML
  const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const parts = md.split(/```([\s\S]*?)```/g); // split into text and code blocks
  const nodes = [];
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      // Code block (raw)
      const code = parts[i];
      nodes.push(
        <pre key={`code-${i}`} className="chat-code-block"><code>{code}</code></pre>
      );
      continue;
    }
    const text = parts[i];
    if (!text) continue;

    // Process line by line for headings and lists
    const lines = text.split(/\r?\n/);
    let listBuffer = null; // {type: 'ul'|'ol', items: []}
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.match(/^#{1,6}\s+/)) {
        // Heading
        const level = Math.min(6, (trimmed.match(/^#+/) || [''])[0].length);
        const content = trimmed.replace(/^#{1,6}\s+/, '');
        const Tag = `h${level}`;
        nodes.push(<Tag key={`h-${i}-${idx}`} className="chat-md-heading">{parseInline(content)}</Tag>);
        return;
      }
      const ulMatch = trimmed.match(/^[-*]\s+(.*)/);
      const olMatch = trimmed.match(/^\d+\.\s+(.*)/);
      if (ulMatch) {
        if (!listBuffer) listBuffer = { type: 'ul', items: [] };
        listBuffer.items.push(parseInline(ulMatch[1]));
        return;
      }
      if (olMatch) {
        if (!listBuffer) listBuffer = { type: 'ol', items: [] };
        listBuffer.items.push(parseInline(olMatch[1]));
        return;
      }
      // Flush list buffer if present
      if (listBuffer) {
        const key = `list-${i}-${idx}`;
        if (listBuffer.type === 'ul') {
          nodes.push(<ul key={key} className="chat-md-list">{listBuffer.items.map((it, j) => <li key={j}>{it}</li>)}</ul>);
        } else {
          nodes.push(<ol key={key} className="chat-md-list">{listBuffer.items.map((it, j) => <li key={j}>{it}</li>)}</ol>);
        }
        listBuffer = null;
      }
      // Paragraph or plain line
      if (trimmed === '') {
        nodes.push(<br key={`br-${i}-${idx}`} />);
      } else {
        nodes.push(<p key={`p-${i}-${idx}`} className="chat-md-paragraph">{parseInline(trimmed)}</p>);
      }
    });
    // flush any remaining list
    if (listBuffer) {
      const key = `list-${i}-end`;
      if (listBuffer.type === 'ul') {
        nodes.push(<ul key={key} className="chat-md-list">{listBuffer.items.map((it, j) => <li key={j}>{it}</li>)}</ul>);
      } else {
        nodes.push(<ol key={key} className="chat-md-list">{listBuffer.items.map((it, j) => <li key={j}>{it}</li>)}</ol>);
      }
      listBuffer = null;
    }
  }
  return nodes;

  // Inline parsing for bold **text** and inline code `code`
  function parseInline(str) {
    const parts = [];
    let rest = str;
    let idx = 0;
    while (rest.length) {
      const bold = rest.match(/\*\*(.+?)\*\*/);
      const code = rest.match(/`([^`]+)`/);
      let next;
      if (bold && (!code || bold.index < code.index)) {
        if (bold.index > 0) parts.push(escapeAndText(rest.slice(0, bold.index)));
        parts.push(<strong key={`b-${idx}`}>{escapeAndText(bold[1])}</strong>);
        rest = rest.slice(bold.index + bold[0].length);
      } else if (code) {
        if (code.index > 0) parts.push(escapeAndText(rest.slice(0, code.index)));
        parts.push(<code key={`c-${idx}`} className="chat-inline-code">{escapeAndText(code[1])}</code>);
        rest = rest.slice(code.index + code[0].length);
      } else {
        parts.push(escapeAndText(rest));
        rest = '';
      }
      idx++;
    }
    return parts;
  }

  function escapeAndText(s) {
    // Return plain text node with HTML escaped
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}

// ── Main MentorChat component ─────────────────────────────────────────────────
function MentorChat() {
  // Local storage key for storing chats
  const STORAGE_KEY = 'mentor_chats_v1';

  // chats: array of {id, title, created_at, messages: []}
  const [chats, setChats] = useState([]);
  // activeChatId: id of the selected chat (null when none)
  const [activeChatId, setActiveChatId] = useState(null);
  const [input, setInput]         = useState('');
  const [loading, setLoading]     = useState(false);
  const bottomRef                 = useRef(null);
  const inputRef                  = useRef(null);

  // Generate a compact unique id string. Using Date.now alone can collide
  // when operations happen within the same millisecond, so include a
  // small random suffix to avoid duplicate ids.
  const makeId = () => `${Date.now().toString(36)}-${Math.floor(Math.random()*90000+10000).toString(36)}`;

  // Auto-scroll to the latest message whenever the active chat messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats, activeChatId, loading]);

  // Auto-resize textarea to fit content
  const adjustTextareaHeight = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const next = Math.min(el.scrollHeight, 240);
    el.style.height = next + 'px';
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [input]);

  // NOTE: Auto-scroll logic above triggers when `chats` or `activeChatId` change.
  // We also call a short timeout-based scroll after sending/receiving messages
  // to ensure the newly appended DOM node is present before scrolling.

  // Load chats from localStorage on first mount (defensive JSON.parse)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        // Initialize with a single empty chat containing the welcome message
        const initial = [
          {
            id: Date.now(),
            title: 'New Chat',
            created_at: new Date().toISOString(),
            messages: [WELCOME_MESSAGE],
          },
        ];
        setChats(initial);
        setActiveChatId(initial[0].id);
        return;
      }

      const parsed = JSON.parse(raw);
      // Defensive normalization: ensure an array of chats
      if (!Array.isArray(parsed)) throw new Error('Invalid chats format');
      const normalized = parsed.map(c => ({
        id: c.id ?? makeId(),
        title: c.title ?? 'New Chat',
        created_at: c.created_at ?? new Date().toISOString(),
        messages: Array.isArray(c.messages) ? c.messages.map(m => ({
          id: m.id ?? makeId(),
          role: m.role ?? 'assistant',
          content: m.content ?? '',
          timestamp: m.timestamp ?? m.created_at ?? m.id,
        })) : [],
      }));
      setChats(normalized);
      setActiveChatId(normalized.length ? normalized[0].id : null);
    } catch (err) {
      // If parsing fails, reset storage to a single safe chat
      const fallback = [
        {
          id: Date.now(),
          title: 'New Chat',
          created_at: new Date().toISOString(),
          messages: [WELCOME_MESSAGE],
        },
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
      setChats(fallback);
      setActiveChatId(fallback[0].id);
    }
  }, []);

  // Persist chats to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    } catch (err) {
      console.warn('Failed saving chats to localStorage', err);
    }
  }, [chats]);

  // Helper: find the active chat object; always return a safe object
  const getActiveChat = () => {
    const chat = chats.find(c => c.id === activeChatId);
    if (chat) return chat;
    return { id: null, title: 'New Chat', created_at: new Date().toISOString(), messages: [WELCOME_MESSAGE] };
  };

  // Active conversation logic: `activeChatId` is the source of truth for
  // which conversation is shown. Use `getActiveChat()` to safely read the
  // active conversation even when state is empty or malformed.

  // Create a new empty conversation and select it
  // Create and return the new chat id so callers can use it synchronously.
  const createNewChat = () => {
    const id = makeId();
    const newChat = {
      id,
      title: 'New Chat',
      created_at: new Date().toISOString(),
      messages: [],
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(id);
    setInput('');
    return id;
  };

  // Delete a conversation by id. Removes from state and localStorage (persisted via effect).
  const deleteChat = (chatId) => {
    setChats(prev => {
      const next = prev.filter(c => c.id !== chatId);
      // If the deleted chat was active, select the first available chat or clear selection
      if (activeChatId === chatId) {
        setActiveChatId(next.length ? next[0].id : null);
      }
      return next;
    });
  };

  // Deletion flow: remove from React state; persistence to localStorage is
  // handled automatically by the `useEffect` watching `chats`.

  // Update messages for a chat by id using an updater function
  const updateChatMessages = (chatId, updater) => {
    setChats(prev => prev.map(c => {
      if (c.id !== chatId) return c;
      const next = { ...c, messages: updater(Array.isArray(c.messages) ? c.messages : []) };
      // Auto-generate title from first user message if needed
      if ((!next.title || next.title === 'New Chat') && next.messages.length) {
        const firstUser = next.messages.find(m => m.role === 'user');
        if (firstUser) next.title = firstUser.content.slice(0, 60) || 'New Chat';
      }
      return next;
    }));
  };

  // Send message for the active chat. Preserves backend call and appends both messages.
  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    // Ensure there is an active chat; create one if missing and use its id.
    let targetId = activeChatId;
    if (!targetId) {
      // createNewChat returns the created id synchronously so we can use it
      targetId = createNewChat();
    }

    // Create user message and append optimistically (include timestamp)
    const now = new Date().toISOString();
    const userMsg = { id: makeId(), role: 'user', content: text, timestamp: now };
    updateChatMessages(targetId, (msgs) => [...msgs, userMsg]);
    setInput('');
    setLoading(true);

    // Build history from this chat's messages (excluding any welcome placeholder)
    const currentChat = (chats.find(c => c.id === targetId) || { messages: [] });
    const history = (Array.isArray(currentChat.messages) ? currentChat.messages : [])
      .filter(m => m.id !== 0) // skip welcome message id marker
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const response = await axios.post('http://127.0.0.1:8000/chat', {
        message: text,
        history: history.slice(0, -1), // follow existing backend API expectation
      });

      const aiMsg = {
        id: makeId(),
        role: 'assistant',
        content: response.data.reply,
        timestamp: new Date().toISOString(),
      };
      updateChatMessages(targetId, (msgs) => [...msgs, aiMsg]);
      // Ensure the UI scrolls to the new assistant message
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch (err) {
      // Append a safe error assistant message; do not crash
      updateChatMessages(targetId, (msgs) => [
        ...msgs,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: '⚠️ Something went wrong. Please make sure the backend is running.',
          timestamp: new Date().toISOString(),
        },
      ]);
      console.warn('sendMessage error', err);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
      // Scroll to bottom after send completes
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  // Allow sending with Enter key (Shift+Enter adds a newline)
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };
  // Messages to render: messages from the active chat or the welcome message
  const activeChat = getActiveChat();
  const renderedMessages = Array.isArray(activeChat.messages) && activeChat.messages.length ? activeChat.messages : [WELCOME_MESSAGE];

  return (
    <>
      <DashboardNavbar />
      <div className="mentor-chat-page">
        <div className="mentor-chat-inner">

          {/* ── Left sidebar for chat list (minimal, safe UI) ── */}
          <aside className="chat-sidebar">
            <div className="chat-sidebar-header">
              <h3>Chats</h3>
              <button className="new-chat-btn" onClick={createNewChat}>+ New Chat</button>
            </div>
            <div className="chat-list">
              {Array.isArray(chats) && chats.length ? (
                chats.map(c => (
                  <div
                    key={c.id}
                    className={`chat-list-item ${c.id === activeChatId ? 'active' : ''}`}
                    onClick={() => setActiveChatId(c.id)}
                    title={c.title}
                  >
                    <div className="chat-list-row">
                      <div className="chat-list-title">{c.title || 'New Chat'}</div>
                      <button
                        className="chat-delete-btn"
                        onClick={(e) => { e.stopPropagation(); deleteChat(c.id); }}
                        aria-label={`Delete chat ${c.title}`}
                      >
                        🗑️
                      </button>
                    </div>
                    <div className="chat-list-time">{new Date(c.created_at).toLocaleString()}</div>
                  </div>
                ))
              ) : (
                <div className="chat-list-empty">No conversations yet</div>
              )}
            </div>
          </aside>

          <div className="chat-container">

            {/* ── Header ── */}
            <div className="chat-header">
              <div className="chat-header-avatar">🤖</div>
              <div className="chat-header-info">
                <h2>AI Mentor</h2>
                <span className="chat-status">
                  <span className="status-dot"></span>
                  Online
                </span>
              </div>
            </div>

            {/* ── Message area ── */}
            <div className="chat-messages">
              {activeChat.id === null && (
                <div className="chat-welcome">
                  <div className="chat-welcome-header">
                    <div className="chat-header-avatar large">🤖</div>
                    <div>
                      <h2>AI Mentor</h2>
                      <p className="chat-welcome-sub">Ask technical questions, get help planning learning paths, and more.</p>
                    </div>
                  </div>
                  <div className="chat-suggestions">
                    <p className="suggestions-title">Try one of these:</p>
                    <div className="suggestion-list">
                      {[
                        'Explain JWT authentication',
                        'Teach me FastAPI architecture',
                        'Difference between SQL and NoSQL',
                        'How does React rendering work?'
                      ].map((s) => (
                        <button key={s} className="suggestion-btn" onClick={() => setInput(s)}>{s}</button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {renderedMessages.map(msg => (
                <ChatMessageItem key={msg.id} message={msg} />
              ))}
              {loading && <TypingIndicator />}
              {/* Invisible anchor to scroll to */}
              <div ref={bottomRef} />
            </div>

            {/* ── Input bar ── */}
            <div className="chat-input-bar">
              <textarea
                ref={inputRef}
                className="chat-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onInput={adjustTextareaHeight}
                onKeyDown={handleKeyDown}
                placeholder="Ask your AI Mentor anything..."
                rows={1}
                disabled={loading}
              />
              <button
                className={`chat-send-btn ${loading ? 'chat-send-btn--loading' : ''}`}
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                title="Send message"
              >
                {loading ? (
                  <span className="send-spinner"></span>
                ) : (
                  <span className="send-icon">➤</span>
                )}
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default MentorChat;

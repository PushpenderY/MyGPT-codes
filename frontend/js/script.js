/* ============================================================
   MyGPT — script.js
   Pure Vanilla JavaScript. No frameworks.
   ============================================================

   HOW TO CONNECT YOUR OWN BACKEND (Node.js/Express):
   ---------------------------------------------------
   1. Find the function  callBackendAPI(userMessage)  below.
   2. Replace the dummy response logic with a real fetch() call
      to your Express endpoint, e.g.:
        const res  = await fetch('http://localhost:3000/api/chat', { ... });
        const data = await res.json();
        return data.reply;
   3. That's it — everything else (UI, history, typing dots) is
      already wired up and will work automatically.
   ============================================================ */

'use strict';

/* ── DOM references ─────────────────────────────────────────── */
const sidebar         = document.getElementById('sidebar');
const sidebarOverlay  = document.getElementById('sidebarOverlay');
const toggleSidebar   = document.getElementById('toggleSidebar');
const openSidebar     = document.getElementById('openSidebar');   // topbar button
const newChatBtn      = document.getElementById('newChatBtn');
const newChatBtnFull  = document.getElementById('newChatBtnFull');
const chatHistory     = document.getElementById('chatHistory');
const settingsBtn     = document.getElementById('settingsBtn');
const loginBtn        = document.getElementById('loginBtn');
const signupBtn       = document.getElementById('signupBtn');

const welcomeScreen   = document.getElementById('welcomeScreen');
const chatArea        = document.getElementById('chatArea');
const userInput       = document.getElementById('userInput');
const sendBtn         = document.getElementById('sendBtn');
const voiceBtn        = document.getElementById('voiceBtn');
const suggestions     = document.getElementById('suggestions');

/* ── App state ──────────────────────────────────────────────── */
let sidebarOpen   = true;   // desktop default
let isMobile      = window.innerWidth <= 768;
let isTyping      = false;  // prevent double-send while AI is "typing"

// Chat session store: array of { id, title, messages: [{role, content}] }
let sessions = [];
let activeSessionId = null;

/* ── Dummy AI responses (replace with real API calls) ────────── */
const DUMMY_RESPONSES = [
  "That's a great question! I'm currently running in demo mode, but once you connect your backend, I'll be able to give you a full, intelligent response.",
  "Interesting! In the full version (after you hook up your Node.js backend), I'll process your message and reply with detailed, helpful information.",
  "Thanks for your message. This is a frontend-only demo. To enable real AI responses, connect the `callBackendAPI()` function in script.js to your Express server.",
  "I see what you're asking! This placeholder response is just to demonstrate the UI. Your real backend will handle this perfectly.",
  "Good thinking! Connect your own backend in the `callBackendAPI` function below and I'll have a much smarter answer for you.",
];

function getDummyResponse(message) {
  // Simple keyword matching for slightly more relevant dummy replies
  const m = message.toLowerCase();
  if (m.includes('bar chart') || m.includes('scatter') || m.includes('chart') || m.includes('plot')) {
    return "To create a bar chart, you'll need a dataset and a charting library like Chart.js or D3.js. Once your backend is connected, I can generate the code automatically!";
  }
  if (m.includes('cover letter')) {
    return "A great cover letter starts with a strong opening, highlights your relevant experience, and ends with a confident call to action. Want me to draft one when the backend is live?";
  }
  if (m.includes('quantum')) {
    return "Quantum computing uses quantum bits (qubits) that can exist in superposition — both 0 and 1 at once — allowing massively parallel computation compared to classical bits.";
  }
  // Random fallback
  return DUMMY_RESPONSES[Math.floor(Math.random() * DUMMY_RESPONSES.length)];
}

/* ── BACKEND INTEGRATION PLACEHOLDER ────────────────────────── *
 * Replace this function with your real fetch() call.
 * It receives the user's message and the full chat history,
 * and should return a Promise<string> with the AI reply.
 * --------------------------------------------------------------- */
async function callBackendAPI(userMessage, history) {
  /*
  // ── EXAMPLE: Real backend call ──
  const response = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: userMessage, history })
  });
  if (!response.ok) throw new Error('Backend error: ' + response.status);
  const data = await response.json();
  return data.reply;
  */

  // Simulated network delay (300-900ms) + dummy response
  // await new Promise(r => setTimeout(r, 300 + Math.random() * 600));
  // return getDummyResponse(userMessage);
   const response = await fetch(
    "http://localhost:3000/api/chat",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: userMessage,
        history
      })
    }
  );

  if (!response.ok) {
    throw new Error("Backend error");
  }

  const data = await response.json();

  return data.reply;
}

/* ── SIDEBAR: open / close ──────────────────────────────────── */
function openSidebarFn() {
  if (isMobile) {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('visible');
    sidebarOverlay.style.display = 'block';
  } else {
    sidebar.classList.remove('collapsed');
    openSidebar.style.display = 'none';
  }
  sidebarOpen = true;
}

function closeSidebarFn() {
  if (isMobile) {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('visible');
    setTimeout(() => { sidebarOverlay.style.display = 'none'; }, 220);
  } else {
    sidebar.classList.add('collapsed');
    openSidebar.style.display = 'flex';
  }
  sidebarOpen = false;
}

toggleSidebar.addEventListener('click', () => {
  sidebarOpen ? closeSidebarFn() : openSidebarFn();
});

openSidebar.addEventListener('click', openSidebarFn);

sidebarOverlay.addEventListener('click', closeSidebarFn);

/* ── NEW CHAT ───────────────────────────────────────────────── */
function startNewChat() {
  // Create a session placeholder (title set after first message)
  const session = {
    id:       Date.now(),
    title:    'New chat',
    messages: [],
  };
  sessions.unshift(session);
  activeSessionId = session.id;

  // Reset UI to welcome screen
  chatArea.innerHTML = '';
  chatArea.style.display = 'none';
  welcomeScreen.style.display = 'flex';

  // Clear input
  userInput.value = '';
  autoResizeTextarea();
  sendBtn.disabled = true;

  // Re-render sidebar history
  renderHistory();

  // On mobile, close sidebar after new chat
  if (isMobile) closeSidebarFn();
}

[newChatBtn, newChatBtnFull].forEach(btn => btn.addEventListener('click', startNewChat));

/* ── CHAT HISTORY: render sidebar list ─────────────────────── */
function renderHistory() {
  // Remove all history items (keep the label)
  const items = chatHistory.querySelectorAll('.history-item');
  items.forEach(i => i.remove());

  // Inject updated items
  sessions.forEach(session => {
    const item = document.createElement('div');
    item.className = 'history-item' + (session.id === activeSessionId ? ' active' : '');
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', session.title);
    item.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
      <span>${escapeHTML(session.title)}</span>
    `;
    item.addEventListener('click',   () => loadSession(session.id));
    item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') loadSession(session.id); });
    // Insert after the label
    const label = chatHistory.querySelector('.history-label');
    label.after(item);
  });
}

/* ── LOAD SESSION from history ──────────────────────────────── */
function loadSession(id) {
  const session = sessions.find(s => s.id === id);
  if (!session) return;
  activeSessionId = id;

  chatArea.innerHTML = '';

  if (session.messages.length === 0) {
    chatArea.style.display = 'none';
    welcomeScreen.style.display = 'flex';
  } else {
    welcomeScreen.style.display = 'none';
    chatArea.style.display = 'flex';
    session.messages.forEach(msg => appendMessageToDOM(msg.role, msg.content, false));
    scrollToBottom();
  }

  renderHistory();
  if (isMobile) closeSidebarFn();
}

/* ── SEND MESSAGE ────────────────────────────────────────────── */
async function sendMessage() {
  const text = userInput.value.trim();
  if (!text || isTyping) return;

  // If no active session, create one
  if (activeSessionId === null) startNewChat();
  const session = sessions.find(s => s.id === activeSessionId);

  // Hide welcome, show chat
  welcomeScreen.style.display = 'none';
  chatArea.style.display = 'flex';

  // Add user message to state + DOM
  session.messages.push({ role: 'user', content: text });
  appendMessageToDOM('user', text);

  // Update session title (first message)
  if (session.title === 'New chat') {
    session.title = text.length > 40 ? text.slice(0, 40) + '…' : text;
    renderHistory();
  }

  // Clear input
  userInput.value = '';
  autoResizeTextarea();
  sendBtn.disabled = true;
  isTyping = true;

  // Show typing indicator
  const typingEl = appendTypingIndicator();
  scrollToBottom();

  try {
    // 🔌 Backend call (replace internals of callBackendAPI for real AI)
    const aiReply = await callBackendAPI(text, session.messages.slice(0, -1));

    // Remove typing indicator
    typingEl.remove();

    // Add AI message to state + DOM
    session.messages.push({ role: 'ai', content: aiReply });
    appendMessageToDOM('ai', aiReply);
    scrollToBottom();

  } catch (err) {
    typingEl.remove();
    const errMsg = '⚠️ Could not reach the backend. Please check your server connection.';
    session.messages.push({ role: 'ai', content: errMsg });
    appendMessageToDOM('ai', errMsg);
    scrollToBottom();
    console.error('MyGPT backend error:', err);
  }

  isTyping = false;
  userInput.focus();
}

/* ── DOM HELPERS ─────────────────────────────────────────────── */

/**
 * Append a message bubble to the chatArea.
 * @param {string}  role       'user' | 'ai'
 * @param {string}  content    Message text
 * @param {boolean} animate    Whether to animate in (default true)
 */
function appendMessageToDOM(role, content, animate = true) {
  const row = document.createElement('div');
  row.className = `message message--${role}`;
  if (!animate) row.style.animation = 'none';

  if (role === 'user') {
    row.innerHTML = `
      <div class="message__inner">
        <div class="message__bubble">${escapeHTML(content)}</div>
      </div>`;
  } else {
    row.innerHTML = `
      <div class="message__inner">
        <div class="message__avatar">M</div>
        <div class="message__bubble">${formatAIText(content)}</div>
      </div>`;
  }

  chatArea.appendChild(row);
  return row;
}

/** Append animated typing dots and return the element. */
function appendTypingIndicator() {
  const row = document.createElement('div');
  row.className = 'message message--ai';
  row.innerHTML = `
    <div class="message__inner">
      <div class="message__avatar">M</div>
      <div class="message__bubble">
        <div class="typing-indicator">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>`;
  chatArea.appendChild(row);
  return row;
}

/** Auto-scroll chat to bottom. */
function scrollToBottom() {
  chatArea.scrollTo({ top: chatArea.scrollHeight, behavior: 'smooth' });
}

/**
 * Basic HTML sanitiser — prevents XSS.
 * For real markdown, plug in a library like marked.js later.
 */
function escapeHTML(str) {
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#039;');
}

/**
 * Light formatting for AI text:
 * - converts **bold** and `code`
 * - converts newlines to <br>
 * Extend this later with a full markdown parser.
 */
function formatAIText(text) {
  return escapeHTML(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code style="background:var(--bg-input);padding:1px 5px;border-radius:4px;font-size:0.88em;">$1</code>')
    .replace(/\n/g, '<br>');
}

/* ── INPUT: auto-resize textarea ────────────────────────────── */
function autoResizeTextarea() {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 220) + 'px';
}

userInput.addEventListener('input', () => {
  autoResizeTextarea();
  sendBtn.disabled = userInput.value.trim() === '';
});

/* Send on Enter (Shift+Enter = newline) */
userInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!sendBtn.disabled) sendMessage();
  }
});

sendBtn.addEventListener('click', sendMessage);

/* ── SUGGESTION CHIPS ────────────────────────────────────────── */
document.querySelectorAll('.suggestion-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    userInput.value = chip.dataset.prompt || chip.textContent.trim();
    autoResizeTextarea();
    sendBtn.disabled = false;
    sendMessage();
  });
});

/* ── SETTINGS placeholder ────────────────────────────────────── */
settingsBtn.addEventListener('click', () => {
  alert('⚙️ Settings panel coming soon!\nConnect your backend and expand this to a real modal.');
});

/* ── LOGIN / SIGNUP placeholders ─────────────────────────────── */
loginBtn.addEventListener('click', () => {
  alert('🔐 Login flow coming soon!\nIntegrate with your Node.js auth route here.');
});
signupBtn.addEventListener('click', () => {
  alert('✍️ Sign-up flow coming soon!\nIntegrate with your Node.js registration route here.');
});

/* ── VOICE placeholder ───────────────────────────────────────── */
voiceBtn.addEventListener('click', () => {
  alert('🎤 Voice input coming soon!\nYou can integrate the Web Speech API here later.');
});

/* ── RESPONSIVE: react to window resize ─────────────────────── */
window.addEventListener('resize', () => {
  const wasMobile = isMobile;
  isMobile = window.innerWidth <= 768;

  if (!isMobile && wasMobile) {
    // Switched to desktop: reset mobile sidebar state
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('visible');
    sidebarOverlay.style.display = 'none';
    sidebar.classList.remove('collapsed');
    openSidebar.style.display = 'none';
    sidebarOpen = true;
  }
});

/* ── INIT ────────────────────────────────────────────────────── */
(function init() {
  // Mobile: sidebar starts hidden
  if (isMobile) {
    sidebarOpen = false;
    // sidebar is off-screen via CSS transform already; no JS needed
  }

  // Seed with two example history items so the sidebar looks populated
  const seed = [
    { id: 1001, title: 'Bar chart with Chart.js',    messages: [{ role: 'user', content: 'Help me create a bar chart' }, { role: 'ai', content: 'Sure! Here\'s how to create a bar chart using Chart.js...' }] },
    { id: 1002, title: 'Quantum computing explained', messages: [{ role: 'user', content: 'Explain quantum computing simply' }, { role: 'ai', content: 'Quantum computing uses qubits...' }] },
  ];
  sessions = seed;
  renderHistory();

  // Welcome screen is already shown from HTML
  userInput.focus();
})();

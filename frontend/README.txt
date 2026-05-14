================================================================
  MyGPT — Frontend Project
  A ChatGPT-style UI built with pure HTML, CSS & Vanilla JS
================================================================

FOLDER STRUCTURE
----------------
MyGPT/
├── index.html          ← Main entry point (open this in browser)
├── css/
│   └── style.css       ← All styles (dark theme, responsive)
├── js/
│   └── script.js       ← All interactivity + backend placeholder
├── assets/             ← Put your icons / logo images here
└── README.txt          ← This file


HOW TO RUN IN VS CODE
---------------------
Option A — Live Server (recommended):
  1. Open the MyGPT/ folder in VS Code.
  2. Install the "Live Server" extension by Ritwick Dey
     (Extensions panel → search "Live Server" → Install).
  3. Right-click on index.html → "Open with Live Server".
  4. Your browser opens at http://127.0.0.1:5500 automatically.

Option B — Direct open (no install needed):
  1. Double-click index.html in File Explorer / Finder.
  2. It opens directly in your default browser.
  NOTE: Some browsers block local font loading; Live Server avoids this.


FEATURES
--------
✓ Dark-mode UI matching ChatGPT's aesthetic
✓ Collapsible sidebar (desktop + mobile)
✓ Chat history in sidebar (auto-updated on new messages)
✓ Welcome screen with suggestion chips
✓ Auto-scrolling chat area
✓ Typing indicator (animated dots)
✓ Auto-resizing textarea
✓ Send with Enter key (Shift+Enter for new line)
✓ Dummy AI responses (replace with your backend)
✓ Responsive — works on mobile & desktop


CONNECT YOUR OWN BACKEND (Node.js / Express)
--------------------------------------------
1. Open  js/script.js
2. Find the function:  callBackendAPI(userMessage, history)
3. Replace the dummy logic with a real fetch() call:

   async function callBackendAPI(userMessage, history) {
     const response = await fetch('http://localhost:3000/api/chat', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ message: userMessage, history })
     });
     if (!response.ok) throw new Error('Server error');
     const data = await response.json();
     return data.reply;   // your Express route returns { reply: "..." }
   }

4. Start your Express server (npm start), then run the frontend.
   CORS: make sure your Express server allows http://127.0.0.1:5500.

   Example Express route (server.js):
   -----------------------------------
   const express = require('express');
   const cors    = require('cors');
   const app     = express();
   app.use(cors());
   app.use(express.json());

   app.post('/api/chat', async (req, res) => {
     const { message, history } = req.body;
     // call OpenAI / your LLM here
     res.json({ reply: 'Hello from backend!' });
   });

   app.listen(3000, () => console.log('Server running on port 3000'));


CUSTOMISATION TIPS
------------------
• Brand name    → search "MyGPT" in index.html and style.css
• Accent colour → change  --accent  in the :root block of style.css
• Fonts         → swap the Google Fonts link in index.html
• Suggestions   → edit the  .suggestion-chip  buttons in index.html
• Avatar letter → change "M" in script.js → appendMessageToDOM()


================================================================
  Built with ♥ using pure HTML + CSS + Vanilla JavaScript
================================================================

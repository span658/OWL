// Owl AI - simple interactive demo
const form = document.getElementById('ask-form');
const promptInput = document.getElementById('prompt');
const messagesEl = document.getElementById('messages');
const clearBtn = document.getElementById('clear');
const useQuoteCb = document.getElementById('useQuote');

// modal controls
const modal = document.getElementById('modal');
const openDemo = document.getElementById('open-demo');
const openMini = document.getElementById('open-mini');
const modalClose = document.getElementById('modal-close');
const miniForm = document.getElementById('mini-form');
const miniMessages = document.getElementById('mini-messages');
const miniPrompt = document.getElementById('mini-prompt');

function timeNow() {
  return new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
}

function appendMessage({ who='owl', text, own=false, to=messagesEl }) {
  const wrap = document.createElement('div');
  wrap.className = 'message' + (own ? ' own' : '');
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = who === 'owl' ? 'O' : 'U';
  const box = document.createElement('div');
  box.innerHTML = `<div class="bubble">${escapeHtml(text)}</div><div class="time">${timeNow()}</div>`;
  wrap.appendChild(avatar);
  wrap.appendChild(box);
  to.appendChild(wrap);
  to.scrollTop = to.scrollHeight;
}

function escapeHtml(s){ return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

// Simulated typing indicator
async function owlReply(promptText, targetEl = messagesEl) {
  // 1) show typing bubble
  const typingBubble = document.createElement('div');
  typingBubble.className = 'message';
  typingBubble.innerHTML = `<div class="avatar">O</div><div class="bubble">Owl is thinking<span class="dots">...</span></div>`;
  targetEl.appendChild(typingBubble);
  targetEl.scrollTop = targetEl.scrollHeight;

  // wait a bit to simulate "thinking"
  await delay(700 + Math.random()*900);

  // optionally fetch a live quote if checkbox set and 30% chance
  let quote = null;
  if (useQuoteCb && useQuoteCb.checked && Math.random() < 0.35) {
    try {
      // lightweight, public quote API
      const res = await fetch('https://api.quotable.io/random');
      if (res.ok) {
        const j = await res.json();
        quote = `“${j.content}” — ${j.author}`;
      }
    } catch(e) {
      // ignore fetch errors, proceed with simulation
    }
  }

  // create reply text: mix a small canned response with quote or explanation
  const canned = [
    `Nice prompt! Here's a simple idea: ${shortIdea(promptText)}`,
    `Quick tip: break your task into 3 steps — plan, build, refine.`,
    `Short explanation: ${shortExplain(promptText)}`
  ];
  let reply = canned[Math.floor(Math.random()*canned.length)];
  if (quote) reply += `<br/><br/>${quote}`;

  // remove typing bubble then append reply
  typingBubble.remove();
  appendMessage({ who:'owl', text: reply, own:false, to: targetEl });
}

// tiny helpers for canned responses (keeps demo lively)
function shortIdea(s){
  const words = s.split(/\s+/).slice(0,4).join(' ');
  return `a simple ${words || 'app'} that focuses on a single core feature.`;
}
function shortExplain(s){
  if (!s) return 'I need a little prompt to explain—try "What is X?"';
  if (s.toLowerCase().includes('recursion')) return 'Recursion is when a function calls itself to solve smaller instances.';
  if (s.toLowerCase().includes('api')) return 'An API is an interface that lets two programs talk using structured requests and responses.';
  return 'Break the idea down into smaller parts and tackle them one by one.';
}
function delay(ms){ return new Promise(r=>setTimeout(r, ms)); }

// submit handler for main demo
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = promptInput.value.trim();
  if (!text) return;
  appendMessage({ who:'user', text, own:true });
  promptInput.value = '';
  await owlReply(text);
});

// clear messages
clearBtn.addEventListener('click', () => messagesEl.innerHTML = '');

// CTA buttons
openDemo.addEventListener('click', () => {
  document.querySelector('main').scrollIntoView({behavior:'smooth'});
  promptInput.focus();
});
document.getElementById('cta').addEventListener('click', () => {
  openDemo.click();
});

// modal open/close
openMini.addEventListener('click', ()=> openModal());
document.getElementById('open-mini').addEventListener('click', ()=> openModal());
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e)=> { if (e.target === modal) closeModal(); });
function openModal(){ modal.setAttribute('open',''); modal.classList.add('show'); modal.setAttribute('aria-hidden','false'); miniPrompt.focus(); }
function closeModal(){ modal.removeAttribute('open'); modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); }

// mini form
miniForm.addEventListener('submit', async (e)=> {
  e.preventDefault();
  const text = miniPrompt.value.trim();
  if (!text) return;
  // append to mini messages, then reply
  appendMessage({ who:'user', text, own:true, to:miniMessages });
  miniPrompt.value = '';
  await owlReply(text, miniMessages);
});

// keyboard accessibility: Esc closes modal
document.addEventListener('keydown', (ev)=> {
  if (ev.key === 'Escape') closeModal();
});

// small welcome message
appendMessage({ who:'owl', text: 'Hello — I am Owl. Ask me about tiny ideas, quick explanations, or request inspiration!', own:false });

// Utility: show micro-interaction for CTA (subtle)
document.querySelectorAll('.btn').forEach(btn=>{
  btn.addEventListener('mouseover', ()=> btn.style.transform = 'translateY(-4px)');
  btn.addEventListener('mouseout', ()=> btn.style.transform = '');
});

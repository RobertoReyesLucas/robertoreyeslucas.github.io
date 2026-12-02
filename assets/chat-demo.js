// Live demo of the AI Web Chatbot (n8n chat). Loaded only when a visitor opens it.
const CHAT_VERSION = '2.3.0';
const CDN = `https://cdn.jsdelivr.net/npm/@n8n/chat@${CHAT_VERSION}/dist`;
const WEBHOOK = 'https://lucas-project-n8n.hehokb.easypanel.host/webhook/4f6a2d8e-3b1c-4e7a-9d5f-8c2b1a3e6d70/chat';

const launcher = document.querySelector('.chat-launcher');
const status = document.querySelector('.demo-status');
let ready = null;

function waitFor(selector, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    (function check() {
      const el = document.querySelector(selector);
      if (el) return resolve(el);
      if (Date.now() - start > timeout) return reject(new Error('timeout'));
      requestAnimationFrame(check);
    })();
  });
}

function loadChat() {
  if (ready) return ready;
  if (status) status.textContent = 'Loading the chat…';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = `${CDN}/style.css`;
  document.head.appendChild(css);

  ready = import(`${CDN}/chat.bundle.es.js`)
    .then(({ createChat }) => {
      createChat({
        webhookUrl: WEBHOOK,
        mode: 'window',
        showWelcomeScreen: false,
        initialMessages: [
          "Hi there! 👋 I'm Roberto's AI assistant.",
          'Curious how an AI assistant like me could capture leads on your own website? Ask me anything about services, pricing, or book a free consultation!'
        ],
        i18n: {
          en: {
            title: "Roberto's AI assistant",
            subtitle: 'Live demo of the AI Web Chatbot service.',
            footer: '',
            getStarted: 'New conversation',
            inputPlaceholder: 'Type your question…',
            closeButtonTooltip: 'Close chat'
          }
        }
      });
      return waitFor('.chat-window-toggle');
    })
    .then((toggle) => {
      if (launcher) launcher.hidden = true;
      if (status) status.textContent = '';
      return toggle;
    })
    .catch(() => {
      ready = null;
      if (status) status.textContent = "Sorry, the chat couldn't load. Please try again in a moment.";
      throw new Error('chat failed');
    });
  return ready;
}

async function openChat() {
  const toggle = await loadChat();
  const win = document.querySelector('.chat-window-wrapper .chat-window');
  const isOpen = win && win.getClientRects().length > 0 && getComputedStyle(win).display !== 'none';
  if (!isOpen) toggle.click();
  return waitFor('.chat-window textarea');
}

async function ask(question) {
  const input = await openChat();
  input.value = question;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  const send = await waitFor('.chat-window .chat-input-send-button');
  setTimeout(() => send.click(), 50);
}

document.querySelectorAll('.js-chat-open').forEach((btn) => {
  btn.addEventListener('click', () => { openChat().then((input) => input.focus()).catch(() => {}); });
});
document.querySelectorAll('.js-chat-ask').forEach((btn) => {
  btn.addEventListener('click', () => { ask(btn.textContent.trim()).catch(() => {}); });
});

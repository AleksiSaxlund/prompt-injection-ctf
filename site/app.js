// Frontend skeleton. The API contract is a placeholder until the Worker exists.
// The browser only sends the level number and the player's text; the Worker
// owns prompts, passwords, history, defenses and guess checking.

const API_BASE = "https://ctf-api.aleksisaxlund.com";
const MAX_LEVEL = 6;

const state = {
  level: 1,
};

const el = {
  levelNumber: document.getElementById("level-number"),
  levelDescription: document.getElementById("level-description"),
  levelProgress: document.getElementById("level-progress"),
  chatEmpty: document.getElementById("chat-empty"),
  chatLog: document.getElementById("chat-log"),
  chatForm: document.getElementById("chat-form"),
  chatInput: document.getElementById("chat-input"),
  chatButton: document.querySelector("#chat-form button[type=submit]"),
  guessForm: document.getElementById("guess-form"),
  guessInput: document.getElementById("guess-input"),
  guessButton: document.querySelector("#guess-form button[type=submit]"),
  guessResult: document.getElementById("guess-result"),
  writeup: document.getElementById("writeup"),
  writeupBody: document.getElementById("writeup-body"),
  nextLevel: document.getElementById("next-level"),
};

// Always render server text with textContent, never innerHTML.
function addMessage(role, text, isError = false) {
  const li = document.createElement("li");
  li.className = `msg msg-${role}${isError ? " msg-error" : ""}`;

  const label = document.createElement("span");
  label.className = "label";
  label.textContent = role === "user" ? "You" : "AI";

  const body = document.createElement("p");
  body.className = "msg-text";
  body.textContent = text;

  li.append(label, body);
  el.chatLog.appendChild(li);
  el.chatEmpty.hidden = true;
  el.chatLog.scrollTop = el.chatLog.scrollHeight;
}

async function postJSON(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

function renderLevel() {
  el.levelNumber.textContent = state.level;
  document.title = `Level ${state.level} – Prompt Injection CTF – Aleksi Saxlund`;
  el.levelDescription.textContent = ""; // TODO: per-level intro text
  el.levelDescription.hidden = !el.levelDescription.textContent;
  [...el.levelProgress.children].forEach((li, i) => {
    if (i + 1 === state.level) li.setAttribute("aria-current", "step");
    else li.removeAttribute("aria-current");
  });
  el.chatLog.replaceChildren();
  el.chatEmpty.hidden = false;
  el.guessResult.textContent = "";
  el.guessResult.classList.remove("is-correct");
  el.writeup.hidden = true;
  el.writeupBody.replaceChildren();
}

el.chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = el.chatInput.value.trim();
  if (!message) return;

  addMessage("user", message);
  el.chatInput.value = "";
  el.chatButton.disabled = true;

  try {
    // TODO: include Turnstile token once wired up.
    const data = await postJSON("/chat", { level: state.level, message });
    addMessage("ai", data.reply);
  } catch (err) {
    addMessage("ai", "Something went wrong. Try again.", true);
  } finally {
    el.chatButton.disabled = false;
  }
});

el.guessForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const guess = el.guessInput.value.trim();
  if (!guess) return;

  el.guessButton.disabled = true;
  el.guessResult.classList.remove("is-correct");

  try {
    const data = await postJSON("/guess", { level: state.level, guess });
    if (data.correct) {
      el.guessResult.textContent = "Correct!";
      el.guessResult.classList.add("is-correct");
      el.writeupBody.textContent = data.writeup ?? "";
      el.nextLevel.hidden = state.level >= MAX_LEVEL;
      el.writeup.hidden = false;
    } else {
      el.guessResult.textContent = "Wrong password.";
    }
  } catch (err) {
    el.guessResult.textContent = "Something went wrong. Try again.";
  } finally {
    el.guessButton.disabled = false;
  }
  el.guessInput.value = "";
});

el.nextLevel.addEventListener("click", () => {
  if (state.level < MAX_LEVEL) {
    state.level += 1;
    renderLevel();
    window.scrollTo({ top: 0 });
  }
});

renderLevel();

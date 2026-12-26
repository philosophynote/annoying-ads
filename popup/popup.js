/* global chrome, ANNOYING_DEFAULTS, ANNOYING_OPTIONS, ANNOYING_TRAP_OPTIONS */
const status = document.getElementById("status");
const hostBtn = document.getElementById("toggleHost");

const say = (msg) => {
  status.textContent = msg;
};
const saved = () => say("保存しました。ページを再読み込みすると反映されます。");

document.getElementById("openOptions").addEventListener("click", () => chrome.runtime.openOptionsPage());

async function currentHost() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    return new URL(tab.url).hostname;
  } catch {
    return "";
  }
}

function bind(box, key, cfg) {
  box.checked = cfg[key];
  box.addEventListener("change", () => chrome.storage.sync.set({ [key]: box.checked }, saved));
}

function renderOptions(container, opts, cfg) {
  for (const opt of opts) {
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    const text = document.createElement("span");
    text.textContent = opt.label;
    const note = document.createElement("small");
    note.textContent = opt.note;
    text.appendChild(note);
    label.append(box, text);
    container.appendChild(label);
    bind(box, opt.key, cfg);
  }
}

chrome.storage.sync.get(ANNOYING_DEFAULTS, async (cfg) => {
  bind(document.getElementById("enabled"), "enabled", cfg);
  renderOptions(document.getElementById("options"), ANNOYING_OPTIONS, cfg);
  renderOptions(document.getElementById("traps"), ANNOYING_TRAP_OPTIONS, cfg);

  const host = await currentHost();
  if (!host) {
    hostBtn.disabled = true;
    return;
  }
  let hosts = cfg.disabledHosts;
  const render = () => {
    hostBtn.textContent = hosts.includes(host) ? "このサイトでも表示する" : "このサイトでは表示しない";
  };
  render();
  hostBtn.addEventListener("click", () => {
    hosts = hosts.includes(host) ? hosts.filter((h) => h !== host) : [...hosts, host];
    chrome.storage.sync.set({ disabledHosts: hosts }, () => {
      render();
      saved();
    });
  });
});

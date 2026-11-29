/* global chrome */
const DEFAULTS = {
  enabled: true,
  interstitial: true,
  scrollOverlay: true,
  sticky: true,
  inline: true,
  disabledHosts: [],
};
const KEYS = ["enabled", "interstitial", "scrollOverlay", "sticky", "inline"];
const status = document.getElementById("status");
const hostBtn = document.getElementById("toggleHost");

const say = (msg) => {
  status.textContent = msg;
};

async function currentHost() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    return new URL(tab.url).hostname;
  } catch {
    return "";
  }
}

chrome.storage.sync.get(DEFAULTS, async (cfg) => {
  for (const k of KEYS) {
    const box = document.getElementById(k);
    box.checked = cfg[k];
    box.addEventListener("change", () => {
      chrome.storage.sync.set({ [k]: box.checked }, () => say("承知。ページを再読み込みせよ。"));
    });
  }

  const host = await currentHost();
  if (!host) {
    hostBtn.disabled = true;
    return;
  }
  let hosts = cfg.disabledHosts;
  const render = () => {
    hostBtn.textContent = hosts.includes(host) ? `${host} でも再び邪魔をする` : "このサイトでは勘弁してやる";
  };
  render();
  hostBtn.addEventListener("click", () => {
    hosts = hosts.includes(host) ? hosts.filter((h) => h !== host) : [...hosts, host];
    chrome.storage.sync.set({ disabledHosts: hosts }, () => {
      render();
      say("承知。ページを再読み込みせよ。");
    });
  });
});

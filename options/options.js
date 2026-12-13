/* global chrome, ANNOYING_ADS, ANNOYING_ADS_KEY, annoyingLoadAds, annoyingNormalizeAd,
   ANNOYING_DARK_PATTERNS, ANNOYING_COPY_KEY, ANNOYING_COPY_FIELDS, annoyingLoadCopy, annoyingNormalizeLines */
// 設定画面：広告の追加・編集・削除・並べ替えと、煽り文句の編集。どちらも既定（戦国武将）に戻せる
const list = document.getElementById("list");
const tpl = document.getElementById("card");
const statusEl = document.getElementById("status");
const modeEl = document.getElementById("mode");
const copyEl = document.getElementById("copy");
const copyTpl = document.getElementById("copyField");
const copyBoxes = {};

let ads = [];
let dirty = false;

const say = (msg, isDirty = false) => {
  statusEl.textContent = msg;
  statusEl.classList.toggle("dirty", isDirty);
};
const markDirty = () => {
  dirty = true;
  say("未保存の変更があります", true);
};
const setMode = (custom) => {
  modeEl.textContent = custom
    ? `いま表示しているのは、あなたが作った広告（${ads.length} 件）です。`
    : `いま表示しているのは、既定の戦国武将の広告（${ads.length} 件）です。編集して保存すると、あなたの広告に置き換わります。`;
};

// <input type="color"> は #rrggbb しか受け付けないので #rgb を広げる
const toHex6 = (c) => (/^#[0-9a-f]{3}$/i.test(c) ? "#" + [...c.slice(1)].map((x) => x + x).join("") : c);

function paintPreview(card, ad) {
  const pv = card.querySelector(".preview");
  pv.style.setProperty("--c", ad.color || "#b91c1c");
  pv.querySelector(".p-sponsor").textContent = `提供：${ad.sponsor || "名無しの広告主"}`;
  pv.querySelector(".p-title").textContent = ad.title || "（見出しを入力してください）";
  pv.querySelector(".p-body").textContent = ad.body || "";
  pv.querySelector(".p-cta").textContent = ad.cta || "詳しくはこちら";
}

function render() {
  list.replaceChildren();
  ads.forEach((ad, i) => {
    const card = tpl.content.firstElementChild.cloneNode(true);
    for (const input of card.querySelectorAll("[data-k]")) {
      const k = input.dataset.k;
      input.value = k === "color" ? toHex6(ad.color || "#b91c1c") : ad[k] || "";
      input.addEventListener("input", () => {
        ad[k] = input.value;
        if (k === "title") input.classList.toggle("missing", !input.value.trim());
        paintPreview(card, ad);
        markDirty();
      });
    }
    const move = (to) => {
      [ads[i], ads[to]] = [ads[to], ads[i]];
      render();
      markDirty();
    };
    const up = card.querySelector(".up");
    const down = card.querySelector(".down");
    up.disabled = i === 0;
    down.disabled = i === ads.length - 1;
    up.addEventListener("click", () => move(i - 1));
    down.addEventListener("click", () => move(i + 1));
    card.querySelector(".del").addEventListener("click", () => {
      ads.splice(i, 1);
      render();
      markDirty();
    });
    paintPreview(card, ad);
    list.appendChild(card);
  });
}

// ───────── 煽り文句 ─────────
const linesOf = (box) => annoyingNormalizeLines(box.value.split("\n"));
const sameAsDefault = (key, lines) => lines.join("\n") === ANNOYING_DARK_PATTERNS[key].join("\n");

function renderCopy(copy) {
  copyEl.replaceChildren();
  for (const { key, label, note } of ANNOYING_COPY_FIELDS) {
    const card = copyTpl.content.firstElementChild.cloneNode(true);
    card.querySelector(".c-label").textContent = label;
    card.querySelector(".c-note").textContent = note;
    const box = card.querySelector("textarea");
    box.value = copy[key].join("\n");
    box.placeholder = ANNOYING_DARK_PATTERNS[key].join("\n");
    box.addEventListener("input", markDirty);
    card.querySelector(".c-reset").addEventListener("click", () => {
      box.value = ANNOYING_DARK_PATTERNS[key].join("\n");
      markDirty();
    });
    copyBoxes[key] = box;
    copyEl.appendChild(card);
  }
}

// 既定と同じ種類・空の種類は保存しない（＝既定に従う）
function collectCopy() {
  const out = {};
  for (const { key } of ANNOYING_COPY_FIELDS) {
    const lines = linesOf(copyBoxes[key]);
    if (lines.length && !sameAsDefault(key, lines)) out[key] = lines;
  }
  return out;
}

document.getElementById("add").addEventListener("click", () => {
  ads.push({ sponsor: "", title: "", body: "", cta: "", color: "#b91c1c" });
  render();
  markDirty();
  const last = list.lastElementChild;
  last.scrollIntoView({ behavior: "smooth", block: "center" });
  last.querySelector('[data-k="title"]').focus();
});

document.getElementById("save").addEventListener("click", () => {
  const missing = ads.findIndex((ad) => !String(ad.title || "").trim());
  if (missing >= 0) {
    say(`${missing + 1} 件目の見出しが空です。入力するか削除してください。`, true);
    list.children[missing].querySelector('[data-k="title"]').focus();
    return;
  }
  const cleaned = ads.map(annoyingNormalizeAd).filter(Boolean);
  const copy = collectCopy();
  const toSet = {};
  const toRemove = [];
  if (cleaned.length) toSet[ANNOYING_ADS_KEY] = cleaned;
  else toRemove.push(ANNOYING_ADS_KEY);
  if (Object.keys(copy).length) toSet[ANNOYING_COPY_KEY] = copy;
  else toRemove.push(ANNOYING_COPY_KEY);
  chrome.storage.local.remove(toRemove, () =>
    chrome.storage.local.set(toSet, () => {
      dirty = false;
      ads = (cleaned.length ? cleaned : ANNOYING_ADS).map((a) => ({ ...a }));
      render();
      setMode(cleaned.length > 0);
      annoyingLoadCopy(renderCopy);
      say(
        cleaned.length
          ? `${cleaned.length} 件の広告と煽り文句を保存しました。ページを再読み込みすると反映されます。`
          : "広告が空なので、既定の戦国武将の広告に戻しました。煽り文句は保存しました。"
      );
    })
  );
});

document.getElementById("reset").addEventListener("click", () => {
  if (!confirm("あなたが作った広告と煽り文句をすべて消して、既定の戦国武将のものに戻します。よろしいですか？")) return;
  chrome.storage.local.remove([ANNOYING_ADS_KEY, ANNOYING_COPY_KEY], () => {
    dirty = false;
    ads = ANNOYING_ADS.map((a) => ({ ...a }));
    render();
    setMode(false);
    annoyingLoadCopy(renderCopy);
    say("すべて既定の戦国武将の内容に戻しました。");
  });
});

window.addEventListener("beforeunload", (e) => {
  if (dirty) e.preventDefault();
});

annoyingLoadAds((loaded, custom) => {
  ads = loaded.map((a) => ({ ...a }));
  render();
  setMode(custom);
});
annoyingLoadCopy(renderCopy);

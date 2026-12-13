/* global chrome, ANNOYING_ADS, ANNOYING_ADS_KEY, annoyingLoadAds, annoyingNormalizeAd */
// 設定画面：広告の追加・編集・削除・並べ替え・既定に戻す
const list = document.getElementById("list");
const tpl = document.getElementById("card");
const statusEl = document.getElementById("status");
const modeEl = document.getElementById("mode");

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
  const done = (custom, msg) => {
    dirty = false;
    ads = (custom ? cleaned : ANNOYING_ADS).map((a) => ({ ...a }));
    render();
    setMode(custom);
    say(msg);
  };
  if (!cleaned.length) {
    chrome.storage.local.remove(ANNOYING_ADS_KEY, () => done(false, "広告が空なので、既定の戦国武将に戻しました。"));
    return;
  }
  chrome.storage.local.set({ [ANNOYING_ADS_KEY]: cleaned }, () =>
    done(true, `${cleaned.length} 件の広告を保存した。ページを再読み込みせよ。`)
  );
});

document.getElementById("reset").addEventListener("click", () => {
  if (!confirm("あなたが作った広告をすべて消して、既定の戦国武将の広告に戻します。よろしいですか？")) return;
  chrome.storage.local.remove(ANNOYING_ADS_KEY, () => {
    dirty = false;
    ads = ANNOYING_ADS.map((a) => ({ ...a }));
    render();
    setMode(false);
    say("既定の戦国武将の広告に戻した。");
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

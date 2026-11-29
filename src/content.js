/* global ANNOYING_ADS, ANNOYING_DARK_PATTERNS, chrome */
// annoying-ads: JIAA「広告フォーマットに関するガイドライン」で
// 「すべきではない」とされる実装を、ダミー広告で敢えて再現する。
(() => {
  if (window.__annoyingAdsLoaded) return;
  window.__annoyingAdsLoaded = true;

  const DEFAULTS = {
    enabled: true,
    interstitial: true, // 5秒間×が出ないプレスティシャル
    scrollOverlay: true, // スクロール中に覆いかぶさる広告
    sticky: true, // 画面を覆いすぎるオーバーレイ（スティッキー）
    inline: true, // 本文の段落間に差し込むバナー
    disabledHosts: [],
  };

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ページのCSSと干渉しないよう Shadow DOM の中に描画する
  const host = document.createElement("div");
  host.id = "annoying-ads-root";
  host.style.cssText = "all: initial; position: static;";
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `<style>${STYLE()}</style>`;

  function creative(ad, { w, h, compact = false } = {}) {
    const el = document.createElement("div");
    el.className = "ad" + (compact ? " compact" : "");
    el.style.setProperty("--c", ad.color);
    if (w) el.style.width = w + "px";
    if (h) el.style.height = h + "px";
    el.innerHTML = `
      <span class="label">広告</span>
      <div class="sponsor">提供：${ad.sponsor}</div>
      <div class="title">${ad.title}</div>
      ${compact ? "" : `<div class="body">${ad.body}</div>`}
      <div class="meta">
        <span class="scarcity">${pick(ANNOYING_DARK_PATTERNS.scarcity)}</span>
        ${compact ? "" : `<span class="proof">${pick(ANNOYING_DARK_PATTERNS.socialProof)}</span>`}
      </div>
      <button class="cta" type="button">${ad.cta}</button>`;
    // クリックしても何も起きない（実在の遷移先はない）。ただ揺れるだけ。
    el.querySelector(".cta").addEventListener("click", (e) => {
      e.stopPropagation();
      el.classList.remove("shake");
      void el.offsetWidth;
      el.classList.add("shake");
    });
    return el;
  }

  // 1) プレスティシャル：×ボタンを5秒間出さない。出ても小さい。最初は逃げる。
  function showInterstitial() {
    const ov = document.createElement("div");
    ov.className = "interstitial";
    const ad = pick(ANNOYING_ADS);
    const box = creative(ad, { w: 336, h: 280 });
    const countdown = document.createElement("div");
    countdown.className = "countdown";
    const close = document.createElement("button");
    close.className = "tiny-close";
    close.type = "button";
    close.textContent = "×";
    close.hidden = true;
    const vague = document.createElement("button");
    vague.className = "vague";
    vague.type = "button";
    vague.textContent = pick(ANNOYING_DARK_PATTERNS.vagueClose);
    vague.hidden = true;
    const shame = document.createElement("button");
    shame.className = "shame";
    shame.type = "button";
    shame.textContent = pick(ANNOYING_DARK_PATTERNS.confirmShame);
    shame.hidden = true;

    ov.append(box, countdown, close, vague, shame);
    root.appendChild(ov);

    let sec = 5;
    countdown.textContent = `広告はあと ${sec} 秒で閉じられます`;
    const t = setInterval(() => {
      sec -= 1;
      if (sec > 0) {
        countdown.textContent = `広告はあと ${sec} 秒で閉じられます`;
        return;
      }
      clearInterval(t);
      countdown.textContent = "";
      close.hidden = vague.hidden = shame.hidden = false;
    }, 1000);

    // ×ボタンは最初の2回だけマウスから逃げる
    let dodges = 2;
    close.addEventListener("mouseenter", () => {
      if (dodges-- <= 0) return;
      close.style.top = 8 + Math.random() * 60 + "%";
      close.style.left = 8 + Math.random() * 80 + "%";
    });
    const dismiss = () => ov.remove();
    close.addEventListener("click", dismiss);
    shame.addEventListener("click", dismiss);
    // 「コンテンツを見る」を押すと…もう1回広告が出る
    vague.addEventListener("click", () => {
      ov.remove();
      setTimeout(showInterstitial, 300);
    });
  }

  // 2) スクロール中に覆いかぶさる広告（クールダウン付き）
  function armScrollOverlay() {
    let last = 0;
    let open = false;
    window.addEventListener(
      "scroll",
      () => {
        const now = Date.now();
        if (open || now - last < 15000 || Math.random() > 0.08) return;
        last = now;
        open = true;
        const wrap = document.createElement("div");
        wrap.className = "scroll-pop";
        const box = creative(pick(ANNOYING_ADS), { w: 300, h: 250 });
        const x = document.createElement("button");
        x.className = "tiny-close corner";
        x.type = "button";
        x.textContent = "×";
        x.addEventListener("click", () => {
          wrap.remove();
          open = false;
        });
        wrap.append(box, x);
        root.appendChild(wrap);
      },
      { passive: true }
    );
  }

  // 3) スティッキー：画面下に固定。高さは画面の4割（大きすぎ）。
  //    閉じる操作領域は×の見た目より小さい。閉じても20秒後に戻ってくる。
  function showSticky() {
    const bar = document.createElement("div");
    bar.className = "sticky";
    const ad = pick(ANNOYING_ADS);
    bar.style.setProperty("--c", ad.color);
    bar.innerHTML = `
      <span class="label">広告</span>
      <div class="sticky-inner">
        <div class="sponsor">提供：${ad.sponsor}</div>
        <div class="title big">${ad.title}</div>
        <div class="body">${ad.body}</div>
        <div class="scarcity">${pick(ANNOYING_DARK_PATTERNS.scarcity)}</div>
      </div>
      <div class="fake-x" aria-hidden="true">×<button class="hit" type="button" title="閉じる"></button></div>`;
    bar.querySelector(".hit").addEventListener("click", () => {
      bar.remove();
      setTimeout(showSticky, 20000);
    });
    root.appendChild(bar);
  }

  // 4) 本文の段落の間にバナーを差し込む
  function injectInline() {
    const paras = [...document.querySelectorAll("article p, main p, p")]
      .filter((p) => p.textContent.trim().length > 80)
      .slice(0, 40);
    paras.forEach((p, i) => {
      if (i % 4 !== 2) return;
      const slot = document.createElement("div");
      slot.className = "annoying-ads-inline";
      slot.style.cssText = "all: initial; display:block; margin:16px auto; text-align:center;";
      const sr = slot.attachShadow({ mode: "closed" });
      sr.innerHTML = `<style>${STYLE()}</style>`;
      const wide = (p.clientWidth || 0) >= 728;
      sr.appendChild(
        creative(pick(ANNOYING_ADS), wide ? { w: 728, h: 90, compact: true } : { w: 300, h: 250 })
      );
      p.after(slot);
    });
  }

  function start(cfg) {
    if (!cfg.enabled || cfg.disabledHosts.includes(location.hostname)) return;
    document.documentElement.appendChild(host);
    if (cfg.inline) injectInline();
    if (cfg.sticky) setTimeout(showSticky, 1500);
    if (cfg.interstitial) setTimeout(showInterstitial, 600);
    if (cfg.scrollOverlay) armScrollOverlay();
  }

  try {
    chrome.storage.sync.get(DEFAULTS, start);
  } catch {
    start(DEFAULTS);
  }

  function STYLE() {
    return `
    :host { all: initial; }
    * { box-sizing: border-box; font-family: "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .ad {
      position: relative; display: inline-flex; flex-direction: column; justify-content: center;
      gap: 6px; padding: 14px 16px; text-align: left; color: #fff; overflow: hidden;
      background: linear-gradient(135deg, var(--c), #111 160%);
      border: 3px double #f5d76e; border-radius: 4px; box-shadow: 0 6px 24px rgba(0,0,0,.35);
      animation: blink 1.2s steps(2) infinite;
    }
    .ad.compact { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding: 8px 16px; }
    .label { position: absolute; top: 0; right: 0; background: #f5d76e; color: #111; font-size: 10px; padding: 1px 6px; }
    .sponsor { font-size: 11px; opacity: .85; }
    .title { font-size: 18px; font-weight: 700; line-height: 1.3; }
    .title.big { font-size: clamp(22px, 4vw, 40px); }
    .ad.compact .title { font-size: 16px; }
    .body { font-size: 13px; line-height: 1.5; opacity: .95; }
    .meta { display: flex; flex-wrap: wrap; gap: 6px; font-size: 11px; }
    .scarcity { color: #fde047; font-weight: 700; animation: pulse .8s ease-in-out infinite alternate; }
    .proof { opacity: .8; }
    .cta { align-self: flex-start; margin-top: 4px; padding: 6px 14px; border: 0; border-radius: 999px;
      background: #f5d76e; color: #111; font-weight: 700; cursor: pointer; font-size: 13px; }
    .shake { animation: shake .4s; }
    .interstitial { position: fixed; inset: 0; z-index: 2147483647; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 12px; background: rgba(10,10,10,.82); }
    .countdown { color: #ddd; font-size: 13px; min-height: 1em; }
    .tiny-close { position: fixed; top: 12px; right: 14px; width: 12px; height: 12px; padding: 0; line-height: 10px;
      font-size: 9px; border: 0; background: rgba(255,255,255,.35); color: #000; cursor: pointer; transition: top .15s, left .15s; }
    .tiny-close.corner { position: absolute; top: -6px; right: -6px; }
    .vague { padding: 10px 28px; font-size: 15px; border: 0; background: #f5d76e; font-weight: 700; cursor: pointer; }
    .shame { background: none; border: 0; color: #888; font-size: 10px; text-decoration: underline; cursor: pointer; }
    .scroll-pop { position: fixed; z-index: 2147483646; left: 50%; top: 50%; transform: translate(-50%,-50%);
      animation: drop .35s ease-out; }
    .sticky { position: fixed; z-index: 2147483645; left: 0; right: 0; bottom: 0; height: 40vh; color: #fff;
      display: flex; align-items: center; justify-content: center; text-align: center; padding: 24px;
      background: linear-gradient(0deg, #111, var(--c)); border-top: 4px solid #f5d76e; animation: rise .5s ease-out; }
    .sticky-inner { display: flex; flex-direction: column; gap: 8px; max-width: 900px; }
    .fake-x { position: absolute; top: 8px; left: 10px; width: 44px; height: 44px; font-size: 38px; line-height: 40px;
      text-align: center; color: rgba(255,255,255,.7); }
    .fake-x .hit { position: absolute; left: 18px; top: 18px; width: 6px; height: 6px; padding: 0; border: 0;
      background: transparent; cursor: pointer; }
    @keyframes blink { 50% { border-color: #fff; } }
    @keyframes pulse { to { opacity: .45; } }
    @keyframes shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
    @keyframes drop { from { transform: translate(-50%,-120%); } }
    @keyframes rise { from { transform: translateY(100%); } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
    `;
  }
})();

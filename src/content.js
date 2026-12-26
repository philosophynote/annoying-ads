/* global annoyingRunTraps, ANNOYING_ADS, ANNOYING_DARK_PATTERNS, ANNOYING_DEFAULTS, annoyingLoadAds, annoyingLoadCopy, annoyingLoadSet, chrome */
// annoying-ads: JIAA「広告フォーマットに関するガイドライン」と
// Coalition for Better Ads「Better Ads Standards」で避けるべきとされる広告体験を、
// ダミー広告で敢えて再現する。外部通信は一切しない。
(() => {
  if (window.__annoyingAdsLoaded) return;
  window.__annoyingAdsLoaded = true;

  // 煽り文句。設定画面で編集されていればそれを使う
  let DP = ANNOYING_DARK_PATTERNS;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    if (tag === "button") n.type = "button";
    return n;
  };
  // 利用者が入力した文言も入るので、innerHTML に差し込む前に必ずエスケープする
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  let cfg = ANNOYING_DEFAULTS;
  // 表示する広告。設定画面で選んだセット（編集されていればその内容）を使う
  let ADS = ANNOYING_ADS;

  // ページのCSSと干渉しないよう Shadow DOM の中に描画する
  const host = el("div");
  host.id = "annoying-ads-root";
  host.style.cssText = "all: initial; position: static;";
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `<style>${STYLE()}</style>`;

  // 本文中に差し込む要素は、それぞれ独立した Shadow DOM に入れる
  function inlineSlot(child) {
    const slot = el("div", "annoying-ads-inline");
    slot.style.cssText = "all: initial; display: block; margin: 16px auto; text-align: center;";
    const sr = slot.attachShadow({ mode: "closed" });
    sr.innerHTML = `<style>${STYLE()}</style>`;
    sr.appendChild(child);
    return slot;
  }

  function creative(ad, { w, h, compact = false } = {}) {
    const box = el("div", "ad" + (compact ? " compact" : ""));
    box.style.setProperty("--c", ad.color);
    if (w) box.style.width = w + "px";
    if (h) box.style.height = h + "px";
    box.innerHTML = `
      <span class="label">広告</span>
      <div class="sponsor">提供：${esc(ad.sponsor)}</div>
      <div class="title">${esc(ad.title)}</div>
      ${compact ? "" : `<div class="body">${esc(ad.body)}</div>`}
      <div class="meta">
        <span class="scarcity">${esc(pick(DP.scarcity))}</span>
        ${compact ? "" : `<span class="proof">${esc(pick(DP.socialProof))}</span>`}
      </div>
      <button class="cta" type="button">${esc(ad.cta)}</button>`;
    // クリックしても何も起きない（実在の遷移先はない）。ただ揺れるだけ。
    box.querySelector(".cta").addEventListener("click", (e) => {
      e.stopPropagation();
      box.classList.remove("shake");
      void box.offsetWidth;
      box.classList.add("shake");
    });
    return box;
  }

  // ───────── 音：Web Audio で合成したホーンの音。外部の音声ファイルは使わない ─────────
  // ブラウザの自動再生制限により、ページ上で最初の操作があるまでは鳴らせない。
  const sound = (() => {
    const holders = new Set();
    let ctx, gain, osc, timer;
    let unlocked = false;
    let muted = false;
    const blast = () => {
      if (!ctx || muted || !holders.size) return;
      const t = ctx.currentTime;
      osc.frequency.cancelScheduledValues(t);
      osc.frequency.setValueAtTime(110, t);
      osc.frequency.linearRampToValueAtTime(165, t + 0.5);
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.07, t + 0.3);
      gain.gain.setValueAtTime(0.07, t + 1.6);
      gain.gain.linearRampToValueAtTime(0.0001, t + 2.1);
    };
    const sync = () => {
      const want = unlocked && !muted && holders.size > 0 && cfg.sound;
      if (want && !ctx) {
        ctx = new AudioContext();
        gain = ctx.createGain();
        gain.gain.value = 0.0001;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 600;
        osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.connect(lp).connect(gain).connect(ctx.destination);
        osc.start();
      }
      if (want && !timer) {
        ctx.resume();
        blast();
        timer = setInterval(blast, 3000);
      } else if (!want && timer) {
        clearInterval(timer);
        timer = null;
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      }
    };
    const unlock = () => {
      unlocked = true;
      sync();
    };
    window.addEventListener("pointerdown", unlock, { capture: true, once: true });
    window.addEventListener("keydown", unlock, { capture: true, once: true });
    return {
      on: (who) => (holders.add(who), sync()),
      off: (who) => (holders.delete(who), sync()),
      toggleMute: () => ((muted = !muted), sync(), muted),
      get muted() {
        return muted;
      },
    };
  })();

  // 動画に見立てたアニメーション広告（実際の動画ファイルは使わない）
  function videoAd(extraClass = "") {
    const ad = pick(ADS);
    const v = el("div", "video " + extraClass);
    v.style.setProperty("--c", ad.color);
    v.innerHTML = `
      <span class="label">広告</span>
      <div class="scene"></div>
      <div class="bar"><span>▶</span><div class="track"><i></i></div>
        <button class="mute" type="button" title="消音">♪</button></div>`;
    const scenes = [ad.title, ad.body, `提供：${ad.sponsor}`, `${ad.cta}！`, pick(DP.scarcity)];
    const scene = v.querySelector(".scene");
    let i = 0;
    const next = () => {
      scene.textContent = scenes[i++ % scenes.length];
      scene.classList.remove("in");
      void scene.offsetWidth;
      scene.classList.add("in");
    };
    next();
    const t = setInterval(() => (v.isConnected ? next() : clearInterval(t)), 2200);
    const mute = v.querySelector(".mute");
    mute.addEventListener("click", (e) => {
      e.stopPropagation();
      mute.textContent = sound.toggleMute() ? "×" : "♪";
    });
    return v;
  }

  // ───────── 1) プレスティシャル：5秒間閉じられない。×は小さく、最初は逃げる ─────────
  // 閉じられたら onClosed を呼ぶ（「コンテンツを見る」で出直したときは、その広告が閉じられるまで待つ）
  function showInterstitial(onClosed) {
    const ov = el("div", "interstitial");
    const box = creative(pick(ADS), { w: 336, h: 280 });
    const countdown = el("div", "countdown");
    const close = el("button", "tiny-close");
    close.textContent = "×";
    const vague = el("button", "vague");
    vague.textContent = pick(DP.vagueClose);
    const shame = el("button", "shame");
    shame.textContent = pick(DP.confirmShame);
    close.hidden = vague.hidden = shame.hidden = true;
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

    let dodges = 2;
    close.addEventListener("mouseenter", () => {
      if (dodges-- <= 0) return;
      close.style.top = 8 + Math.random() * 60 + "%";
      close.style.left = 8 + Math.random() * 80 + "%";
    });
    const dismiss = () => {
      ov.remove();
      onClosed();
    };
    close.addEventListener("click", dismiss);
    shame.addEventListener("click", dismiss);
    // 「コンテンツを見る」を押すと…もう1回広告が出る
    vague.addEventListener("click", () => {
      ov.remove();
      setTimeout(() => showInterstitial(onClosed), 300);
    });
  }

  // ───────── 2) ポップアップ：スクロール中に覆いかぶさる ─────────
  function armScrollPopup() {
    let last = 0;
    let open = false;
    window.addEventListener(
      "scroll",
      () => {
        const now = Date.now();
        if (open || now - last < 15000 || Math.random() > 0.08) return;
        last = now;
        open = true;
        const wrap = el("div", "scroll-pop");
        const x = el("button", "tiny-close corner");
        x.textContent = "×";
        x.addEventListener("click", () => {
          wrap.remove();
          open = false;
        });
        wrap.append(creative(pick(ADS), { w: 300, h: 250 }), x);
        root.appendChild(wrap);
      },
      { passive: true }
    );
  }

  // ───────── 3) 巨大スティッキー：画面の30%超（ここでは40%）を下端に固定 ─────────
  function showSticky() {
    const ad = pick(ADS);
    const bar = el("div", "sticky");
    bar.style.setProperty("--c", ad.color);
    bar.innerHTML = `
      <span class="label">広告</span>
      <div class="sticky-inner">
        <div class="sponsor">提供：${esc(ad.sponsor)}</div>
        <div class="title big">${esc(ad.title)}</div>
        <div class="body">${esc(ad.body)}</div>
        <div class="scarcity">${esc(pick(DP.scarcity))}</div>
      </div>
      <div class="fake-x" aria-hidden="true">×<button class="hit" type="button" title="閉じる"></button></div>`;
    bar.querySelector(".hit").addEventListener("click", () => {
      bar.remove();
      setTimeout(showSticky, 20000);
    });
    root.appendChild(bar);
  }

  // ───────── 4) 本文への差し込み：バナー、広告密度、動画、300×600 ─────────
  function contentParas() {
    const all = [...document.querySelectorAll("p")].filter(
      (p) =>
        p.textContent.trim().length > 80 &&
        p.offsetParent !== null &&
        !p.closest("header, footer, nav, aside")
    );
    if (!all.length) return { paras: [], box: null };
    const votes = new Map();
    for (const p of all) {
      const k = p.closest("article, main") || p.parentElement;
      votes.set(k, (votes.get(k) || 0) + 1);
    }
    const box = [...votes].sort((a, b) => b[1] - a[1])[0][0];
    return { paras: all.filter((p) => box.contains(p)).slice(0, 80), box };
  }

  function injectInline(paras, box) {
    const wide = paras[0].clientWidth >= 728;
    const sizes = wide
      ? [{ w: 728, h: 90, compact: true }, { w: 300, h: 250 }, { w: 336, h: 280 }]
      : [{ w: 300, h: 250 }];
    const place = (p, size) =>
      p.after(inlineSlot(creative(pick(ADS), size)));

    if (!cfg.density) {
      paras.forEach((p, i) => i % 4 === 2 && place(p, sizes[0]));
      return;
    }
    // 広告密度 = 本文領域内の広告の高さの合計 ÷ 本文領域の高さ。
    // 50% を超えるには、広告の高さが元の本文より長くなければならない。
    const target = box.scrollHeight * 1.15;
    let total = 0;
    for (let i = 0; total < target && i < 150; i++) {
      const size = sizes[i % sizes.length];
      place(paras[i % paras.length], size);
      total += size.h + 32;
    }
  }

  // 自動再生の動画広告。本文中に置き、画面外に出たら隅に飛び出して付いてくる。
  function injectVideo(paras) {
    let pop = null;
    let snoozed = false;
    const showPop = () => {
      if (pop || snoozed) return;
      pop = el("div", "popout");
      const x = el("button", "tiny-close corner");
      x.textContent = "×";
      x.addEventListener("click", () => {
        hidePop();
        snoozed = true;
        setTimeout(() => (snoozed = false), 20000);
      });
      pop.append(videoAd(), x);
      root.appendChild(pop);
    };
    const hidePop = () => {
      if (pop) pop.remove();
      pop = null;
    };
    sound.on("video");
    if (!paras.length) {
      showPop();
      return;
    }
    const slot = inlineSlot(videoAd("inline"));
    paras[0].after(slot);
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? hidePop() : showPop())).observe(slot);
  }

  // ───────── 5) 全画面スクロールオーバー：スクロールで通り抜けるしかない ─────────
  function armScrollover() {
    const ad = pick(ADS);
    const ov = el("div", "scrollover");
    ov.style.setProperty("--c", ad.color);
    ov.innerHTML = `
      <span class="label">広告</span>
      <div class="sponsor">提供：${esc(ad.sponsor)}</div>
      <div class="title big">${esc(ad.title)}</div>
      <div class="body">${esc(ad.body)}</div>
      <div class="scarcity">${esc(pick(DP.scarcity))}</div>
      <div class="hint">スクロールして記事に戻る ↓</div>`;
    ov.style.display = "none";
    root.appendChild(ov);
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - innerHeight;
      const start = Math.max(200, scrollable * 0.25);
      const d = scrollY - start;
      if (d < 0 || d > innerHeight * 2) {
        ov.style.display = "none";
        return;
      }
      ov.style.display = "flex";
      ov.style.transform = `translateY(${innerHeight - d}px)`;
    };
    window.addEventListener("scroll", update, { passive: true });
  }

  // ───────── 6) ポスティシャル：リンクを押すと、移動の前に5秒待たされる ─────────
  function armPostitial() {
    let leaving = false;
    document.addEventListener(
      "click",
      (e) => {
        if (leaving || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.composedPath().find((n) => n instanceof HTMLAnchorElement && n.href);
        if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
        let u;
        try {
          u = new URL(a.href);
        } catch {
          return;
        }
        if (!/^https?:$/.test(u.protocol)) return;
        const samePage = u.origin + u.pathname + u.search === location.origin + location.pathname + location.search;
        if (samePage && u.hash) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        leaving = true;
        const ov = el("div", "interstitial");
        const countdown = el("div", "countdown");
        ov.append(creative(pick(ADS), { w: 336, h: 280 }), countdown);
        root.appendChild(ov);
        let sec = 5;
        const tick = () => {
          if (sec === 0) {
            location.assign(u.href);
            return;
          }
          countdown.textContent = `${sec} 秒後に次のページへ移動します`;
          sec -= 1;
          setTimeout(tick, 1000);
        };
        tick();
      },
      true
    );
  }

  // ───────── 7) 動画プレーヤーへの割り込み（短尺動画向けの3種） ─────────
  function armPlayers() {
    const states = new WeakMap();
    const tracked = new Set();
    let looping = false;
    // ページ側の <video> の位置に合わせて、こちらの要素を重ね続ける
    const loop = () => {
      for (const t of tracked) {
        if (!t.node.isConnected || !t.video.isConnected) {
          tracked.delete(t);
          continue;
        }
        const r = t.video.getBoundingClientRect();
        const s = t.node.style;
        if (r.width < 100 || r.bottom < 0 || r.top > innerHeight) {
          s.visibility = "hidden";
          continue;
        }
        s.visibility = "";
        const g = t.place(r);
        s.left = g.x + "px";
        s.top = g.y + "px";
        s.width = g.w + "px";
        s.height = g.h + "px";
      }
      looping = tracked.size > 0;
      if (looping) requestAnimationFrame(loop);
    };
    const track = (node, video, place) => {
      tracked.add({ node, video, place });
      root.appendChild(node);
      if (!looping) {
        looping = true;
        requestAnimationFrame(loop);
      }
    };

    // プレロール／ミッドロール：再生を止め、プレーヤー全体を広告で覆う。スキップはできない。
    const roll = (video, st, seconds, kind) => {
      st.busy = true;
      video.pause();
      const node = el("div", "roll");
      const inner = videoAd("fill");
      const info = el("div", "roll-info");
      node.append(inner, info);
      track(node, video, (r) => ({ x: r.left, y: r.top, w: r.width, h: r.height }));
      sound.on(node);
      let sec = seconds;
      const tick = () => {
        if (sec === 0 || !video.isConnected) {
          sound.off(node);
          node.remove();
          st.busy = false;
          video.play().catch(() => {});
          return;
        }
        info.textContent = `${kind}広告 ・ あと ${sec} 秒（スキップできません）`;
        sec -= 1;
        setTimeout(tick, 1000);
      };
      tick();
    };

    // 再生中、プレーヤーの中央3分の1に被さる大型広告（面積はプレーヤーの約24%）
    const overlay = (video, st) => {
      const node = el("div", "vover");
      const x = el("button", "tiny-close corner");
      x.textContent = "×";
      const show = () => (node.style.display = video.paused || st.busy || st.snooze ? "none" : "");
      x.addEventListener("click", () => {
        st.snooze = true;
        show();
        setTimeout(() => ((st.snooze = false), show()), 15000);
      });
      node.append(creative(pick(ADS), { compact: true }), x);
      track(node, video, (r) => ({
        x: r.left + r.width * 0.15,
        y: r.top + r.height * 0.33,
        w: r.width * 0.7,
        h: r.height * 0.34,
      }));
      for (const ev of ["play", "pause", "timeupdate"]) video.addEventListener(ev, show);
      show();
    };

    document.addEventListener(
      "play",
      (e) => {
        const video = e.target;
        if (!(video instanceof HTMLVideoElement) || video.muted || video.loop) return;
        const r = video.getBoundingClientRect();
        if (r.width < 300 || r.height < 150) return;
        let st = states.get(video);
        if (!st) {
          st = { pre: false, mid: false, busy: false, snooze: false };
          states.set(video, st);
          overlay(video, st);
          video.addEventListener("emptied", () => (st.pre = st.mid = false));
          video.addEventListener("timeupdate", () => {
            const d = video.duration;
            if (st.mid || st.busy || !isFinite(d) || d < 20) return;
            if (video.currentTime > Math.min(d / 2, 60)) {
              st.mid = true;
              roll(video, st, 10, "ミッドロール");
            }
          });
        }
        if (st.busy) {
          video.pause();
          return;
        }
        if (!st.pre) {
          st.pre = true;
          // Better Ads Standards：合計31秒を超え、最初の6秒以内にスキップできないプレロール
          roll(video, st, 32, "プレロール");
        }
      },
      true
    );
  }

  // ───────── 8) 消せない広告（src/traps.js） ─────────
  function runTraps(firstDelay) {
    const takeAds = (n) => {
      let pool = [];
      return Array.from({ length: n }, () => {
        if (!pool.length) pool = [...ADS];
        return pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      });
    };
    annoyingRunTraps({ root, takeAds, creative, esc }, cfg, firstDelay);
  }

  function start(stored) {
    cfg = stored;
    if (!cfg.enabled || cfg.disabledHosts.includes(location.hostname)) return;
    document.documentElement.appendChild(host);
    const { paras, box } = contentParas();
    if (cfg.inline && paras.length) injectInline(paras, box);
    if (cfg.video) {
      // 固定動画広告と組み合わせる大型インライン広告（300×600）
      if (paras.length > 1) {
        paras[1].after(inlineSlot(creative(pick(ADS), { w: 300, h: 600 })));
      }
      injectVideo(paras);
    }
    if (cfg.sticky) setTimeout(showSticky, 1500);
    // 消せない広告は、全画面広告が閉じられてから順番に出す
    if (cfg.interstitial) setTimeout(() => showInterstitial(() => runTraps(4000)), 600);
    else runTraps(2000);
    if (cfg.scrollOverlay) armScrollPopup();
    if (cfg.scrollover) armScrollover();
    if (cfg.postitial) armPostitial();
    if (cfg.player) armPlayers();
  }

  annoyingLoadSet((set) =>
    annoyingLoadAds(set, (ads) => {
      ADS = ads;
      annoyingLoadCopy(set, (copy) => {
        DP = copy;
        try {
          chrome.storage.sync.get(ANNOYING_DEFAULTS, start);
        } catch {
          start(ANNOYING_DEFAULTS);
        }
      });
    })
  );

  function STYLE() {
    return `
    :host { all: initial; }
    * { box-sizing: border-box; font-family: "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .ad {
      position: relative; display: inline-flex; flex-direction: column; justify-content: center;
      gap: 6px; padding: 14px 16px; text-align: left; color: #fff; overflow: hidden; max-width: 100%;
      background: linear-gradient(135deg, var(--c), #111 160%);
      border: 3px double #f5d76e; border-radius: 4px; box-shadow: 0 6px 24px rgba(0,0,0,.35);
    }
    .ad.compact { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding: 8px 16px; }
    .label { position: absolute; top: 0; right: 0; background: #f5d76e; color: #111; font-size: 10px; padding: 1px 6px; z-index: 1; }
    .sponsor { font-size: 11px; opacity: .85; }
    .title { font-size: 18px; font-weight: 700; line-height: 1.3; }
    .title.big { font-size: clamp(22px, 4vw, 40px); }
    .ad.compact .title { font-size: 16px; }
    .body { font-size: 13px; line-height: 1.5; opacity: .95; }
    .meta { display: flex; flex-wrap: wrap; gap: 6px; font-size: 11px; }
    .scarcity { color: #fde047; font-weight: 700; }
    .proof { opacity: .8; }
    .cta { align-self: flex-start; margin-top: 4px; padding: 6px 14px; border: 0; border-radius: 999px;
      background: #f5d76e; color: #111; font-weight: 700; cursor: pointer; font-size: 13px; }
    .shake { animation: shake .4s; }
    .interstitial { position: fixed; inset: 0; z-index: 2147483647; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 12px; background: rgba(10,10,10,.82); }
    .countdown { color: #ddd; font-size: 13px; min-height: 1em; }
    .tiny-close { position: fixed; top: 12px; right: 14px; width: 12px; height: 12px; padding: 0; line-height: 10px;
      font-size: 9px; border: 0; background: rgba(255,255,255,.35); color: #000; cursor: pointer; transition: top .15s, left .15s; }
    .tiny-close.corner { position: absolute; top: -6px; right: -6px; z-index: 2; }
    .vague { padding: 10px 28px; font-size: 15px; border: 0; background: #f5d76e; font-weight: 700; cursor: pointer; }
    .shame { background: none; border: 0; color: #888; font-size: 10px; text-decoration: underline; cursor: pointer; }
    .scroll-pop { position: fixed; z-index: 2147483646; left: 50%; top: 50%; transform: translate(-50%,-50%);
      animation: drop .35s ease-out; }
    .sticky { position: fixed; z-index: 2147483643; left: 0; right: 0; bottom: 0; height: 40vh; color: #fff;
      display: flex; align-items: center; justify-content: center; text-align: center; padding: 24px;
      background: linear-gradient(0deg, #111, var(--c)); border-top: 4px solid #f5d76e; }
    .sticky-inner { display: flex; flex-direction: column; gap: 8px; max-width: 900px; }
    .fake-x { position: absolute; top: 8px; left: 10px; width: 44px; height: 44px; font-size: 38px; line-height: 40px;
      text-align: center; opacity: .7; }
    .fake-x .hit { position: absolute; left: 18px; top: 18px; width: 6px; height: 6px; padding: 0; border: 0;
      background: transparent; cursor: pointer; }
    .scrollover { position: fixed; z-index: 2147483645; left: 0; top: 0; width: 100vw; height: 100vh; color: #fff;
      flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; padding: 24px;
      background: linear-gradient(160deg, var(--c), #111); border-block: 6px double #f5d76e; will-change: transform; }
    .scrollover .hint { margin-top: 24px; font-size: 13px; opacity: .7; }
    .video { position: relative; display: inline-flex; align-items: center; justify-content: center; overflow: hidden;
      width: 320px; aspect-ratio: 16 / 9; color: #fff; text-align: center;
      background: linear-gradient(120deg, var(--c), #111, var(--c)); background-size: 300% 100%;
      animation: pan 4s linear infinite; border: 2px solid #f5d76e; }
    .video.inline { width: min(480px, 100%); }
    .video.fill { width: 100%; height: 100%; aspect-ratio: auto; border: 0; }
    .scene { padding: 0 20px 22px; font-size: 20px; font-weight: 700; line-height: 1.4; }
    .scene.in { animation: zoom 2.2s ease-out; }
    .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 22px; display: flex; align-items: center; gap: 6px;
      padding: 0 6px; font-size: 10px; background: rgba(0,0,0,.6); }
    .track { flex: 1; height: 3px; background: rgba(255,255,255,.3); }
    .track i { display: block; height: 100%; background: #f5d76e; animation: progress 30s linear infinite; }
    .mute { width: 12px; height: 12px; padding: 0; border: 0; font-size: 9px; line-height: 12px; background: none;
      color: #fff; cursor: pointer; }
    .popout { position: fixed; z-index: 2147483644; right: 12px; bottom: 12px; box-shadow: 0 8px 30px rgba(0,0,0,.5);
      animation: rise .4s ease-out; }
    .roll { position: fixed; z-index: 2147483642; background: #000; }
    .roll-info { position: absolute; top: 8px; left: 8px; padding: 3px 8px; font-size: 12px; color: #fff;
      background: rgba(0,0,0,.7); }
    .vover { position: fixed; z-index: 2147483641; }
    .vover .ad { width: 100%; height: 100%; justify-content: center; }
    @keyframes shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
    @keyframes drop { from { transform: translate(-50%,-120%); } }
    @keyframes rise { from { transform: translateY(120%); } }
    @keyframes pan { to { background-position: 300% 0; } }
    @keyframes zoom { from { transform: scale(.6); opacity: 0; } 20% { transform: scale(1); opacity: 1; } }
    @keyframes progress { from { width: 0; } to { width: 100%; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
    `;
  }
})();

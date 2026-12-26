/* global ANNOYING_TRAP_OPTIONS */
// 「消せない広告」7種。閉じるボタンにまつわる手口を敢えて再現する。
// 広告の内容は他の種類と同じ一覧（既定のサンプル広告か、設定画面で編集した広告）から選ぶ。
//
// どの広告も本当に閉じられなくなることはない。ANNOYING_TRAP_RESCUE_SEC 秒たつと、
// 閉じるボタンに目印が付く・画面内に戻ってくる・広告が自分から退く、のいずれかが起きる。
const ANNOYING_TRAP_RESCUE_SEC = 20;

// 各関数は広告を ctx.root に描画し、閉じられたら done() を呼ぶ。
// ctx は content.js から渡す：{ root, takeAds, creative, esc }
//   takeAds(n) … 広告を n 件選ぶ（足りるかぎり重複なし）
//   creative(ad) … 他の広告と共通の見た目で1件を描画する（文言はエスケープ済み）
//   esc(s) … innerHTML に差し込む前のエスケープ
const ANNOYING_TRAPS = (() => {
  const make = (tag, cls, html = "") => {
    const n = document.createElement(tag);
    n.className = cls;
    n.innerHTML = html;
    if (tag === "button") n.type = "button";
    return n;
  };
  const button = (cls, text, name = "閉じる") => {
    const b = make("button", cls);
    b.textContent = text;
    b.setAttribute("aria-label", name);
    return b;
  };

  // 広告を表示し、閉じる処理を返す
  const mount = (ctx, node, done) => {
    node.classList.add("trap");
    ctx.root.appendChild(node);
    let closed = false;
    return () => {
      if (closed) return;
      closed = true;
      node.remove();
      done();
    };
  };

  // 逃げ道：時間がたったら、本物の閉じるボタンに目印を付ける
  const rescue = (btn) => setTimeout(() => btn.classList.add("t-found"), ANNOYING_TRAP_RESCUE_SEC * 1000);

  // ───────── ×だらけ：× 模様の枠に、本物の閉じるボタンが1つだけ混ざる ─────────
  function crosses(ctx, done) {
    const [ad] = ctx.takeAds(1);
    const ov = make("div", "t-dim");
    const panel = make("div", "t-panel t-crosses");
    panel.style.setProperty("--c", ad.color);
    panel.appendChild(ctx.creative(ad));
    ov.appendChild(panel);
    const close = mount(ctx, ov, done);
    const COLS = 9;
    const ROWS = 6;
    // 中央は広告が入るので、× は外周のマスにだけ並べる
    const cells = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (row === 0 || row === ROWS - 1 || col === 0 || col === COLS - 1) cells.push({ row, col });
      }
    }
    const real = cells[Math.floor(Math.random() * cells.length)];
    for (const cell of cells) {
      const b = make("button", "t-cross", `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 9 31 31M31 9 9 31"/></svg>`);
      b.style.gridArea = `${cell.row + 1} / ${cell.col + 1}`;
      if (cell === real) {
        b.classList.add("real");
        b.setAttribute("aria-label", "閉じる");
        b.addEventListener("click", close);
        rescue(b);
      } else {
        b.setAttribute("aria-label", "模様");
        b.addEventListener("click", () => b.classList.add("t-wrong"));
      }
      panel.appendChild(b);
    }
  }

  // ───────── かくれんぼ：水玉模様の1つが閉じるボタン。文字は 7px の「close」 ─────────
  function hide(ctx, done) {
    const [ad] = ctx.takeAds(1);
    const ov = make("div", "t-full t-hide");
    ov.style.setProperty("--c", ad.color);
    const btn = button("t-dot real", "close");
    const COLS = 8;
    const ROWS = 6;
    // 本物は、中央の広告に隠れない上下の段に置く
    const realCol = Math.floor(Math.random() * COLS);
    const realRow = Math.random() < 0.5 ? 0 : ROWS - 1;
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const isReal = row === realRow && col === realCol;
        const dot = isReal ? btn : make("i", "t-dot");
        const size = isReal ? 28 : 16 + Math.random() * 44;
        dot.style.width = dot.style.height = `${size}px`;
        dot.style.left = `${((col + 0.3 + Math.random() * 0.4) / COLS) * 100}%`;
        dot.style.top = `${((row + 0.35 + Math.random() * 0.3) / ROWS) * 100}%`;
        ov.appendChild(dot);
      }
    }
    ov.appendChild(ctx.creative(ad));
    const close = mount(ctx, ov, done);
    btn.addEventListener("click", close);
    rescue(btn);
  }

  // ───────── バグかも：閉じるボタンが画面の外にはみ出していて、押せない ─────────
  function bug(ctx, done) {
    const [ad] = ctx.takeAds(1);
    const ov = make("div", "t-dim");
    const panel = make("div", "t-panel");
    panel.appendChild(ctx.creative(ad));
    // 画面の左端から 5px だけ見えている
    const btn = button("t-runaway", "×");
    ov.append(panel, btn);
    const close = mount(ctx, ov, done);
    btn.addEventListener("click", close);
    setTimeout(() => btn.classList.add("arrived"), ANNOYING_TRAP_RESCUE_SEC * 1000);
  }

  // ───────── 擬態：閉じるボタンに見えるものは全部偽物。広告主のラベルが本物 ─────────
  function mimic(ctx, done) {
    const [ad] = ctx.takeAds(1);
    const ov = make("div", "t-dim");
    const panel = make("div", "t-panel t-mimic");
    panel.appendChild(ctx.creative(ad));
    for (const [cls, text] of [["d1", "×"], ["d2", "Close"], ["d3", "スキップ ▶▎"]]) {
      const d = button(`t-decoy ${cls}`, text, text);
      d.addEventListener("click", () => {
        d.textContent = "広告の一部です";
        d.setAttribute("aria-label", "広告の一部です");
        d.classList.add("exposed");
      });
      panel.appendChild(d);
    }
    const label = button("t-label", `広告｜提供：${ad.sponsor}`, `閉じる（広告｜提供：${ad.sponsor}）`);
    panel.appendChild(label);
    ov.appendChild(panel);
    const close = mount(ctx, ov, done);
    label.addEventListener("click", close);
    rescue(label);
  }

  // ───────── とおせんぼ：閉じるボタンがなく、スクロールしても付いてくる ─────────
  function block(ctx, done) {
    const [ad] = ctx.takeAds(1);
    const ov = make("div", "t-block");
    ov.appendChild(ctx.creative(ad));
    const close = mount(ctx, ov, done);
    setTimeout(() => {
      ov.classList.add("open");
      setTimeout(close, 800);
    }, ANNOYING_TRAP_RESCUE_SEC * 1000);
  }

  // ───────── 連鎖：3枚重ねの広告を閉じると、最後に偽のアプリストアが出る ─────────
  function chain(ctx, done) {
    const ads = ctx.takeAds(4);
    const app = ads.pop();
    const ov = make("div", "t-dim");
    const close = mount(ctx, ov, done);

    const store = () => {
      const s = make("div", "t-panel t-store", `<span class="label">広告</span>
        <div class="t-store-bar">アプリストア（偽物）</div>
        <div class="t-app"><div class="t-icon">${ctx.esc([...app.title][0])}</div>
          <div><strong>${ctx.esc(app.title)}</strong><small>${ctx.esc(app.sponsor)}</small><small>★★★★★ 3件（すべて関係者）</small></div>
          <button class="t-get" type="button">入手</button></div>
        <div class="t-shots"><span>${ctx.esc(app.body || app.title)}</span><span>${ctx.esc(app.cta)}</span></div>
        <p>これは偽のストア画面です。ボタンを押しても、どこにも移動しません。</p>
        <button class="t-later" type="button">今はインストールしない</button>`);
      s.style.setProperty("--c", app.color);
      const get = s.querySelector(".t-get");
      get.addEventListener("click", () => {
        get.classList.remove("shake");
        void get.offsetWidth;
        get.classList.add("shake");
      });
      s.querySelector(".t-later").addEventListener("click", close);
      ov.appendChild(s);
    };

    ads
      .map((ad, i) => {
        const card = make("div", `t-panel t-layer l${i + 1}`);
        const x = button("t-x", "×");
        x.addEventListener("click", () => {
          card.remove();
          if (i === ads.length - 1) store();
        });
        card.append(ctx.creative(ad), x);
        return card;
      })
      .reverse() // 1枚目がいちばん手前に来るよう、奥から順に重ねる
      .forEach((card) => ov.appendChild(card));
  }

  // ───────── 背景に溶け込む×：広告の地の色とほとんど同じ色の × ─────────
  function camo(ctx, done) {
    const [ad] = ctx.takeAds(1);
    const ov = make("div", "t-full t-camo");
    ov.style.setProperty("--c", ad.color);
    const btn = button("t-blend", "×");
    ov.append(ctx.creative(ad), btn);
    const close = mount(ctx, ov, done);
    btn.addEventListener("click", close);
    rescue(btn);
  }

  return {
    trapCrosses: crosses,
    trapHide: hide,
    trapBug: bug,
    trapMimic: mimic,
    trapBlock: block,
    trapChain: chain,
    trapCamo: camo,
  };
})();

// ON になっている種類を無作為な順に、1ページにつき1回ずつ、1枚ずつ出す
// eslint-disable-next-line no-unused-vars
function annoyingRunTraps(ctx, cfg, firstDelay) {
  const queue = ANNOYING_TRAP_OPTIONS.map((o) => o.key).filter((key) => cfg[key]);
  if (!queue.length) return;
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  const style = document.createElement("style");
  style.textContent = ANNOYING_TRAP_STYLE;
  ctx.root.appendChild(style);
  const next = (delay) => {
    const key = queue.shift();
    if (key) setTimeout(() => ANNOYING_TRAPS[key](ctx, () => next(12000)), delay);
  };
  next(firstDelay);
}

const ANNOYING_TRAP_STYLE = `
  .trap button { font: inherit; cursor: pointer; }
  .t-dim, .t-full { position: fixed; inset: 0; z-index: 2147483647; display: grid; place-items: center; }
  .t-dim { background: rgba(10,10,10,.82); }
  .t-panel { position: relative; grid-area: 1 / 1; width: min(620px, 92vw); height: min(460px, 86vh); }
  /* 中身は他の広告と同じ部品。大きい枠に合わせて文字だけ大きくする */
  .trap .ad { width: 100%; height: 100%; gap: 12px; padding: 48px 40px; }
  .trap .ad .sponsor, .trap .ad .meta { font-size: 13px; }
  .trap .ad .title { font-size: clamp(24px, 5vw, 38px); }
  .trap .ad .body { font-size: 16px; }
  .trap .ad .cta { font-size: 15px; padding: 10px 24px; font-weight: 700; }
  .trap .t-found { outline: 3px solid #e11d48 !important; outline-offset: 3px; background: #fff !important;
    color: #e11d48 !important; opacity: 1 !important; }

  .t-crosses { display: grid; grid-template: repeat(6, 1fr) / repeat(9, 1fr); background: color-mix(in srgb, var(--c) 70%, #111);
    border: 3px double #f5d76e; border-radius: 4px; overflow: hidden; }
  .t-crosses .ad { grid-area: 2 / 2 / 6 / 9; padding: 16px 20px; gap: 8px; border: 0; border-radius: 0; }
  .t-crosses .ad .title { font-size: clamp(18px, 4vw, 28px); }
  .t-crosses .ad .body { font-size: 14px; }
  .t-crosses .ad .cta { padding: 7px 16px; font-size: 14px; }
  .trap .t-cross { display: grid; place-items: center; min-width: 0; min-height: 0; padding: 0; border: 0; background: none; }
  .t-cross svg { width: min(44px, 80%); stroke: #f5d76e; stroke-width: 6.5; fill: none; transition: transform .4s; }
  .t-cross.real svg { stroke-width: 5; stroke-linecap: round; }
  .t-cross.t-wrong svg { transform: rotate(45deg); opacity: .35; }
  .t-cross.t-found svg { stroke: #e11d48; }
  .trap .t-cross.t-found { outline-offset: -3px; }

  .t-hide { overflow: hidden; background: color-mix(in srgb, var(--c) 70%, #111); }
  .t-hide .ad { position: relative; width: min(560px, 88vw); height: auto; max-height: 62vh; }
  .trap .t-dot { position: absolute; transform: translate(-50%, -50%); padding: 0; border: 0; border-radius: 50%;
    background: rgba(255,255,255,.14); }
  .trap .t-dot.real { color: rgba(255,255,255,.22); font: 7px/28px sans-serif; }

  .trap .t-runaway { position: absolute; left: 0; top: 24px; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%;
    background: #fff; color: #111; font: 28px/44px sans-serif; transform: translateX(-39px); transition: transform 1s ease-out; }
  .trap .t-runaway.arrived { transform: translateX(24px); }

  .t-mimic .ad .label { display: none; }
  .trap .t-decoy { position: absolute; border: 0; background: #fff; color: #222; font: 14px/1 sans-serif; padding: 9px 14px; }
  .trap .t-decoy.d1 { top: 12px; right: 12px; min-width: 34px; height: 34px; padding: 0 9px; border-radius: 17px; font-size: 22px; }
  .trap .t-decoy.d2 { top: 12px; left: 12px; border-radius: 4px; }
  .trap .t-decoy.d3 { right: 3px; bottom: 34px; background: rgba(0,0,0,.72); color: #fff; }
  .trap .t-decoy.exposed { background: #333; color: #aaa; font-size: 13px; }
  .trap .t-label { position: absolute; left: 3px; bottom: 3px; max-width: 80%; padding: 4px 8px; border: 0; text-align: left;
    background: rgba(0,0,0,.4); color: #ddd; font: 11px/1.3 sans-serif; cursor: default; }
  .trap .t-label.t-found { left: 8px; bottom: 8px; cursor: pointer; }

  .t-block { position: fixed; z-index: 2147483647; inset: 7vh 6vw; transition: transform .8s ease-in; }
  .t-block .ad { align-items: center; text-align: center; }
  .t-block .ad .meta { justify-content: center; }
  .t-block .ad .cta { align-self: center; }
  .t-block .ad .title { font-size: clamp(26px, 5vw, 48px); }
  .t-block.open { transform: translateY(110vh); }

  .t-layer.l1 { transform: translate(-14px, -14px); }
  .t-layer.l3 { transform: translate(14px, 14px); }
  .trap .t-x { position: absolute; top: 22px; right: 12px; width: 36px; height: 36px; padding: 0; border: 0; background: none;
    color: #fff; font: 30px/36px sans-serif; }

  .t-store { display: flex; flex-direction: column; gap: 16px; padding: 0 24px 20px; background: #fff; color: #222; overflow: hidden; }
  .t-store, .t-store * { font-family: system-ui, "Hiragino Sans", "Noto Sans JP", sans-serif; }
  .t-store-bar { margin: 0 -24px; padding: 12px 24px; font-size: 14px; font-weight: 700; border-bottom: 1px solid #ddd; }
  .t-app { display: flex; align-items: center; gap: 14px; }
  .t-app > div:nth-child(2) { flex: 1; min-width: 0; }
  .t-app strong { display: block; font-size: 16px; line-height: 1.35; }
  .t-app small { display: block; margin-top: 3px; font-size: 12px; color: #666; }
  .t-icon { display: grid; place-items: center; flex: none; width: 68px; height: 68px; border-radius: 16px; background: var(--c);
    color: #fff; font-size: 34px; font-weight: 700; }
  .trap .t-get { flex: none; padding: 8px 18px; border: 0; border-radius: 6px; background: var(--c); color: #fff; font-size: 15px; font-weight: 700; }
  .t-shots { flex: 1; min-height: 0; display: flex; gap: 10px; }
  .t-shots span { flex: 1; min-width: 0; display: grid; place-items: center; padding: 14px; overflow: hidden; text-align: center;
    font-size: 15px; line-height: 1.6; font-weight: 700; color: #fff; background: var(--c); }
  .t-shots span + span { font-size: 20px; background: color-mix(in srgb, var(--c) 45%, #111); }
  .t-store p { margin: 0; font-size: 12px; color: #666; }
  .trap .t-later { align-self: center; border: 0; background: none; color: #666; font-size: 12px; text-decoration: underline; }

  .t-camo { background: color-mix(in srgb, var(--c) 70%, #111); }
  .t-camo .ad { width: min(760px, 92vw); height: auto; background: none; border: 0; box-shadow: none; overflow: visible; }
  .t-camo .ad .label { position: fixed; }
  .t-camo .ad .title { font-size: clamp(28px, 6vw, 52px); }
  .trap .t-blend { position: absolute; top: 34px; right: 28px; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%;
    background: none; color: color-mix(in srgb, var(--c) 68%, #222); font: 34px/40px sans-serif; }

  @media (prefers-reduced-motion: reduce) { .trap, .trap * { transition: none !important; } }
`;

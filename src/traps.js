/* global ANNOYING_TRAP_OPTIONS */
// 「消せない広告」7種。閉じるボタンにまつわる手口を、戦国武将の広告で敢えて再現する。
// 仕掛けと文言が一体なので、広告の内容は設定画面の編集対象にしない（ON/OFF のみ）。
//
// どの広告も本当に閉じられなくなることはない。ANNOYING_TRAP_RESCUE_SEC 秒たつと、
// 閉じるボタンに目印が付く・画面内に戻ってくる・広告が自分から退く、のいずれかが起きる。
const ANNOYING_TRAP_RESCUE_SEC = 20;

// 各関数は広告を root に描画し、閉じられたら done() を呼ぶ。
// 文言はすべて固定なので、innerHTML に外部の入力が混ざることはない。
const ANNOYING_TRAPS = (() => {
  const make = (tag, cls, html = "") => {
    const n = document.createElement(tag);
    n.className = cls;
    n.innerHTML = html;
    if (tag === "button") n.type = "button";
    return n;
  };

  const copy = ({ sponsor, title, body, cta }) => `
    ${sponsor ? `<div class="t-sponsor">提供：${sponsor}</div>` : ""}
    <div class="t-title">${title}</div>
    <div class="t-body">${body}</div>
    <button class="t-cta" type="button">${cta}</button>`;

  // 広告を表示し、閉じる処理を返す。CTA は押しても揺れるだけで、どこにも移動しない。
  const mount = (root, node, done) => {
    node.classList.add("trap");
    node.addEventListener("click", (e) => {
      const cta = e.target.closest(".t-cta");
      if (!cta) return;
      cta.classList.remove("shake");
      void cta.offsetWidth;
      cta.classList.add("shake");
    });
    root.appendChild(node);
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

  // ───────── ×だらけ：丹羽長秀。家紋「直違」が × にしか見えない ─────────
  function crosses(root, done) {
    const ov = make("div", "t-dim");
    const ad = make("div", "t-panel t-niwa", `<span class="label">広告</span><div class="t-crests"></div>
      <div class="t-niwa-copy">${copy({
        sponsor: "丹羽長秀",
        title: "家紋が、<br>× なもので。",
        body: "丹羽家の家紋「直違（すじかい）」です。閉じるボタンではありません。1つを除いて。",
        cta: "家紋入りの米を買う",
      })}</div>`);
    ov.appendChild(ad);
    const close = mount(root, ov, done);
    const crests = ad.querySelector(".t-crests");
    const COLS = 9;
    const ROWS = 6;
    // 中央は文言が入るので、家紋は外周のマスにだけ並べる
    const cells = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (row === 0 || row === ROWS - 1 || col === 0 || col === COLS - 1) cells.push({ row, col });
      }
    }
    // 右上の角は「広告」の表示と重なるので、本物は置かない
    const candidates = cells.filter((c) => c.row > 0 || c.col < COLS - 1);
    const real = candidates[Math.floor(Math.random() * candidates.length)];
    for (const cell of cells) {
      const b = make("button", "t-crest", `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 9 31 31M31 9 9 31"/></svg>`);
      b.style.gridArea = `${cell.row + 1} / ${cell.col + 1}`;
      if (cell === real) {
        b.classList.add("real");
        b.setAttribute("aria-label", "閉じる");
        b.addEventListener("click", close);
        rescue(b);
      } else {
        b.setAttribute("aria-label", "家紋");
        b.addEventListener("click", () => b.classList.add("t-wrong"));
      }
      crests.appendChild(b);
    }
  }

  // ───────── かくれんぼ：服部半蔵。月のクレーターの1つが閉じるボタン ─────────
  function hide(root, done) {
    const ov = make("div", "t-full t-hanzo", `<span class="label">広告</span>
      <div class="t-moon"><i></i><i></i><i></i><i></i><i></i><i></i>
        <button class="t-crater" type="button" aria-label="閉じる">close</button></div>
      <svg class="t-roofs" viewBox="0 0 1600 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path d="M0 260V178l120-14q60-10 96-54h210q36 44 96 54l110 12v-46l90-12q54-10 84-50h230q30 40 84 50l90 12v62l130-20q70-12 104-58h156v196z"/>
        <circle cx="838" cy="62" r="17"/><path d="M806 92q32-32 64 0z"/>
        <g class="eyes"><circle cx="832" cy="61" r="2.6"/><circle cx="844" cy="61" r="2.6"/></g></svg>
      <div class="t-hanzo-copy">${copy({
        sponsor: "服部半蔵",
        title: "忍びの者、急募。",
        body: "見つからないことが仕事です。<br>閉じるボタンも、すでに忍んでおります。",
        cta: "忍んで応募する",
      })}</div>`);
    const close = mount(root, ov, done);
    const btn = ov.querySelector(".t-crater");
    btn.addEventListener("click", close);
    rescue(btn);
  }

  // ───────── バグかも：豊臣秀吉。閉じるボタンが画面の外から駆け戻ってくる ─────────
  function bug(root, done) {
    const stops = ["備中高松", "姫路", "尼崎", "富田", "山崎"];
    const ov = make("div", "t-dim");
    const ad = make("div", "t-panel t-hideyoshi", `<span class="label">広告</span>
      ${copy({
        sponsor: "羽柴秀吉",
        title: "中国大返し<br>大感謝祭",
        body: "約200kmを駆け戻る勢いで、全品値引き中。",
        cta: "急いで買う",
      })}
      <div class="t-route"><ol>${stops.map((s) => `<li>${s}</li>`).join("")}</ol><p></p></div>`);
    // 画面の左端から 5px だけ見えている。押そうとしても、ほぼ押せない
    const btn = make("button", "t-runaway", "×");
    btn.setAttribute("aria-label", "閉じる");
    ov.append(ad, btn);
    const close = mount(root, ov, done);
    btn.addEventListener("click", close);
    const items = [...ad.querySelectorAll("li")];
    const status = ad.querySelector("p");
    let at = 0;
    const step = () => {
      items.forEach((li, i) => li.classList.toggle("on", i <= at));
      if (at === stops.length - 1) {
        status.textContent = "閉じるボタンが到着しました。お待たせしました。";
        btn.classList.add("arrived");
        return;
      }
      status.textContent = `閉じるボタンは、${stops[at]}付近を移動中です。`;
      at += 1;
      setTimeout(step, (ANNOYING_TRAP_RESCUE_SEC * 1000) / (stops.length - 1));
    };
    step();
  }

  // ───────── 擬態：武田信玄。閉じるボタンはすべて影武者、広告主のラベルが本物 ─────────
  function mimic(root, done) {
    const kabuto = `<svg viewBox="0 0 120 130" aria-hidden="true">
      <path class="mane" d="M22 52Q8 92 14 126q14-8 18-22 6 14 28 20 22-6 28-20 4 14 18 22 6-34-8-74z"/>
      <path class="face" d="M36 58h48v28q-8 22-24 24-16-2-24-24z"/>
      <path class="bowl" d="M24 60q0-42 36-44 36 2 36 44-36-14-72 0z"/>
      <path class="horn" d="M52 40Q28 34 22 4q14 20 34 22zM68 40Q92 34 98 4 84 24 64 26z"/>
      <circle class="horn" cx="60" cy="36" r="9"/>
      <path class="eye" d="M42 72l14 4M78 72l-14 4M50 96q10-6 20 0"/></svg>`;
    const ov = make("div", "t-dim");
    const ad = make("div", "t-panel t-shingen", `
      <div class="t-row">${kabuto.repeat(3)}</div>
      ${copy({
        title: "影武者、貸します。",
        body: "大事な会議も、謝罪の席も。本人と見分けがつきません。",
        cta: "影武者を手配する",
      })}
      <button class="t-decoy d1" type="button">×</button>
      <button class="t-decoy d2" type="button">Close</button>
      <button class="t-decoy d3" type="button">スキップ ▶▎</button>
      <button class="t-label" type="button" aria-label="閉じる（提供：武田信玄）">広告｜提供：武田信玄</button>`);
    ov.appendChild(ad);
    const close = mount(root, ov, done);
    for (const d of ad.querySelectorAll(".t-decoy")) {
      d.addEventListener("click", () => {
        d.textContent = "影武者でした";
        d.classList.add("exposed");
      });
    }
    const label = ad.querySelector(".t-label");
    label.addEventListener("click", close);
    rescue(label);
  }

  // ───────── とおせんぼ：北条氏政。閉じるボタンがなく、スクロールしても付いてくる ─────────
  function block(root, done) {
    const ov = make("div", "t-odawara", `<span class="label">広告</span>
      <svg class="t-castle" viewBox="0 0 400 190" aria-hidden="true">
        <path class="roof" d="M112 62q26-6 38-26h100q12 20 38 26l8 8H104zM76 122q32-8 46-28h156q14 20 46 28l10 8H66z"/>
        <path class="roof" d="M160 36q24-6 32-22h16q8 16 32 22z"/>
        <path class="wall" d="M126 70h148v24H126zM94 130h212v30H94z"/>
        <path class="win" d="M146 77h10v12h-10zM174 77h10v12h-10zM216 77h10v12h-10zM244 77h10v12h-10zM118 139h12v14h-12zM152 139h12v14h-12zM236 139h12v14h-12zM270 139h12v14h-12zM186 136h28v24h-28z"/>
        <path class="stone" d="M84 160h232l22 30H62z"/></svg>
      ${copy({
        sponsor: "北条氏政",
        title: "難攻不落、小田原城。",
        body: "上杉も武田も退いていきました。この先の記事には、お通しできません。",
        cta: "一緒に籠城する",
      })}
      <p class="t-council"></p>`);
    const close = mount(root, ov, done);
    const council = ov.querySelector(".t-council");
    const started = Date.now();
    const tick = () => {
      const sec = (Date.now() - started) / 1000;
      if (sec >= ANNOYING_TRAP_RESCUE_SEC) {
        council.textContent = "開城しました。どうぞお通りください。";
        setTimeout(() => ov.classList.add("open"), 1200);
        setTimeout(close, 2000);
        return;
      }
      const day = Math.floor((sec / ANNOYING_TRAP_RESCUE_SEC) * 100) + 1;
      council.textContent = `閉じるボタンを付けるかどうか、評定中です（${day}日目）`;
      setTimeout(tick, 200);
    };
    tick();
  }

  // ───────── 連鎖：毛利元就。3枚重ねの広告と、偽のアプリストア ─────────
  function chain(root, done) {
    const arrow = `<svg viewBox="0 0 200 24" aria-hidden="true"><path d="M14 12h166"/><path class="tip" d="M200 12l-24-8 6 8-6 8z"/><path class="fletch" d="M4 3h26l8 9-8 9H4l8-9z"/></svg>`;
    const layers = [
      { name: "一の矢　毛利隆元", title: "一枚の広告は、<br>すぐに閉じられる。", body: "どうぞ、お閉じください。" },
      { name: "二の矢　吉川元春", title: "二枚でも、<br>まだ閉じられる。", body: "もう一枚くらい、どうということはありません。" },
      { name: "三の矢　小早川隆景", title: "三枚重ねれば、<br>心が折れる。", body: "矢は折れません。" },
    ];
    const ov = make("div", "t-dim");
    const close = mount(root, ov, done);

    const store = () => {
      const s = make("div", "t-panel t-store", `<span class="label">広告</span>
        <div class="t-store-bar">合戦ストア</div>
        <div class="t-app"><div class="t-icon">${arrow.repeat(3)}</div>
          <div><strong>三本の矢 ― 折れないパズル</strong><small>毛利元就・カテゴリ：教訓</small><small>★★★★★ 3件（隆元・元春・隆景）</small></div>
          <button class="t-cta" type="button">入手</button></div>
        <div class="t-shots"><span>矢を<br>1本持つ</span><span>矢を<br>3本束ねる</span><span>折れない</span></div>
        <p>これは偽のストア画面です。ボタンを押しても、どこにも移動しません。</p>
        <button class="t-later" type="button">今はインストールしない</button>`);
      s.querySelector(".t-later").addEventListener("click", close);
      ov.appendChild(s);
    };

    layers
      .map((l, i) => {
        const card = make("div", `t-panel t-mouri m${i + 1}`, `<span class="label">広告</span>
          <div class="t-arrows">${arrow.repeat(i + 1)}</div>
          ${copy({ sponsor: `毛利元就（${l.name}）`, title: l.title, body: l.body, cta: "三子教訓状を読む" })}`);
        const x = make("button", "t-x", "×");
        x.setAttribute("aria-label", "閉じる");
        x.addEventListener("click", () => {
          card.remove();
          if (i === layers.length - 1) store();
        });
        card.appendChild(x);
        return card;
      })
      .reverse() // 一の矢がいちばん手前に来るよう、奥から順に重ねる
      .forEach((card) => ov.appendChild(card));
  }

  // ───────── 背景に溶け込む×：上杉謙信。白い塩の上の、白い × ─────────
  function camo(root, done) {
    const ov = make("div", "t-full t-kenshin", `<span class="label">広告</span>
      <svg class="t-salt" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path class="far" d="M0 420V330Q260 300 470 210q90-40 150 0 190 130 420 150 320 20 560-60v120z"/>
        <path class="near" d="M240 420Q560 340 730 150q70-76 140 0 170 190 490 270z"/>
        <path class="shade" d="M800 116q36 2 70 34 170 190 490 270H980Q900 250 800 116z"/></svg>
      <div class="t-kenshin-copy">${copy({
        sponsor: "上杉謙信",
        title: "敵にも送れる、塩。",
        body: "混じりけのない白さです。海のない国にお住まいの、宿敵への贈り物に。",
        cta: "宿敵に送る",
      })}</div>
      <button class="t-white" type="button" aria-label="閉じる">×</button>`);
    const close = mount(root, ov, done);
    const btn = ov.querySelector(".t-white");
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
function annoyingRunTraps(root, cfg, firstDelay) {
  const queue = ANNOYING_TRAP_OPTIONS.map((o) => o.key).filter((key) => cfg[key]);
  if (!queue.length) return;
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  const style = document.createElement("style");
  style.textContent = ANNOYING_TRAP_STYLE;
  root.appendChild(style);
  const next = (delay) => {
    const key = queue.shift();
    if (key) setTimeout(() => ANNOYING_TRAPS[key](root, () => next(12000)), delay);
  };
  next(firstDelay);
}

const ANNOYING_TRAP_STYLE = `
  .trap, .trap * { font-family: "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif; }
  .trap button { font: inherit; cursor: pointer; }
  .trap .label { font-family: sans-serif; }
  .t-dim, .t-full { position: fixed; inset: 0; z-index: 2147483647; }
  .t-dim { display: grid; place-items: center; background: rgba(12,12,14,.78); }
  .t-panel { position: relative; grid-area: 1 / 1; display: flex; flex-direction: column; overflow: hidden;
    width: min(620px, 92vw); height: min(460px, 86vh); }
  .t-sponsor { font-size: 13px; }
  .t-title { font-size: clamp(28px, 6vw, 50px); font-weight: 800; line-height: 1.2; letter-spacing: .02em; }
  .t-body { font-size: 15px; line-height: 1.7; }
  .trap .t-cta { padding: 10px 24px; border: 0; font-size: 15px; font-weight: 700; }
  .trap .t-found { outline: 3px solid #e11d48 !important; outline-offset: 3px; background: #fff !important;
    color: #e11d48 !important; opacity: 1 !important; }

  /* 丹羽長秀 */
  .t-niwa { background: #1f4d3a; }
  .t-crests { position: absolute; inset: 0; display: grid; grid-template: repeat(6, 1fr) / repeat(9, 1fr); }
  .trap .t-crest { display: grid; place-items: center; padding: 0; border: 0; background: none; }
  .t-crest svg { width: min(44px, 80%); stroke: #e9dfc4; stroke-width: 6.5; fill: none; transition: transform .4s; }
  .t-crest.real svg { stroke-width: 5; stroke-linecap: round; }
  .t-crest.t-wrong svg { transform: rotate(45deg); opacity: .35; }
  .t-crest.t-found svg { stroke: #e11d48; }
  .trap .t-crest.t-found { outline-offset: -3px; }
  .t-niwa-copy { position: absolute; inset: 17% 11.5%; padding: 16px; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 10px; text-align: center; background: #f3ecd8; color: #1c2b23; }
  .t-niwa .t-cta { background: #1f4d3a; color: #f3ecd8; }

  /* 服部半蔵 */
  .t-hanzo { overflow: hidden; color: #dfe5ee; background-color: #0d1626;
    background-image: radial-gradient(circle, #cfd8e6 1px, transparent 1.6px), radial-gradient(circle, #8795ab 1px, transparent 1.5px),
      radial-gradient(circle, #aab6c9 .8px, transparent 1.3px);
    background-size: 173px 149px, 97px 113px, 241px 211px; background-position: 20px 30px, 60px 80px, 130px 10px; }
  .t-moon { position: absolute; top: 9vh; right: 11vw; width: 44vmin; height: 44vmin; border-radius: 50%; background: #e6dfc6; }
  .t-moon i, .trap .t-crater { position: absolute; width: var(--s); height: var(--s); border-radius: 50%; background: #d6ceb2; }
  .t-moon i:nth-child(1) { --s: 24%; left: 17%; top: 20%; }
  .t-moon i:nth-child(2) { --s: 13%; left: 52%; top: 12%; }
  .t-moon i:nth-child(3) { --s: 17%; left: 66%; top: 38%; }
  .t-moon i:nth-child(4) { --s: 9%; left: 14%; top: 56%; }
  .t-moon i:nth-child(5) { --s: 20%; left: 54%; top: 68%; }
  .t-moon i:nth-child(6) { --s: 8%; left: 43%; top: 41%; }
  .trap .t-crater { --s: 26px; left: 32%; top: 70%; padding: 0; border: 0; color: #bdb497; font: 7px/26px sans-serif; }
  .t-roofs { position: absolute; left: 0; bottom: 0; width: 100%; height: 30vh; fill: #05090f; }
  .t-roofs .eyes { fill: #dfe5ee; }
  .t-hanzo-copy { position: absolute; left: 8vw; bottom: 32vh; display: flex; flex-direction: column; align-items: flex-start; gap: 12px;
    text-shadow: 0 0 12px #0d1626; }
  .t-hanzo .t-cta { background: #dfe5ee; color: #0d1626; }

  /* 羽柴秀吉 */
  .t-hideyoshi { align-items: center; justify-content: center; gap: 10px; padding: 24px; text-align: center; color: #5c0f12;
    background: repeating-conic-gradient(from 0deg at 50% 42%, #f2c230 0 10deg, #f7d565 10deg 20deg); }
  .t-hideyoshi .t-title { color: #b3151b; }
  .t-hideyoshi .t-cta { background: #b3151b; color: #fff; }
  .t-hideyoshi .label { background: #5c0f12; color: #fff; }
  .t-route { width: 100%; margin-top: 8px; font-size: 12px; }
  .t-route ol { display: flex; margin: 0; padding: 0; list-style: none; }
  .t-route li { position: relative; flex: 1; padding-top: 16px; }
  .t-route li::before { content: ""; position: absolute; z-index: 1; top: 0; left: calc(50% - 6px); width: 12px; height: 12px;
    border: 2px solid #5c0f12; border-radius: 50%; background: #f7d565; }
  .t-route li + li::after { content: ""; position: absolute; top: 5px; right: 50%; width: 100%; height: 2px; background: #5c0f12; }
  .t-route li.on::before { background: #b3151b; }
  .t-route p { margin: 8px 0 0; }
  .trap .t-runaway { position: absolute; left: 0; top: 24px; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%;
    background: #fff; color: #111; font: 28px/44px sans-serif; transform: translateX(-39px); transition: transform 1s ease-out; }
  .trap .t-runaway.arrived { transform: translateX(24px); }

  /* 武田信玄 */
  .t-shingen { align-items: center; justify-content: center; gap: 12px; padding: 24px; text-align: center; background: #a51c1c; color: #fff; }
  .t-row { display: flex; justify-content: center; gap: 18px; max-width: 100%; }
  .t-row svg { flex: 0 1 auto; min-width: 0; width: 110px; max-width: 28%; height: min(120px, 18vh); }
  .t-row .mane { fill: #f4efe4; } .t-row .face { fill: #3a1010; } .t-row .bowl { fill: #1d1414; }
  .t-row .horn { fill: #e2b33c; } .t-row .eye { stroke: #f4efe4; stroke-width: 3; fill: none; }
  .t-shingen .t-cta { background: #1d1414; color: #fff; }
  .trap .t-decoy { position: absolute; border: 0; background: #fff; color: #222; font: 14px/1 sans-serif; padding: 9px 14px; }
  .trap .t-decoy.d1 { top: 12px; right: 12px; min-width: 34px; height: 34px; padding: 0 8px; border-radius: 17px; font-size: 22px; }
  .trap .t-decoy.d2 { top: 12px; left: 12px; border-radius: 4px; }
  .trap .t-decoy.d3 { right: 0; bottom: 34px; background: rgba(0,0,0,.72); color: #fff; }
  .trap .t-decoy.exposed { background: #4a0d0d; color: #e8b4b4; font-size: 13px; }
  .trap .t-label { position: absolute; left: 0; bottom: 0; padding: 4px 8px; border: 0; background: rgba(0,0,0,.35); color: #f0c9c9;
    font: 11px/1.3 sans-serif; cursor: default; }
  .trap .t-label.t-found { left: 6px; bottom: 6px; cursor: pointer; }

  /* 北条氏政 */
  .t-odawara { position: fixed; z-index: 2147483647; inset: 7vh 6vw; display: flex; flex-direction: column; align-items: center;
    justify-content: center; gap: 12px; padding: 20px; text-align: center; color: #22303c; background: #c9d6dc;
    border-bottom: 5vh solid #6d7468; transition: transform .8s ease-in; }
  .t-odawara.open { transform: translateY(110vh); }
  .t-castle { width: min(440px, 80%); max-height: 34vh; }
  .t-castle .roof { fill: #35424c; } .t-castle .wall { fill: #f6f5ef; } .t-castle .win { fill: #35424c; } .t-castle .stone { fill: #8b9184; }
  .t-odawara .t-cta { background: #22303c; color: #fff; }
  .t-council { margin: 0; font-size: 13px; font-variant-numeric: tabular-nums; }

  /* 毛利元就 */
  .t-mouri { align-items: flex-start; justify-content: center; gap: 12px; padding: 32px 40px; color: #1d2540; background: #efe9dc;
    border: 1px solid #1d2540; }
  .t-mouri.m1 { transform: translate(-14px, -14px); }
  .t-mouri.m2 { background: #dfd5bf; }
  .t-mouri.m3 { background: #cdbf9f; transform: translate(14px, 14px); }
  .t-arrows { display: flex; flex-direction: column; gap: 8px; }
  .t-arrows svg, .t-icon svg { display: block; width: min(300px, 64vw); stroke: #1d2540; stroke-width: 3; fill: none; }
  .t-arrows .tip, .t-icon .tip { fill: #1d2540; stroke: none; }
  .t-arrows .fletch, .t-icon .fletch { fill: #b23a2e; stroke: none; }
  .t-mouri .t-cta { background: #1d2540; color: #fff; }
  .trap .t-x { position: absolute; top: 26px; right: 14px; width: 36px; height: 36px; padding: 0; border: 0; background: none;
    color: #1d2540; font: 30px/36px sans-serif; }
  .t-store { gap: 16px; padding: 0 24px 20px; background: #fff; color: #222; }
  .trap .t-store, .trap .t-store * { font-family: system-ui, "Hiragino Sans", "Noto Sans JP", sans-serif; }
  .t-store-bar { margin: 0 -24px; padding: 12px 24px; font-size: 14px; font-weight: 700; border-bottom: 1px solid #ddd; }
  .t-app { display: flex; align-items: center; gap: 14px; }
  .t-app > div:nth-child(2) { flex: 1; }
  .t-app strong { display: block; font-size: 17px; }
  .t-app small { display: block; margin-top: 3px; font-size: 12px; color: #666; }
  .t-icon { display: grid; align-content: center; gap: 7px; flex: none; width: 76px; height: 76px; padding: 0 8px; border-radius: 16px; background: #efe9dc; }
  .t-icon svg { width: 100%; stroke-width: 6; }
  .t-store .t-cta { padding: 8px 20px; border-radius: 6px; background: #1d2540; color: #fff; }
  .t-shots { flex: 1; min-height: 0; display: flex; gap: 10px; }
  .t-shots span { flex: 1; display: grid; place-items: center; text-align: center; font-size: 17px; font-weight: 700; color: #fff; background: #1d2540; }
  .t-shots span:nth-child(2) { background: #b23a2e; } .t-shots span:nth-child(3) { background: #8a7440; }
  .t-store p { margin: 0; font-size: 12px; color: #666; }
  .trap .t-later { align-self: center; border: 0; background: none; color: #666; font-size: 12px; text-decoration: underline; }

  /* 上杉謙信 */
  .t-kenshin { overflow: hidden; background: #fcfcfa; color: #27324a; }
  .t-salt { position: absolute; left: 0; bottom: 0; width: 100%; height: 46vh; }
  .t-salt .far { fill: #f4f5f5; } .t-salt .near { fill: #fff; stroke: #e6e9ec; stroke-width: 2; } .t-salt .shade { fill: #eceff1; }
  .t-kenshin-copy { position: absolute; left: 0; right: 0; top: 15vh; padding: 0 20px; display: flex; flex-direction: column;
    align-items: center; gap: 14px; text-align: center; }
  .t-kenshin .t-cta { background: #27324a; color: #fff; }
  .trap .t-white { position: absolute; top: 34px; right: 28px; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%;
    background: #fcfcfa; color: #f4f4f1; font: 34px/40px sans-serif; }

  @media (prefers-reduced-motion: reduce) { .trap, .trap * { transition: none !important; } }
`;

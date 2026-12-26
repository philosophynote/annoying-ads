/* global ANNOYING_ADS_SENGOKU, ANNOYING_DARK_PATTERNS_SENGOKU, chrome */
// 広告セット「サンプル」（既定）と、広告の保存・読み込み。
// ダミー広告のクリエイティブ集。すべて架空の商品・サービス。
// 実在の広告ネットワーク・画像・計測タグは一切使わない。
// eslint-disable-next-line no-unused-vars
const ANNOYING_ADS = [
  {
    sponsor: "株式会社ずっと定期便",
    title: "解約できない定期便、はじめました",
    body: "解約窓口は年に1日、午前3時から5分間だけ開いています。",
    cta: "今すぐ申し込む",
    color: "#b91c1c",
  },
  {
    sponsor: "あとで読む出版",
    title: "読まない本が届くサブスク",
    body: "積読が毎月10冊ずつ増えていきます。罪悪感は無料でお付けします。",
    cta: "積み上げる",
    color: "#4338ca",
  },
  {
    sponsor: "ふくらむ家電",
    title: "全自動 洗濯物たたまない機",
    body: "洗って乾かして、そのまま山にしておきます。",
    cta: "山を作る",
    color: "#ca8a04",
  },
  {
    sponsor: "のんびり米穀店",
    title: "安定のお米 5kg",
    body: "毎日の主食を、いつもと同じ味で。驚きは一切ありません。",
    cta: "堅実に買う",
    color: "#15803d",
  },
  {
    sponsor: "どこでも旅行社",
    title: "行き先を選べないツアー",
    body: "行き先は当日、駅で発表します。キャンセル料は100%です。",
    cta: "運を試す",
    color: "#be185d",
  },
  {
    sponsor: "はやすぎ通信",
    title: "月額 0 円（初月のみ）の光回線",
    body: "2か月目からの料金は、契約書の裏の裏に書いてあります。",
    cta: "よく読まずに契約",
    color: "#0e7490",
  },
  {
    sponsor: "がまん登山ガイド",
    title: "真冬の山越え 弾丸ツアー",
    body: "防寒具は各自で。妥協なき高負荷プランです。",
    cta: "極限に挑む",
    color: "#1e3a8a",
  },
  {
    sponsor: "気くばり代行サービス",
    title: "お茶くみ・お取り次ぎ代行",
    body: "細かいところまで気を配り、言われる前に動きます。",
    cta: "お申し付けを",
    color: "#7c3aed",
  },
  {
    sponsor: "ドッカン雑貨",
    title: "爆発する茶釜（観賞用）",
    body: "※返品は受け付けません。※火気厳禁。",
    cta: "衝動買いする",
    color: "#3f3f46",
  },
  {
    sponsor: "ひとり籠城不動産",
    title: "駅から徒歩 3 時間の一軒家",
    body: "誰にも会わずに暮らせます。郵便も届きません。",
    cta: "内見を予約",
    color: "#78350f",
  },
  {
    sponsor: "二代目研究所",
    title: "二代目のための事業承継セミナー",
    body: "偉大すぎる先代を持つあなたへ。継いでからが本番です。",
    cta: "受講する",
    color: "#9f1239",
  },
  {
    sponsor: "うっかり保険",
    title: "独断専行リカバリー保険",
    body: "勝手に決めて叱られたときも安心の補償。",
    cta: "独断で加入",
    color: "#c2410c",
  },
  {
    sponsor: "ぐるぐる語学スクール",
    title: "3日で忘れる英会話教室",
    body: "習ったそばから忘れるので、何度でも新鮮に学べます。",
    cta: "体験入学する",
    color: "#0f766e",
  },
  {
    sponsor: "一斉送信ドットコム",
    title: "メール一斉送信サービス",
    body: "返信不要のお知らせを、全員に何度でもお届けします。",
    cta: "全員に送る",
    color: "#6d28d9",
  },
  {
    sponsor: "ゆけむり温泉郷",
    title: "動かない長湯プラン",
    body: "チェックアウトの時刻は設けていません。のぼせにご注意ください。",
    cta: "ゆっくり浸かる",
    color: "#991b1b",
  },
  {
    sponsor: "しおからフーズ",
    title: "しょっぱすぎる塩 定期便",
    body: "ご近所にも配れる、送料無料の塩です。",
    cta: "塩を配る",
    color: "#1d4ed8",
  },
  {
    sponsor: "まったり証券（架空）",
    title: "満期 260 年の超長期積立",
    body: "受け取れるのは、たぶん子孫です。",
    cta: "気長に待つ",
    color: "#166534",
  },
  {
    sponsor: "備えあれば出版",
    title: "突然の左遷 対応マニュアル 全19か条",
    body: "勤続30年でも安心できない時代に。",
    cta: "備えておく",
    color: "#57534e",
  },
  {
    sponsor: "みやび通信講座",
    title: "和歌の通信講座",
    body: "いざという時、一首詠めれば場がなごみます。",
    cta: "受講する",
    color: "#4d7c0f",
  },
  {
    sponsor: "しりぬぐい商会",
    title: "上司の無茶ぶり 調整代行",
    body: "派手な思いつきの後始末、すべて引き受けます。",
    cta: "内々に相談",
    color: "#a16207",
  },
  {
    sponsor: "みずびたしコンサルティング",
    title: "水まわり何でもコンサルティング",
    body: "堤防の設計から蛇口の交換まで。※見積もりは有料です。",
    cta: "相談する",
    color: "#1f2937",
  },
  {
    sponsor: "少数精鋭アカデミー",
    title: "16人で始める 起業入門",
    body: "少人数・短期間で会社を作ります。たたむのも早いです。",
    cta: "知恵を借りる",
    color: "#0369a1",
  },
  {
    sponsor: "おもてなし研修所",
    title: "三杯目は熱いお茶 接客研修",
    body: "一杯目はぬるめに、三杯目は熱く。温度管理を極めます。",
    cta: "研修を申し込む",
    color: "#b45309",
  },
];

// 消費者庁のダークパターン調査で取り上げられる手口を、あえて全部盛りにする。
// eslint-disable-next-line no-unused-vars
const ANNOYING_DARK_PATTERNS = {
  // 偽の希少性
  scarcity: ["残りわずか 1 点！", "あと 3 名様で締切", "在庫僅少（いつも）"],
  // 偽の社会的証明
  socialProof: ["いま 1,582 人が閲覧中", "直近 1 時間で 99 件が購入"],
  // コンファームシェイミング（断ると恥をかかせる文言）
  confirmShame: [
    "いいえ、損をしても構いません",
    "結構です、私は流行に興味がありません",
    "いえ、定価で買うのが好きです",
  ],
  // 戻る先がわかりにくい閉じる文言（JIAA が「すべきでない」と挙げるもの）
  vagueClose: ["コンテンツを見る", "続ける", "OK"],
};

// ───────── 広告の保存と読み込み（設定画面と content script で共用） ─────────
// 広告セット。先頭が既定。どれを使うかは chrome.storage.local の adSet に入る。
// 利用者が設定画面で編集した広告と煽り文句は、セットごとに adsKey / copyKey に入る。
// 未設定（null）か空なら、そのセットの元の内容を使う。
// eslint-disable-next-line no-unused-vars
const ANNOYING_SETS = [
  {
    key: "sample",
    label: "サンプル",
    ads: ANNOYING_ADS,
    copy: ANNOYING_DARK_PATTERNS,
    adsKey: "customAds",
    copyKey: "customCopy",
  },
  {
    key: "sengoku",
    label: "戦国武将",
    ads: ANNOYING_ADS_SENGOKU,
    copy: ANNOYING_DARK_PATTERNS_SENGOKU,
    adsKey: "customAdsSengoku",
    copyKey: "customCopySengoku",
  },
];

// eslint-disable-next-line no-unused-vars
const ANNOYING_SET_KEY = "adSet";

// 選ばれている広告セットを返す。未設定や不明な値なら既定。
// eslint-disable-next-line no-unused-vars
function annoyingLoadSet(callback) {
  try {
    chrome.storage.local.get({ [ANNOYING_SET_KEY]: null }, (got) =>
      callback(ANNOYING_SETS.find((s) => s.key === got[ANNOYING_SET_KEY]) || ANNOYING_SETS[0])
    );
  } catch {
    callback(ANNOYING_SETS[0]);
  }
}

// eslint-disable-next-line no-unused-vars
const ANNOYING_AD_LIMITS = { sponsor: 30, title: 60, body: 120, cta: 20 };

// 入力値を整える。title が空の広告は捨てる。色は #rgb / #rrggbb のみ受け付ける。
// eslint-disable-next-line no-unused-vars
function annoyingNormalizeAd(ad) {
  if (!ad || typeof ad !== "object") return null;
  const out = {};
  for (const [k, max] of Object.entries(ANNOYING_AD_LIMITS)) {
    out[k] = String(ad[k] ?? "").trim().slice(0, max);
  }
  if (!out.title) return null;
  if (!out.sponsor) out.sponsor = "名無しの広告主";
  if (!out.cta) out.cta = "詳しくはこちら";
  out.color = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(ad.color ?? "")) ? ad.color : "#b91c1c";
  return out;
}

// セットの保存済みの広告を読み、無ければ元の広告を返す。
// eslint-disable-next-line no-unused-vars
function annoyingLoadAds(set, callback) {
  const fallback = () => callback(set.ads, false);
  try {
    chrome.storage.local.get({ [set.adsKey]: null }, (got) => {
      const list = Array.isArray(got[set.adsKey])
        ? got[set.adsKey].map(annoyingNormalizeAd).filter(Boolean)
        : [];
      if (list.length) callback(list, true);
      else fallback();
    });
  } catch {
    fallback();
  }
}

// ───────── 煽り文句（ダークパターン）の保存と読み込み ─────────
// 設定画面で編集した文言は、セットの copyKey に、種類ごとの配列で入る。
// 種類ごとに、未設定か空ならそのセットの元の文言を使う。
// eslint-disable-next-line no-unused-vars
const ANNOYING_COPY_FIELDS = [
  { key: "scarcity", label: "偽の希少性", note: "広告の中に出る「残りわずか」の類" },
  { key: "socialProof", label: "偽の社会的証明", note: "「いま◯人が閲覧中」の類" },
  { key: "confirmShame", label: "断ると恥をかかせる文言", note: "全画面広告の、断るためのリンク" },
  { key: "vagueClose", label: "わかりにくい閉じる文言", note: "全画面広告の閉じるボタン。押すともう1回広告が出る" },
];

// 1行1件の配列に整える（空行を除き、1件60字・最大30件まで）
// eslint-disable-next-line no-unused-vars
function annoyingNormalizeLines(lines) {
  if (!Array.isArray(lines)) return [];
  return lines
    .map((s) => String(s ?? "").trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 30);
}

// 保存済みの煽り文句を読み、種類ごとに既定で補って返す。2つ目の引数は、既定と違う種類の一覧。
// eslint-disable-next-line no-unused-vars
function annoyingLoadCopy(set, callback) {
  const merge = (saved) => {
    const out = {};
    const custom = [];
    for (const { key } of ANNOYING_COPY_FIELDS) {
      const lines = annoyingNormalizeLines(saved && saved[key]);
      out[key] = lines.length ? lines : set.copy[key];
      if (lines.length) custom.push(key);
    }
    callback(out, custom);
  };
  try {
    chrome.storage.local.get({ [set.copyKey]: null }, (got) => merge(got[set.copyKey]));
  } catch {
    merge(null);
  }
}

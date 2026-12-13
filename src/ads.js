// ダミー広告のクリエイティブ集。すべて架空の商品・サービス。
// 実在の広告ネットワーク・画像・計測タグは一切使わない。
// eslint-disable-next-line no-unused-vars
const ANNOYING_ADS = [
  {
    sponsor: "柴田勝家",
    title: "瓶割り式・背水の陣セミナー",
    body: "水瓶を割れば、もう退路はない。結論を急ぐあなたへ。",
    cta: "今すぐ突撃",
    color: "#b91c1c",
  },
  {
    sponsor: "明智光秀",
    title: "長期視点で考える「敵は本能寺にあり」講座",
    body: "論理的に、静かに、本質を突く。※受講後の行動は自己責任です。",
    cta: "資料を請求",
    color: "#4338ca",
  },
  {
    sponsor: "羽柴秀吉",
    title: "懐で温めた草履、定期便はじめました",
    body: "上司の心を掴む温度、36.5℃。初回は一夜城並みの早さでお届け！",
    cta: "人心を掌握する",
    color: "#ca8a04",
  },
  {
    sponsor: "丹羽長秀",
    title: "米五郎左の安定米 5kg",
    body: "なくてはならぬ、毎日の主食。過度な冒険は致しません。",
    cta: "堅実に買う",
    color: "#15803d",
  },
  {
    sponsor: "前田利家",
    title: "加賀百万石 ふるさと納税",
    body: "仲間を想う心を、返礼品に。槍の又左が全力でおもてなし。",
    cta: "義理を果たす",
    color: "#be185d",
  },
  {
    sponsor: "滝川一益",
    title: "種子島 三段撃ちサブスク",
    body: "最新鋭の鉄砲が月額制に。情報は早い者勝ち。",
    cta: "即応する",
    color: "#0e7490",
  },
  {
    sponsor: "佐々成政",
    title: "厳冬期さらさら越えツアー",
    body: "真冬の北アルプスを越えて、浜松へ直談判。妥協なき高負荷プラン。",
    cta: "極限に挑む",
    color: "#1e3a8a",
  },
  {
    sponsor: "森蘭丸",
    title: "お茶くみ・お取次ぎ代行",
    body: "細部まで気配り。ご主君の意図を先回りしてお仕えします。",
    cta: "お申し付けを",
    color: "#7c3aed",
  },
  {
    sponsor: "松永久秀",
    title: "名物 平蜘蛛茶釜（爆発注意）",
    body: "権威？ 信用？ そんなものより今日の勝利を。※返品は受け付けません。",
    cta: "混乱に乗じる",
    color: "#3f3f46",
  },
  {
    sponsor: "荒木村重",
    title: "有岡城 単身籠城プラン",
    body: "組織に縛られない生き方を。不利と見れば、いつでも撤退可能。",
    cta: "独立する",
    color: "#78350f",
  },
  {
    sponsor: "織田信忠",
    title: "二代目のための事業承継セミナー",
    body: "偉大すぎる父を持つあなたへ。家督は、譲られてからが本番。",
    cta: "家督を継ぐ",
    color: "#9f1239",
  },
  {
    sponsor: "織田信雄",
    title: "独断専行リカバリー保険",
    body: "勝手に伊賀を攻めて叱られた方へ。三介殿のなさることにも安心の補償。",
    cta: "独断で加入",
    color: "#c2410c",
  },
  {
    sponsor: "高山右近",
    title: "高槻セミナリヨ 南蛮語教室",
    body: "領地は捨てても、信仰は捨てぬ。初回の体験入学は無料。",
    cta: "体験入学する",
    color: "#0f766e",
  },
  {
    sponsor: "足利義昭",
    title: "御内書 一斉送信サービス",
    body: "全国の大名へ「打倒信長」を一括配信。包囲網づくりを強力サポート。",
    cta: "包囲網を張る",
    color: "#6d28d9",
  },
  {
    sponsor: "武田信玄",
    title: "甲斐の隠し湯 風林火山プラン",
    body: "疾きこと風の如く予約、動かざること山の如く長湯。",
    cta: "山の如く浸かる",
    color: "#991b1b",
  },
  {
    sponsor: "上杉謙信",
    title: "義の塩 定期便",
    body: "敵にも送れる。送料は義によって無料。",
    cta: "敵に塩を送る",
    color: "#1d4ed8",
  },
  {
    sponsor: "徳川家康",
    title: "鳴くまで待つ 超長期積立",
    body: "人の一生は重荷を負うて遠き道を行くが如し。満期は約260年後。",
    cta: "気長に待つ",
    color: "#166534",
  },
  {
    sponsor: "佐久間信盛",
    title: "折檻状 対応マニュアル 全19ヶ条",
    body: "勤続30年でも安心できない時代に。突然の追放に備える。",
    cta: "退き口を確保",
    color: "#57534e",
  },
  {
    sponsor: "細川藤孝",
    title: "古今伝授 通信講座",
    body: "文武両道。いざという時、歌が命を救う。剃髪オプションあり。",
    cta: "伝授を受ける",
    color: "#4d7c0f",
  },
  {
    sponsor: "羽柴秀長",
    title: "兄の無茶ぶり 調整代行",
    body: "派手な兄の後始末、すべて引き受けます。内々の儀は私に。",
    cta: "内々に相談",
    color: "#a16207",
  },
  {
    sponsor: "黒田官兵衛",
    title: "水攻めコンサルティング",
    body: "堤防の設計から大返しの段取りまで。※有岡城への出張は承っておりません。",
    cta: "策を授かる",
    color: "#1f2937",
  },
  {
    sponsor: "竹中半兵衛",
    title: "16人で始める 城乗っ取り入門",
    body: "少人数・短期間で稲葉山城を。乗っ取った後の返却も可。",
    cta: "知略で奪う",
    color: "#0369a1",
  },
  {
    sponsor: "石田三成",
    title: "三献茶メソッド 接客研修",
    body: "一杯目はぬるめに、三杯目は熱く。喉の渇きに合わせた温度管理。",
    cta: "三杯目を頼む",
    color: "#b45309",
  },
];

// 消費者庁のダークパターン調査で取り上げられる手口を、あえて全部盛りにする。
// eslint-disable-next-line no-unused-vars
const ANNOYING_DARK_PATTERNS = {
  // 偽の希少性
  scarcity: ["残りわずか 1 点！", "あと 3 名様で締切", "在庫僅少（いつも）"],
  // 偽の社会的証明
  socialProof: ["いま 1,582 人の大名が閲覧中", "直近 1 時間で 99 城が購入"],
  // コンファームシェイミング（断ると恥をかかせる文言）
  confirmShame: [
    "いいえ、天下統一には興味がありません",
    "結構です、私は桶狭間で負ける側です",
    "いえ、楽市楽座より座の方が好きです",
  ],
  // 戻る先がわかりにくい閉じる文言（JIAA が「すべきでない」と挙げるもの）
  vagueClose: ["コンテンツを見る", "続ける", "OK"],
};

// ───────── 広告の保存と読み込み（設定画面と content script で共用） ─────────
// 利用者が設定画面で編集した広告は chrome.storage.local の customAds に入る。
// 未設定（null）か空なら、上の家臣たちの広告を既定として使う。
// eslint-disable-next-line no-unused-vars
const ANNOYING_ADS_KEY = "customAds";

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

// 保存済みの広告を読み、無ければ既定を返す。
// eslint-disable-next-line no-unused-vars
function annoyingLoadAds(callback) {
  const fallback = () => callback(ANNOYING_ADS, false);
  try {
    chrome.storage.local.get({ [ANNOYING_ADS_KEY]: null }, (got) => {
      const list = Array.isArray(got[ANNOYING_ADS_KEY])
        ? got[ANNOYING_ADS_KEY].map(annoyingNormalizeAd).filter(Boolean)
        : [];
      if (list.length) callback(list, true);
      else fallback();
    });
  } catch {
    fallback();
  }
}

// ───────── 煽り文句（ダークパターン）の保存と読み込み ─────────
// 設定画面で編集した文言は chrome.storage.local の customCopy に、種類ごとの配列で入る。
// 種類ごとに、未設定か空なら上の ANNOYING_DARK_PATTERNS を既定として使う。
// eslint-disable-next-line no-unused-vars
const ANNOYING_COPY_KEY = "customCopy";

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
function annoyingLoadCopy(callback) {
  const merge = (saved) => {
    const out = {};
    const custom = [];
    for (const { key } of ANNOYING_COPY_FIELDS) {
      const lines = annoyingNormalizeLines(saved && saved[key]);
      out[key] = lines.length ? lines : ANNOYING_DARK_PATTERNS[key];
      if (lines.length) custom.push(key);
    }
    callback(out, custom);
  };
  try {
    chrome.storage.local.get({ [ANNOYING_COPY_KEY]: null }, (got) => merge(got[ANNOYING_COPY_KEY]));
  } catch {
    merge(null);
  }
}

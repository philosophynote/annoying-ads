// 設定の既定値と、ポップアップに並べる項目。content script と popup の両方から読み込む。
// eslint-disable-next-line no-unused-vars
const ANNOYING_DEFAULTS = {
  enabled: true,
  interstitial: true,
  scrollOverlay: true,
  sticky: true,
  inline: true,
  density: true,
  scrollover: true,
  video: true,
  sound: true,
  postitial: true,
  player: true,
  trapCrosses: true,
  trapHide: true,
  trapBug: true,
  trapMimic: true,
  trapBlock: true,
  trapChain: true,
  trapCamo: true,
  disabledHosts: [],
};

// eslint-disable-next-line no-unused-vars
const ANNOYING_OPTIONS = [
  { key: "interstitial", label: "全画面広告", note: "5秒間×が出ない。出ても逃げる" },
  { key: "scrollOverlay", label: "ポップアップ", note: "スクロール中、読んでいる最中に突然" },
  { key: "sticky", label: "巨大スティッキー", note: "画面の4割。閉じる判定は6px" },
  { key: "inline", label: "段落間バナー", note: "300×250 / 728×90" },
  { key: "density", label: "広告密度50%超", note: "本文より広告の方が長くなるまで差し込む" },
  { key: "scrollover", label: "全画面スクロールオーバー", note: "スクロールで通り抜けるしかない" },
  { key: "video", label: "自動再生の動画広告", note: "画面外に出ると隅に飛び出して付いてくる" },
  { key: "sound", label: "動画広告の音", note: "合成したホーンの音。最初のクリック以降に鳴る" },
  { key: "postitial", label: "離脱時のカウントダウン", note: "リンクを押すと5秒待たされる" },
  { key: "player", label: "動画プレーヤーへの割り込み", note: "32秒の飛ばせないプレロール、ミッドロール、被さる広告" },
];

// 消せない広告（src/traps.js）。1ページにつき1回ずつ、無作為な順に出る。
// eslint-disable-next-line no-unused-vars
const ANNOYING_TRAP_OPTIONS = [
  { key: "trapCrosses", label: "×だらけ", note: "×模様に、本物の×が1つだけ混ざる" },
  { key: "trapHide", label: "かくれんぼ", note: "水玉模様に小さな「close」が隠れている" },
  { key: "trapBug", label: "バグかも", note: "閉じるボタンが画面の外にある" },
  { key: "trapMimic", label: "擬態", note: "閉じるボタンに見えるものは全部偽物" },
  { key: "trapBlock", label: "とおせんぼ", note: "閉じるボタンがなく、付いてくる" },
  { key: "trapChain", label: "連鎖", note: "閉じても次の広告。最後は偽のストア" },
  { key: "trapCamo", label: "背景に溶け込む×", note: "地の色とほぼ同じ色の×" },
];

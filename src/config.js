// 設定の既定値と、ポップアップに並べる項目。content script と popup の両方から読み込む。
// eslint-disable-next-line no-unused-vars
const ANNOYING_DEFAULTS = {
  enabled: true,
  interstitial: true,
  scrollOverlay: true,
  sticky: true,
  inline: true,
  density: true,
  flashing: true,
  scrollover: true,
  video: true,
  sound: true,
  postitial: true,
  player: true,
  disabledHosts: [],
};

// eslint-disable-next-line no-unused-vars
const ANNOYING_OPTIONS = [
  { key: "interstitial", label: "全画面広告", note: "5秒間×が出ない。出ても逃げる" },
  { key: "scrollOverlay", label: "ポップアップ", note: "スクロール中、読んでいる最中に突然" },
  { key: "sticky", label: "巨大スティッキー", note: "画面の4割。閉じる判定は6px" },
  { key: "inline", label: "段落間バナー", note: "300×250 / 728×90" },
  { key: "density", label: "広告密度50%超", note: "本文より広告の方が長くなるまで差し込む" },
  { key: "flashing", label: "明滅する広告", note: "背景と文字色が切り替わる（毎秒2回まで）" },
  { key: "scrollover", label: "全画面スクロールオーバー", note: "スクロールで通り抜けるしかない" },
  { key: "video", label: "自動再生の動画広告", note: "画面外に出ると隅に飛び出して付いてくる" },
  { key: "sound", label: "動画広告の音", note: "合成した法螺貝。最初のクリック以降に鳴る" },
  { key: "postitial", label: "離脱時のカウントダウン", note: "リンクを押すと5秒待たされる" },
  { key: "player", label: "動画プレーヤーへの割り込み", note: "32秒の飛ばせないプレロール、ミッドロール、被さる広告" },
];

// 动态标题：切走/切回页面时只切换那两句文案
(function () {
  if (typeof document === "undefined" || typeof document.hidden === "undefined") {
    return;
  }

  var leaveTitle = "快回来呀~";
  var backTitle = "捕捉到一只小可爱！";
  var emojiPool = [
    "🦊", "🐱", "🐶", "🐼", "🐵", "🐸", "🐰", "🦁", "🐯", "🦄",
    "🐙", "🦋", "🦖", "🐝", "🐞", "🦉", "🦜", "🐧", "🐷", "🐣",
    "🐤", "🦩", "🦚", "🐬", "🐳", "🦕", "🧸", "🧠",
    "✨", "🎈", "🌙", "⭐", "🌟", "⚡", "🔥", "❄️", "🌼", "🍀",
    "🎀", "🪄", "🧩", "🎮", "📌", "🧡", "💛", "💜", "💙", "❤️"
  ];

  function pickEmoji() {
    return emojiPool[Math.floor(Math.random() * emojiPool.length)] || "";
  }

  function syncTitle() {
    var emoji = pickEmoji();
    document.title = (emoji ? (emoji + " ") : "") + (document.hidden ? leaveTitle : backTitle);
  }

  document.addEventListener("visibilitychange", syncTitle);

  // 一些浏览器/场景下，切换焦点未必触发 visibilitychange，这里做兜底
  window.addEventListener("blur", function () {
    var emoji = pickEmoji();
    document.title = (emoji ? (emoji + " ") : "") + leaveTitle;
  });
  window.addEventListener("focus", function () {
    var emoji = pickEmoji();
    document.title = (emoji ? (emoji + " ") : "") + backTitle;
  });

  // 初始化一次：页面处于“可见”时直接显示小可爱文案
  syncTitle();
})();


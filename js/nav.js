/* =========================================================
   nav.js — 共通ナビゲーション / ヘッダー / フッター
   - メニュー項目は NAV_ITEMS 配列で管理（将来のページ追加が容易）
   - 全ページ共通の header / footer を注入
   - ルート / pages/ 配下の相対パス差を basePath で吸収
   ========================================================= */
(function () {
  "use strict";

  /* 将来ページが増えたらこの配列に1行足すだけで全ページのナビに反映される。
     href はサイトルートからの相対パス（先頭スラッシュなし）で記述する。 */
  /* 先行公開（2026.09）はアルファ紹介の1ページのみ。ナビ項目は空にしてある。
     ページを増やすときは、下の例のように項目を足す:
       { label: "ホーム", href: "index.html" },
       { label: "アルファについて", href: "pages/about.html" } */
  var NAV_ITEMS = [
    /* Phase 1.5-B 以降の例:
       { label: "お知らせ", href: "pages/news.html" },
       { label: "宇宙ニュース", href: "pages/space-news.html" } */
  ];

  /* SNS アイコン（控えめ・リンクのみ）。塗りは currentColor。 */
  var SOCIAL_ICONS = {
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.656l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"/></svg>',
    threads: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.18 2c2.86 0 5 .98 6.36 2.9 1.02 1.43 1.55 3.4 1.62 5.86v.02c-.07 2.46-.6 4.43-1.62 5.86C16.98 18.56 14.84 19.6 12 19.6h-.01c-2.6-.02-4.6-.9-5.93-2.6C4.9 15.5 4.34 13.5 4.3 11.13v-.06C4.34 8.6 4.9 6.6 6.06 5.1 7.4 3.4 9.39 2.52 11.99 2.5h.19Zm.04 1.78h-.16c-2.05.02-3.55.66-4.55 1.94-.9 1.15-1.36 2.79-1.4 4.86.04 2.06.5 3.7 1.4 4.85 1 1.28 2.5 1.92 4.55 1.94h.01c2.07 0 3.56-.66 4.56-1.94.55-.71.93-1.65 1.13-2.82-.5-.28-1.07-.49-1.69-.62-.16 1.06-.49 1.83-1 2.31-.6.57-1.4.83-2.42.78-.93-.05-1.66-.36-2.16-.92-.46-.51-.68-1.18-.64-1.93.07-1.4 1.27-2.27 3.05-2.27.6 0 1.15.04 1.66.13-.03-.74-.23-1.27-.6-1.59-.37-.32-.93-.48-1.66-.48h-.04c-.6 0-1.4.16-1.92.93l-1.43-.96c.74-1.09 1.95-1.69 3.39-1.69h.05c2.42.01 3.86 1.49 4.08 4.06.13.05.25.11.37.17.94.46 1.62 1.16 1.97 2.02-.05-2.06-.52-3.68-1.4-4.81-1.01-1.28-2.5-1.93-4.56-1.95Zm.14 7.4c-.95 0-1.5.42-1.53.95-.02.36.18.78.95.83.7.04 1.55-.18 1.74-1.46.04-.18-.42-.32-1.16-.32Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16Zm0 1.62c-3.15 0-3.52.01-4.76.07-.99.05-1.53.21-1.89.35-.47.18-.81.4-1.17.76-.36.36-.58.7-.76 1.17-.14.36-.3.9-.35 1.89-.06 1.24-.07 1.61-.07 4.76s.01 3.52.07 4.76c.05.99.21 1.53.35 1.89.18.47.4.81.76 1.17.36.36.7.58 1.17.76.36.14.9.3 1.89.35 1.24.06 1.61.07 4.76.07s3.52-.01 4.76-.07c.99-.05 1.53-.21 1.89-.35.47-.18.81-.4 1.17-.76.36-.36.58-.7.76-1.17.14-.36.3-.9.35-1.89.06-1.24.07-1.61.07-4.76s-.01-3.52-.07-4.76c-.05-.99-.21-1.53-.35-1.89a3.15 3.15 0 0 0-.76-1.17 3.15 3.15 0 0 0-1.17-.76c-.36-.14-.9-.3-1.89-.35-1.24-.06-1.61-.07-4.76-.07Zm0 2.76a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6Zm0 1.62a3.68 3.68 0 1 0 0 7.36 3.68 3.68 0 0 0 0-7.36Zm5.48-2.9a1.24 1.24 0 1 1 0 2.48 1.24 1.24 0 0 1 0-2.48Z"/></svg>'
  };

  /* index.html はルート、pages/*.html は1階層下。
     ルートからの相対パスを現在地に合わせて補正する。 */
  function getBasePath() {
    return window.location.pathname.indexOf("/pages/") !== -1 ? "../" : "";
  }

  /* 現在開いているページのファイル名（例: about.html, index.html） */
  function currentFile() {
    var parts = window.location.pathname.split("/");
    var file = parts[parts.length - 1];
    return file === "" ? "index.html" : file;
  }

  function buildHeader(base) {
    var current = currentFile();

    var links = NAV_ITEMS.map(function (item) {
      var hrefFile = item.href.split("/").pop();
      var isCurrent = hrefFile === current;
      return (
        '<li><a href="' + base + item.href + '"' +
        (isCurrent ? ' aria-current="page"' : "") +
        ">" + item.label + "</a></li>"
      );
    }).join("");

    var starMark =
      '<svg class="brand__mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 2l1.6 6.4L20 10l-6.4 1.6L12 18l-1.6-6.4L4 10l6.4-1.6L12 2z" fill="#5FBFFF"/>' +
      "</svg>";

    /* ナビ項目がないときは、ブランド表示だけにする */
    var navHtml = NAV_ITEMS.length
      ? '<button class="nav-toggle" type="button" aria-label="メニューを開閉" aria-expanded="false" aria-controls="site-nav">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>' +
        "</button>" +
        '<nav class="site-nav" id="site-nav" aria-label="メインナビゲーション"><ul>' +
        links +
        "</ul></nav>"
      : "";

    return (
      '<div class="container site-header__inner">' +
      '<a class="brand" href="' + base + 'index.html">' +
      starMark +
      "<span>Alpha Stella</span>" +
      "</a>" +
      navHtml +
      "</div>"
    );
  }

  function buildFooter(base, config) {
    var social = (config && config.social) || [];
    var socialHtml = social
      .map(function (s) {
        var icon = SOCIAL_ICONS[s.icon] || s.label;
        return (
          '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="' +
          s.label + '">' + icon + "</a>"
        );
      })
      .join("");

    var year = new Date().getFullYear();
    var siteName = (config && config.siteName) || "Project α / Alpha Stella";

    return (
      '<div class="container site-footer__inner">' +
      '<p class="site-footer__copy">© ' + year + " " + siteName + "</p>" +
      '<div class="social-links">' + socialHtml + "</div>" +
      "</div>"
    );
  }

  function wireMobileToggle() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function init() {
    var base = getBasePath();

    var header = document.querySelector("[data-site-header]");
    if (header) {
      header.className = "site-header";
      header.innerHTML = buildHeader(base);
    }

    var footer = document.querySelector("[data-site-footer]");

    // フッターの SNS リンクは site-config.json から読み込む
    fetch(base + "data/site-config.json")
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .catch(function () {
        return null;
      })
      .then(function (config) {
        if (footer) {
          footer.className = "site-footer";
          footer.innerHTML = buildFooter(base, config || {});
        }
      });

    wireMobileToggle();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // 他スクリプト（render.js 等）から basePath を再利用できるよう公開
  window.AS = window.AS || {};
  window.AS.getBasePath = getBasePath;
})();

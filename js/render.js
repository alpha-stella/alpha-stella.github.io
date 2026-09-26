/* =========================================================
   render.js — 汎用 JSON レンダラ
   特定ページに依存しない。将来「宇宙ニュース」「お知らせ」等でも
   同じ関数（renderCards / renderFaq）を再利用できる設計。

   使い方（HTML 側）:
     <div data-cards="data/highlights.json" data-card-type="link"></div>
     <div data-faq="data/faq.json"></div>
   ========================================================= */
(function () {
  "use strict";

  function basePath() {
    return (window.AS && window.AS.getBasePath)
      ? window.AS.getBasePath()
      : (window.location.pathname.indexOf("/pages/") !== -1 ? "../" : "");
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* { items: [...] } 形式・配列直書きの両方を配列へ正規化。 */
  function toItems(data) {
    return Array.isArray(data) ? data : ((data && data.items) || []);
  }

  /* JSON を取得。{ items: [...] } 形式・配列直書きの両方に対応。 */
  function fetchItems(url) {
    return fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error("fetch failed: " + url);
        return r.json();
      })
      .then(toItems);
  }

  /* コンテナ内に同梱された <script type="application/json"> をフォールバック用に読む。
     file:// で直接開いた場合は fetch がブラウザにブロックされるため、
     その時だけこのインラインデータで描画する（HTTP配信時は .json を正とする）。 */
  function readInlineItems(container) {
    var tag = container.querySelector('script[type="application/json"]');
    if (!tag) return null;
    try {
      return toItems(JSON.parse(tag.textContent));
    } catch (e) {
      return null;
    }
  }

  /* src を fetch し、失敗したら（file:// など）インラインデータへフォールバック。
     ※ container.innerHTML を書き換える前に inline を控えておくこと（呼び出し側で渡す）。 */
  function loadItems(container, src, inlineFallback) {
    return fetchItems(basePath() + src).catch(function (err) {
      if (inlineFallback && inlineFallback.length) return inlineFallback;
      throw err;
    });
  }

  /* ----- カード一覧（highlights / news / お知らせ 等で共用） ----- */
  function renderCards(container) {
    var src = container.getAttribute("data-cards");
    var asLink = container.getAttribute("data-card-type") === "link";
    var base = basePath();

    container.innerHTML = '<p class="is-loading">読み込み中…</p>';

    fetchItems(base + src)
      .then(function (items) {
        if (!items.length) {
          container.innerHTML = '<p class="is-loading">現在、表示できる項目はありません。</p>';
          return;
        }

        container.className = "card-grid";
        container.innerHTML = items.map(function (item) {
          var inner =
            (item.tag ? '<span class="card__tag">' + escapeHtml(item.tag) + "</span>" : "") +
            '<h3 class="card__title">' + escapeHtml(item.title) + "</h3>" +
            (item.body ? '<p class="card__body">' + escapeHtml(item.body) + "</p>" : "") +
            (item.date ? '<p class="card__date">' + escapeHtml(item.date) + "</p>" : "");

          if (asLink && item.link) {
            return '<a class="card" href="' + base + escapeHtml(item.link) + '">' + inner + "</a>";
          }
          return '<article class="card">' + inner + "</article>";
        }).join("");
      })
      .catch(function () {
        container.innerHTML = '<p class="is-loading">データを読み込めませんでした。</p>';
      });
  }

  /* ----- FAQ（アコーディオン。将来の Q&A 系でも再利用） ----- */
  function renderFaq(container) {
    var src = container.getAttribute("data-faq");
    var base = basePath();

    container.innerHTML = '<p class="is-loading">読み込み中…</p>';

    fetchItems(base + src)
      .then(function (items) {
        container.className = "faq-list";
        container.innerHTML = items.map(function (item, i) {
          var ansId = "faq-a-" + (item.id || i);
          return (
            '<div class="faq-item" aria-expanded="false">' +
            '<button class="faq-item__q" type="button" aria-controls="' + ansId + '" aria-expanded="false">' +
            "<span>" + escapeHtml(item.question) + "</span>" +
            '<span class="faq-item__icon" aria-hidden="true">+</span>' +
            "</button>" +
            '<div class="faq-item__a" id="' + ansId + '" role="region">' +
            '<div class="faq-item__a-inner">' + escapeHtml(item.answer) + "</div>" +
            "</div>" +
            "</div>"
          );
        }).join("");

        wireFaq(container);
      })
      .catch(function () {
        container.innerHTML = '<p class="is-loading">データを読み込めませんでした。</p>';
      });
  }

  function wireFaq(container) {
    container.querySelectorAll(".faq-item").forEach(function (item) {
      var btn = item.querySelector(".faq-item__q");
      var panel = item.querySelector(".faq-item__a");

      btn.addEventListener("click", function () {
        var open = item.getAttribute("aria-expanded") === "true";
        var next = !open;
        item.setAttribute("aria-expanded", next ? "true" : "false");
        btn.setAttribute("aria-expanded", next ? "true" : "false");
        panel.style.maxHeight = next ? panel.scrollHeight + "px" : "0";
      });
    });
  }

  /* ----- キャラクター一覧（about ページ。画像は将来差し替え前提のプレースホルダー） ----- */
  function renderCharacters(container) {
    var src = container.getAttribute("data-characters");
    var base = basePath();
    var inline = readInlineItems(container); // innerHTML 書き換え前に控える

    container.innerHTML = '<p class="is-loading">読み込み中…</p>';

    loadItems(container, src, inline)
      .then(function (items) {
        if (!items.length) {
          container.innerHTML = '<p class="is-loading">現在、表示できる項目はありません。</p>';
          return;
        }

        container.className = "char-grid";
        container.innerHTML = items.map(function (item) {
          /* 画像ファイルは未配置のため、onerror でプレースホルダーへフォールバック。
             実画像を images/characters/ に置けば自動的に表示へ切り替わる。 */
          var imgSrc = item.image ? base + escapeHtml(item.image) : "";
          var figure =
            '<div class="char-card__figure">' +
            (imgSrc
              ? '<img class="char-card__img" src="' + imgSrc + '" alt="' + escapeHtml(item.name) + '" loading="lazy" ' +
                "onerror=\"this.style.display='none';this.parentNode.classList.add('is-empty');\" />"
              : "") +
            '<span class="char-card__placeholder" aria-hidden="true">Coming Soon</span>' +
            "</div>";

          return (
            '<article class="char-card">' +
            figure +
            '<div class="char-card__body">' +
            (item.role ? '<span class="char-card__role">' + escapeHtml(item.role) + "</span>" : "") +
            '<h3 class="char-card__name">' + escapeHtml(item.name) +
            (item.nameEn ? ' <span class="char-card__name-en">' + escapeHtml(item.nameEn) + "</span>" : "") +
            "</h3>" +
            (item.intro ? '<p class="char-card__intro">' + escapeHtml(item.intro) + "</p>" : "") +
            "</div>" +
            "</article>"
          );
        }).join("");
      })
      .catch(function () {
        container.innerHTML = '<p class="is-loading">データを読み込めませんでした。</p>';
      });
  }

  /* ----- ロードマップ（project ページ。事業フェーズ Phase 1〜5 の軽量タイムライン） ----- */
  function renderRoadmap(container) {
    var src = container.getAttribute("data-roadmap");
    var inline = readInlineItems(container); // innerHTML 書き換え前に控える

    container.innerHTML = '<p class="is-loading">読み込み中…</p>';

    loadItems(container, src, inline)
      .then(function (items) {
        if (!items.length) {
          container.innerHTML = '<p class="is-loading">現在、表示できる項目はありません。</p>';
          return;
        }

        container.className = "roadmap";
        container.innerHTML = '<ol class="roadmap__list">' + items.map(function (item) {
          var isCurrent = item.current === true;
          return (
            '<li class="roadmap__item' + (isCurrent ? " is-current" : "") + '">' +
            '<span class="roadmap__dot" aria-hidden="true"></span>' +
            '<div class="roadmap__content">' +
            '<span class="roadmap__phase">' + escapeHtml(item.phase) +
            (isCurrent ? ' <span class="roadmap__here">現在地</span>' : "") +
            "</span>" +
            '<span class="roadmap__name">' + escapeHtml(item.name) + "</span>" +
            (item.period ? '<span class="roadmap__period">' + escapeHtml(item.period) + "</span>" : "") +
            "</div>" +
            "</li>"
          );
        }).join("") + "</ol>";
      })
      .catch(function () {
        container.innerHTML = '<p class="is-loading">データを読み込めませんでした。</p>';
      });
  }

  /* ----- 連絡先メール: data/site-config.json の contactEmail を1箇所から反映 -----
     対象要素（mailto リンク）に data-contact-email を付けておくと、
     href="mailto:..." とラベルを自動で差し込む。
     実アドレス確定時は site-config.json の1箇所修正で全ページに反映される。 */
  function applyContactEmail() {
    var targets = document.querySelectorAll("[data-contact-email]");
    if (!targets.length) return;

    // 設定ファイルは { items: [] } 形式ではないため個別に取得する
    fetch(basePath() + "data/site-config.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (config) {
        var email = (config && config.contactEmail) || "";
        if (!email) return;
        targets.forEach(function (el) {
          el.setAttribute("href", "mailto:" + email);
          if (el.hasAttribute("data-contact-email-label")) {
            el.textContent = email;
          }
        });
      });
  }

  /* ----- 今日の観測ステータス（data/today-status.json から1行表示） ----- */
  function renderTodayStatus(container) {
    var src = container.getAttribute("data-today-status") || "data/today-status.json";
    fetch(basePath() + src)
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (data) {
        if (!data) {
          container.style.display = "none";
          return;
        }
        container.innerHTML =
          '<span class="status-line__dot" aria-hidden="true"></span>' +
          (data.label ? '<span class="status-line__label">' + escapeHtml(data.label) + "</span>" : "") +
          '<span class="status-line__text">' + escapeHtml(data.text) + "</span>";
      });
  }

  function init() {
    document.querySelectorAll("[data-cards]").forEach(renderCards);
    document.querySelectorAll("[data-faq]").forEach(renderFaq);
    document.querySelectorAll("[data-characters]").forEach(renderCharacters);
    document.querySelectorAll("[data-roadmap]").forEach(renderRoadmap);
    document.querySelectorAll("[data-today-status]").forEach(renderTodayStatus);
    applyContactEmail();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // 公開（将来の動的呼び出し用）
  window.AS = window.AS || {};
  window.AS.renderCards = renderCards;
  window.AS.renderFaq = renderFaq;
  window.AS.renderCharacters = renderCharacters;
  window.AS.renderRoadmap = renderRoadmap;
})();

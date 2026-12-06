// 通用弹层：遮罩 + 居中卡片，Esc / 点遮罩关闭，焦点归还，滚动锁定
(function () {
  var openCount = 0;

  function lockScroll(on) {
    var b = document.body.style;
    if (on) {
      var gap = window.innerWidth - document.documentElement.clientWidth;
      b.overflow = "hidden";
      if (gap > 0) b.paddingRight = gap + "px";
    } else {
      b.overflow = "";
      b.paddingRight = "";
    }
  }

  function create(opts) {
    var wrap = document.createElement("div");
    wrap.className = "modal" + (opts.cls ? " " + opts.cls : "");
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", opts.title);
    if (opts.id) wrap.id = opts.id;
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="modal-card" role="document">' +
        '<div class="modal-head">' +
          '<span class="modal-ic" aria-hidden="true">' + (opts.icon || "") + "</span>" +
          '<div class="modal-titles">' +
            '<h2 class="modal-title">' + opts.title + "</h2>" +
            '<p class="modal-sub">' + (opts.sub || "") + "</p>" +
          "</div>" +
          '<button class="modal-x" type="button" aria-label="关闭"></button>' +
        "</div>" +
        '<div class="modal-body"></div>' +
        (opts.footer ? '<div class="modal-foot">' + opts.footer + "</div>" : "") +
      "</div>";
    document.body.appendChild(wrap);

    var card = wrap.querySelector(".modal-card");
    var body = wrap.querySelector(".modal-body");
    var x = wrap.querySelector(".modal-x");
    var isOpen = false;
    var lastFocus = null;
    var onClose = opts.onClose || null;

    function onKey(e) {
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;
      var f = card.querySelectorAll('a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    function open() {
      if (isOpen) return;
      isOpen = true;
      lastFocus = document.activeElement;
      wrap.hidden = false;
      openCount++;
      lockScroll(true);
      document.addEventListener("keydown", onKey);
      requestAnimationFrame(function () { wrap.classList.add("is-open"); });
      var auto = wrap.querySelector("[data-autofocus]");
      if (auto) setTimeout(function () { try { auto.focus({ preventScroll: true }); } catch (e) {} }, 120);
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      wrap.classList.remove("is-open");
      document.removeEventListener("keydown", onKey);
      openCount = Math.max(0, openCount - 1);
      if (onClose) { try { onClose(); } catch (e) {} }
      if (openCount === 0) lockScroll(false);
      setTimeout(function () {
        wrap.hidden = true;
        if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
      }, 260);
    }

    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    x.addEventListener("click", close);

    return { el: wrap, card: card, body: body, open: open, close: close, isOpen: function () { return isOpen; } };
  }

  window.Modal = { create: create };
})();

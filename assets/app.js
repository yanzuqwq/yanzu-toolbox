/* ============================================================
 * 彦祖工具箱 · 交互逻辑
 * 版本数据来自 assets/releases.js（window.RELEASES）
 * ============================================================ */

(function () {
  "use strict";

  var R = window.RELEASES || {};
  var $ = function (sel) { return document.querySelector(sel); };

  /* ---------- 设备判断（决定下载走哪条通道） ---------- */
  function isMobile() {
    var ua = navigator.userAgent || "";
    if (/Android|iPhone|iPad|iPod|Windows Phone|HarmonyOS|Mobile/i.test(ua)) return true;
    // iPadOS 13+ 会伪装成 macOS
    return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  }
  function isInAppBrowser() {
    var ua = navigator.userAgent || "";
    return /MicroMessenger|MQQBrowser|QQ\/|Weibo|AlipayClient|DingTalk|aweme|BytedanceWebview|UCBrowser/i.test(ua);
  }

  /* ---------- 轻提示 ---------- */
  var toastTimer = null;
  var TOAST_TITLE = { ok: "已完成", warn: "注意", error: "出错了", info: "提示" };
  function toast(msg, kind) {
    var el = $("#toast");
    if (!el) return;
    kind = TOAST_TITLE[kind] ? kind : "info";
    el.className = "toast kind-" + kind;
    el.querySelector(".toast-title").textContent = TOAST_TITLE[kind];
    el.querySelector(".toast-sub").textContent = msg;
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3600);
  }

  /* ---------- 渲染版本信息 ---------- */
  function renderRelease() {
    var v = "v" + (R.latest || "—");

    $("#hero-version").textContent = v;
    $("#nav-version").textContent = v;
    $("#dl-version-big").textContent = v;
    $("#hero-size").textContent = R.size || "—";

    // 事实清单：平台 / 日期 / 大小 / SHA-256
    var facts = $("#dl-facts");
    facts.innerHTML = "";
    [
      ["平台 / PLATFORM", R.platform || "—"],
      ["发布日期 / DATE", R.date || "—"],
      ["文件大小 / SIZE", R.size || "—"]
    ].forEach(function (pair) {
      var li = document.createElement("li");
      var k = document.createElement("span");
      k.textContent = pair[0];
      var val = document.createElement("b");
      val.textContent = pair[1];
      li.appendChild(k);
      li.appendChild(val);
      facts.appendChild(li);
    });
    var liSha = document.createElement("li");
    var kSha = document.createElement("span");
    kSha.textContent = "校验值 / SHA-256";
    var valSha = document.createElement("b");
    valSha.className = "sha-val";
    valSha.id = "sha-value";
    valSha.textContent = R.sha256 || "—";
    var btn = document.createElement("button");
    btn.className = "sha-copy";
    btn.id = "sha-copy";
    btn.type = "button";
    btn.textContent = "COPY";
    liSha.appendChild(kSha);
    liSha.appendChild(valSha);
    liSha.appendChild(btn);
    facts.appendChild(liSha);

    // 下载行（交错入场：每行比上一行晚 90ms 浮现）
    var box = $("#dl-rows");
    box.innerHTML = "";
    (R.downloads || []).forEach(function (d, i) {
      var a = document.createElement("a");
      a.className = "dl-row reveal" + (d.primary ? " primary" : "");
      a.style.transitionDelay = (i * 90) + "ms";
      a.href = d.url || "#";

      var ico = document.createElement("span");
      ico.className = "dl-row-ico";
      ico.innerHTML =
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><polyline points="6 11 12 17 18 11"/><path d="M4 21h16"/></svg>';

      var name = document.createElement("span");
      name.className = "dl-row-name";
      name.textContent = d.label;
      if (d.primary) {
        var tag = document.createElement("em");
        tag.className = "dl-row-tag";
        tag.textContent = "推荐";
        name.appendChild(document.createTextNode(" "));
        name.appendChild(tag);
      }

      var sub = document.createElement("span");
      sub.className = "dl-row-sub";
      sub.textContent = d.file || d.sub || "";

      var arrow = document.createElement("span");
      arrow.className = "dl-row-arrow";
      arrow.textContent = "→";

      a.appendChild(ico);
      a.appendChild(name);
      a.appendChild(sub);
      a.appendChild(arrow);

      if (d.note) {
        a.className += " has-note";
        var note = document.createElement("span");
        note.className = "dl-row-note";
        note.textContent = d.note;
        a.appendChild(note);
      }

      if (!d.url || d.url === "#") {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          toast("下载链接尚未配置 — 请在 assets/releases.js 中填写真实地址", "error");
        });
      } else if (/^https?:/i.test(d.url)) {
        if (d.primary && isInAppBrowser()) {
          // 微信 / QQ 等内置浏览器会静默拦截 EXE 下载，先提示用户换到系统浏览器
          a.addEventListener("click", function (e) {
            e.preventDefault();
            toast("微信 / QQ 里下载不了 EXE，点右上角 ⋯ 选「在浏览器打开」再下载", "warn");
          });
        } else if (d.primary && isMobile()) {
          // 手机无法安装 Windows 程序：直接交给系统浏览器下载，并说明
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.addEventListener("click", function () {
            toast("手机装不了 EXE，已开始下载文件；请拷到电脑运行，或用下方网盘通道", "warn");
          });
        } else if (d.primary && FastDL.supported()) {
          // 主通道：浏览器内 16 路分片下载
          a.addEventListener("click", function (e) {
            e.preventDefault();
            FastDL.start(d.url, d.label || "yanzu-toolbox.exe");
          });
        } else {
          // 外链（网盘等）在新标签页打开
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
      }
      box.appendChild(a);
    });
  }

  /* ---------- 渲染更新日志（按 1.3.x / 1.4.x / 2.0.x 分组折叠） ---------- */
  function seriesOf(version) {
    var m = /^(\d+)\.(\d+)/.exec(String(version || ""));
    return m ? m[1] + "." + m[2] : "其他";
  }

  function buildLogRow(item) {
    var row = document.createElement("div");
    row.className = "log-row";

    var ver = document.createElement("span");
    ver.className = "log-ver";
    var sq = document.createElement("span");
    sq.className = "sq";
    sq.textContent = "■";
    ver.appendChild(sq);
    ver.appendChild(document.createTextNode("v" + item.version));

    /* 语言标志：2.x 起是 C# 重写版，之前是 Python 版本 */
    var lang = document.createElement("span");
    var isCs = parseInt(item.version, 10) >= 2;
    lang.className = "log-lang";
    lang.title = isCs ? "C# / .NET 8 重写版" : "Python 版本";
    lang.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><use href="#ic-' + (isCs ? "cs" : "py") + '"/></svg>';
    ver.appendChild(lang);

    if (item.tag) {
      var tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = item.tag;
      ver.appendChild(tag);
    }

    var date = document.createElement("span");
    date.className = "log-date";
    date.textContent = item.date;

    var ul = document.createElement("ul");
    ul.className = "log-notes";
    (item.notes || []).forEach(function (note) {
      var li = document.createElement("li");
      li.textContent = note;
      ul.appendChild(li);
    });

    var meta = document.createElement("div");
    meta.className = "log-meta";
    meta.appendChild(ver);
    meta.appendChild(date);

    row.appendChild(meta);
    row.appendChild(ul);
    return row;
  }

  function renderTimeline() {
    var box = $("#timeline");
    box.innerHTML = "";

    var groups = [];
    (R.history || []).forEach(function (item) {
      var key = seriesOf(item.version);
      var last = groups[groups.length - 1];
      if (!last || last.key !== key) {
        last = { key: key, items: [] };
        groups.push(last);
      }
      last.items.push(item);
    });

    groups.forEach(function (group, index) {
      var open = index === 0;
      var section = document.createElement("section");
      section.className = "log-group";
      section.dataset.open = open ? "true" : "false";

      var newest = group.items[0].date || "";
      var oldest = group.items[group.items.length - 1].date || "";
      var span = groups.length && newest === oldest ? newest : oldest + " — " + newest;

      var head = document.createElement("button");
      head.type = "button";
      head.className = "log-head";
      head.setAttribute("aria-expanded", open ? "true" : "false");
      head.innerHTML =
        '<span class="log-series"><span class="sq">■</span>' + group.key + '</span>' +
        '<span class="log-range">' + span + '</span>' +
        '<span class="log-count">' + group.items.length + ' 个版本</span>' +
        '<span class="log-chev"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" ' +
        'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M4 6.6 8 10.4l4-3.8"/></svg></span>';

      var body = document.createElement("div");
      body.className = "log-body";
      var inner = document.createElement("div");
      inner.className = "log-body-inner";
      group.items.forEach(function (item) {
        inner.appendChild(buildLogRow(item));
      });
      body.appendChild(inner);

      head.addEventListener("click", function () {
        var isOpen = section.dataset.open === "true";
        section.dataset.open = isOpen ? "false" : "true";
        head.setAttribute("aria-expanded", isOpen ? "false" : "true");
      });

      section.appendChild(head);
      section.appendChild(body);
      box.appendChild(section);
    });
  }

  /* ---------- 复制 SHA-256（事件委托，元素由 JS 生成） ---------- */
  function bindCopy() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("#sha-copy");
      if (!btn) return;
      var text = $("#sha-value").textContent;
      if (!text || text === "—") return;
      var done = function () {
        toast("SHA-256 已复制到剪贴板", "ok");
        btn.classList.add("copied");
        btn.textContent = "✓ 已复制";
        setTimeout(function () {
          btn.classList.remove("copied");
          btn.textContent = "COPY";
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
      } else {
        fallbackCopy(text, done);
      }
    });
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); }
    catch (e) { toast("复制失败，请手动选择复制", "error"); }
    document.body.removeChild(ta);
  }

  /* ---------- 明暗主题切换（与软件的双主题呼应） ---------- */
  function bindTheme() {
    var root = document.documentElement;
    var saved = null;
    try { saved = localStorage.getItem("yz-theme"); } catch (e) {}
    // 没有手动选择时跟随系统外观（Apple HIG：尊重系统设置）
    var prefersLight = window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: light)").matches;
    function applyTheme(t) {
      if (t === "light") root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
    }
    applyTheme(saved || (prefersLight ? "light" : "dark"));
    var btn = $("#theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try { localStorage.setItem("yz-theme", next); } catch (e) {}
    });
  }

  /* ---------- 惯性倾斜（阻尼缓动，通用） ---------- */
  function makeTilt(el, opts) {
    var maxY = opts.maxY, maxX = opts.maxX, liftMax = opts.lift;
    var damp = opts.damp || 0.075;
    var perspective = opts.perspective || 0;   // 0 = 依赖父级 perspective
    var scaleMax = opts.scale || 0;            // 悬停时轻微放大，强化“浮起”感
    var rx = 0, ry = 0, lift = 0, sc = 1;
    var tx = 0, ty = 0, tLift = 0, tScale = 1;
    var raf = null;

    function frame() {
      rx += (tx - rx) * damp;
      ry += (ty - ry) * damp;
      lift += (tLift - lift) * damp;
      sc += (tScale - sc) * damp;
      el.style.transform =
        (perspective ? "perspective(" + perspective + "px) " : "") +
        "rotateY(" + rx.toFixed(3) + "deg) rotateX(" + ry.toFixed(3) +
        "deg) translateY(" + lift.toFixed(2) + "px)" +
        (scaleMax ? " scale(" + sc.toFixed(4) + ")" : "");
      if (Math.abs(tx - rx) > 0.01 || Math.abs(ty - ry) > 0.01 ||
          Math.abs(tLift - lift) > 0.01 || Math.abs(tScale - sc) > 0.0005) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = null;
      }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }

    el.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;   // 只响应鼠标
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 ~ 0.5
      var py = (e.clientY - r.top) / r.height - 0.5;
      tx = px * maxY;
      ty = -py * maxX;
      tLift = liftMax;
      tScale = 1 + scaleMax;
      kick();
    });
    el.addEventListener("pointerleave", function () {
      tx = 0; ty = 0; tLift = 0; tScale = 1;
      kick();
    });
  }

  /* 首屏界面模型：大幅、缓慢 */
  function bindMockTilt() {
    var win = document.querySelector(".mock-window");
    if (win) makeTilt(win, { maxY: 10, maxX: 8, lift: -4, damp: 0.075 });
  }

  /* 功能卡片：小幅、跟手 */
  function bindCardTilt() {
    document.querySelectorAll(".feature").forEach(function (card) {
      makeTilt(card, { maxY: 9, maxX: 7, lift: -8, scale: 0.012, damp: 0.13, perspective: 800 });
    });
  }

  /* ---------- 回到顶部：滚动一段后浮现 ---------- */
  function bindToTop() {
    var btn = $("#to-top");
    if (!btn) return;
    var onScroll = function () {
      btn.classList.toggle("show", window.scrollY > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 入场动效（下滑浮现，上滑返回不重演） ---------- */
  function bindReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("visible"); el.classList.add("settled"); });
      return;
    }

    // 跟踪滚动方向
    var lastY = window.scrollY;
    var goingUp = false;
    window.addEventListener("scroll", function () {
      goingUp = window.scrollY < lastY;
      lastY = window.scrollY;
    }, { passive: true });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (entry.isIntersecting) {
          if (goingUp) {
            // 向上返回：瞬间到位，跳过动画
            clearTimeout(el._settleTimer);
            el.classList.add("visible");
            el.classList.add("settled");
            el.style.transitionDelay = "";
          } else {
            // 向下推进：正常浮现
            el.classList.add("visible");
            // 入场动画结束后移除过渡，避免拖慢悬停倾斜的逐帧更新
            var delayStr = el.style.transitionDelay || "0";
            var delay = delayStr.indexOf("ms") > -1 ? parseFloat(delayStr) : parseFloat(delayStr) * 1000;
            clearTimeout(el._settleTimer);
            el._settleTimer = setTimeout(function () {
              el.classList.add("settled");
              el.style.transitionDelay = "";
            }, 900 + delay);
          }
        } else {
          // 离开视野后复位
          el.classList.remove("visible");
          el.classList.remove("settled");
          el.style.transform = "";   // 清掉倾斜留下的内联 transform
          clearTimeout(el._settleTimer);
        }
      });
    }, { threshold: 0.1 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 浏览器内分片下载（16 路 Range + 直接写盘） ---------- */
  var FastDL = (function () {
    var CONCURRENCY = 16;        // 同时在途的分片数
    var TARGET_PARTS = 32;       // 总片数：片越小，尾巴越短
    var MIN_CHUNK = 512 * 1024;  // 单片最小 512KB，再小请求开销反超
    var MAX_RETRY = 5;
    var STALL_MS = 8000;          // 观察窗口
    var MIN_WINDOW_BYTES = 16384; // 窗口内不到 16KB 才算真卡死（避免误杀慢速分片）
    var ui = null;
    var doneTimer = null;
    var job = null;

    var MIRRORS = ["dl", "dl2", "dl3", "dl4", "dl5", "dl6", "dl7", "dl8"];

    // 同一份文件分发到多个子域：浏览器按域名各开连接，绕开单连接的带宽限制
    function mirrorUrl(url, index) {
      if (MIRRORS.length < 2) return url;
      var host = MIRRORS[index % MIRRORS.length];
      if (host === "dl") return url;
      return url.replace("//dl.yanzutoolbox.cn", "//" + host + ".yanzutoolbox.cn");
    }

    function buildUI() {
      if (ui) return ui;
      var box = document.createElement("div");
      box.className = "dlp";
      box.hidden = true;
      box.innerHTML =
        '<span class="dlp-glow" aria-hidden="true"></span>' +
        '<div class="dlp-top">' +
        '<span class="dlp-badge" aria-hidden="true">' +
        '<svg class="dlp-ic-dl" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 5v9m0 0 3.6-3.6M12 14 8.4 10.4"/><path d="M5.5 18.5h13"/></svg>' +
        '<svg class="dlp-ic-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M5.5 12.6 10 17.1 18.6 7.4"/></svg>' +
        '</span>' +
        '<span class="dlp-head"><span class="dlp-title">正在下载</span>' +
        '<span class="dlp-sub">连接中…</span></span>' +
        '<button class="dlp-cancel" type="button">取消</button>' +
        '</div>' +
        '<div class="dlp-bar"><i></i></div>' +
        '<div class="dlp-meta"><span class="dlp-pct">0%</span>' +
        '<span class="dlp-speed">连接中…</span><span class="dlp-eta"></span></div>';
      document.body.appendChild(box);
      ui = {
        root: box,
        title: box.querySelector(".dlp-title"),
        sub: box.querySelector(".dlp-sub"),
        bar: box.querySelector(".dlp-bar i"),
        pct: box.querySelector(".dlp-pct"),
        speed: box.querySelector(".dlp-speed"),
        eta: box.querySelector(".dlp-eta"),
        cancel: box.querySelector(".dlp-cancel")
      };
      ui.cancel.addEventListener("click", function () { stop("已取消下载"); });
      return ui;
    }

    function liftToTop(on) {
      var el = document.getElementById("to-top");
      if (!el) return;
      if (!on) { el.style.setProperty("--lift", "0px"); return; }
      var h = ui && !ui.root.hidden ? ui.root.offsetHeight : 0;
      el.style.setProperty("--lift", -(h + 26) + "px");
    }

    function fmtSpeed(bytesPerSec) {
      if (!bytesPerSec || !isFinite(bytesPerSec)) return "—";
      if (bytesPerSec >= 1048576) return (bytesPerSec / 1048576).toFixed(2) + " MB/s";
      return Math.round(bytesPerSec / 1024) + " KB/s";
    }

    function fmtEta(sec) {
      if (!isFinite(sec) || sec <= 0) return "";
      if (sec < 60) return "约 " + Math.ceil(sec) + " 秒";
      return "约 " + Math.floor(sec / 60) + " 分 " + Math.round(sec % 60) + " 秒";
    }

    function paint() {
      if (!ui || !job) return;
      var pct = job.size ? Math.min(100, (job.received / job.size) * 100) : 0;
      ui.bar.style.width = pct.toFixed(1) + "%";
      ui.pct.textContent = pct.toFixed(0) + "%";
      var now = performance.now();
      var dt = (now - job.lastTick) / 1000;
      if (dt >= 0.4) {
        var inst = (job.received - job.lastBytes) / dt;
        job.speed = job.speed ? job.speed * 0.65 + inst * 0.35 : inst;
        job.lastBytes = job.received;
        job.lastTick = now;
        ui.speed.textContent = fmtSpeed(job.speed);
        ui.eta.textContent = fmtEta(job.size && job.speed ? (job.size - job.received) / job.speed : 0);
      }
    }

    function finish(name, size) {
      if (!ui) return;
      ui.root.classList.add("is-done");
      ui.title.textContent = "下载完成";
      ui.sub.textContent = name + (size ? " · " + (size / 1048576).toFixed(1) + " MB" : "");
      ui.pct.textContent = "100%";
      ui.speed.textContent = "已保存";
      ui.eta.textContent = "";
      liftToTop(true);
      clearTimeout(doneTimer);
      doneTimer = setTimeout(function () {
        ui.root.classList.remove("is-done");
        ui.root.classList.add("is-leaving");
        setTimeout(function () {
          if (!ui) return;
          ui.root.hidden = true;
          ui.root.classList.remove("is-leaving");
          liftToTop(false);
        }, 320);
      }, 4200);
    }

    function stop(message) {
      if (!job) return;
      job.cancelled = true;
      try { job.controller.abort(); } catch (e) {}
      (job.stopFns || []).forEach(function (fn) { try { fn(); } catch (e) {} });
      if (job.timer) clearInterval(job.timer);
      if (job.writable) { try { job.writable.abort(); } catch (e) {} }
      job = null;
      if (ui) ui.root.hidden = true;
      liftToTop(false);
      if (message) toast(message);
    }

    function retryable(fn, tries) {
      return fn(MAX_RETRY - tries).catch(function (err) {
        if (!job || job.cancelled || !tries) throw err;
        return new Promise(function (r) { setTimeout(r, 500 * (MAX_RETRY - tries + 1)); })
          .then(function () { return retryable(fn, tries - 1); });
      });
    }

    function plainDownload(url, name) {
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    function supported() {
      return !!(window.fetch && window.AbortController && window.ReadableStream &&
        (window.showSaveFilePicker || window.Blob));
    }

    function start(url, name) {
      if (!supported()) return;
      var mine = { cancelled: false, controller: new AbortController(), received: 0,
                   size: 0, speed: 0, lastBytes: 0, lastTick: performance.now(), timer: null };
      job = mine;
      buildUI();
      ui.root.hidden = false;
      liftToTop(true);
      ui.root.classList.remove("is-done", "is-leaving");
      ui.title.textContent = "正在下载";
      ui.sub.textContent = name;
      ui.bar.style.width = "0%";
      ui.pct.textContent = "0%";
      ui.speed.textContent = "连接中…";
      ui.eta.textContent = "";

      // 1) 先请求保存位置（必须在用户手势里，Chrome 才允许）
      var picker = null;
      if (window.showSaveFilePicker) {
        picker = window.showSaveFilePicker({
          suggestedName: name,
          types: [{ description: "应用程序", accept: { "application/octet-stream": [".exe"] } }]
        }).catch(function (err) {
          if (err && err.name === "AbortError") { stop(null); return null; }
          return null;              // 不支持/被策略拦下 → 回落到 Blob
        });
      } else {
        picker = Promise.resolve(null);
      }

      Promise.resolve(picker).then(function (handle) {
        if (!handle && job !== mine) return null;
        return fetch(url, { method: "HEAD", cache: "no-store" }).then(function (res) {
          if (!res.ok) throw new Error("HEAD " + res.status);
          mine.size = parseInt(res.headers.get("content-length") || "0", 10);
          if (mine.size) ui.sub.textContent = name + " · " + (mine.size / 1048576).toFixed(1) + " MB";
          var ranges = (res.headers.get("accept-ranges") || "").toLowerCase();
          if (!mine.size || ranges !== "bytes") throw new Error("no-range");
          if (handle) {
            return handle.createWritable().then(function (w) { mine.writable = w; return "disk"; });
          }
          return "memory";
        });
      }).then(function (mode) {
        if (!mode || mine.cancelled) return;
        mine.mode = mode;
        var chunk = Math.max(MIN_CHUNK, Math.ceil(mine.size / TARGET_PARTS));
        var parts = [];
        for (var start = 0; start < mine.size; start += chunk) {
          parts.push({ start: start, end: Math.min(start + chunk, mine.size) - 1, taken: 0, index: parts.length });
        }
        var writeChain = Promise.resolve();
        function writeAt(pos, blob) {
          writeChain = writeChain.then(function () {
            return mine.writable.write({ type: "write", position: pos, data: blob });
          });
          return writeChain;
        }
        var sequence = 0;
        var inflight = [];
        // 每 400ms 扫一次在途分片：8 秒内不到 64KB 就判定为「卡住」，abort 后换线路重试
        function sweepSlow() {
          var now = performance.now();
          for (var k = inflight.length - 1; k >= 0; k--) {
            var r = inflight[k];
            if (now - r.at <= STALL_MS) continue;
            if (r.n < MIN_WINDOW_BYTES) {
              try { r.ctl.abort(); } catch (e) {}
              inflight.splice(k, 1);
            } else { r.n = 0; r.at = now; }
          }
        }
        function nextPart() {
          if (mine.cancelled) return Promise.resolve();
          var part = parts[sequence++];
          if (!part) return Promise.resolve();
          return retryable(function (attempt) {
            var ctl = new AbortController();
            var rec = { ctl: ctl, n: 0, at: performance.now() };
            inflight.push(rec);
            mine.stopFns = mine.stopFns || [];
            mine.stopFns.push(function () { try { ctl.abort(); } catch (e) {} });
            return fetch(mirrorUrl(url, part.index + attempt), {
              headers: { Range: "bytes=" + part.start + "-" + part.end },
              signal: ctl.signal,
              cache: "no-store"
            }).then(function (res) {
              if (res.status !== 206) throw new Error("range " + res.status);
              var reader = res.body.getReader();
              var buffers = [];
              function pump() {
                return reader.read().then(function (step) {
                  if (step.done) {
                    var at = inflight.indexOf(rec);
                    if (at >= 0) inflight.splice(at, 1);
                    return buffers;
                  }
                  rec.n += step.value.length;
                  buffers.push(step.value);
                  mine.received += step.value.length;
                  paint();
                  return pump();
                });
              }
              return pump().then(function (list) {
                var blob = new Blob(list);
                if (mine.writable) return writeAt(part.start, blob);
                part.blob = blob;
              });
            });
          }, MAX_RETRY).then(nextPart);
        }
        var workers = [];
        for (var i = 0; i < Math.min(CONCURRENCY, parts.length); i++) workers.push(nextPart());
        mine.timer = setInterval(function () { sweepSlow(); paint(); }, 400);
        return Promise.all(workers).then(function () {
          clearInterval(mine.timer);
          if (mine.cancelled) return;
          if (mine.writable) return mine.writable.close();
          var blob = new Blob(parts.map(function (p) { return p.blob; }),
            { type: "application/octet-stream" });
          var href = URL.createObjectURL(blob);
          plainDownload(href, name);
          setTimeout(function () { URL.revokeObjectURL(href); }, 60000);
        });
      }).then(function () {
        if (job !== mine || mine.cancelled) return;
        clearInterval(mine.timer || 0);
        job = null;
        finish(name, mine.size || 0);
      }).catch(function (err) {
        if (mine.cancelled) return;
        var wasDisk = !!mine.writable;
        stop(null);
        if (wasDisk) toast("分片下载中断，请重试或改用普通下载", "warn");
        else { toast("分片下载不可用，已改用普通下载", "warn"); plainDownload(url, name); }
        if (window.console) console.warn("[fast-dl]", err);
      });
    }

    return { start: start, supported: supported };
  })();

  /* ---------- 常见问题：手风琴 + 指针高光 ---------- */
  function bindFaq() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
    if (!items.length) return;

    function setOpen(item, open) {
      var btn = item.querySelector(".faq-q");
      var panel = item.querySelector(".faq-a");
      if (!btn || !panel) return;
      item.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.inert = !open;
      if (open) panel.removeAttribute("aria-hidden");
      else panel.setAttribute("aria-hidden", "true");
    }

    items.forEach(function (item) {
      var btn = item.querySelector(".faq-q");
      if (!btn) return;
      setOpen(item, item.classList.contains("open"));

      btn.addEventListener("click", function () {
        var willOpen = !item.classList.contains("open");
        items.forEach(function (other) {
          if (other !== item && other.classList.contains("open")) setOpen(other, false);
        });
        setOpen(item, willOpen);
      });

      item.addEventListener("pointermove", function (e) {
        var box = item.getBoundingClientRect();
        item.style.setProperty("--mx", Math.round(e.clientX - box.left) + "px");
        item.style.setProperty("--my", Math.round(e.clientY - box.top) + "px");
      });
      item.addEventListener("pointerleave", function () {
        item.style.removeProperty("--mx");
        item.style.removeProperty("--my");
      });
    });
  }



  /* ---------- 导航当前位置 ---------- */
  function bindNavSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
    var map = links.map(function (a) {
      var id = (a.getAttribute("href") || "").replace("#", "");
      var sec = id ? document.getElementById(id) : null;
      return sec ? { a: a, sec: sec } : null;
    }).filter(Boolean);
    if (!map.length) return;
    var active = null;
    function update() {
      var y = window.scrollY;
      var line = y + 130;
      var cur = null;
      map.forEach(function (m) {
        var top = m.sec.getBoundingClientRect().top + y;
        if (top <= line) cur = m;
      });
      if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) {
        cur = map[map.length - 1];
      }
      if (cur === active) return;
      active = cur;
      map.forEach(function (m) {
        var on = m === cur;
        m.a.classList.toggle("is-current", on);
        if (on) m.a.setAttribute("aria-current", "true");
        else m.a.removeAttribute("aria-current");
      });
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- 导航吸顶状态 ---------- */
  function bindNavState() {
    var nav = $("#nav");
    if (!nav) return;
    var onScroll = function () { nav.classList.toggle("is-stuck", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 指针交互：卡片柔光 ---------- */
  function bindSpotlight() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var targets = document.querySelectorAll(
      ".feature, .craft-item, .log-row, .dl-row");
    targets.forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var b = el.getBoundingClientRect();
        el.style.setProperty("--mx", Math.round(e.clientX - b.left) + "px");
        el.style.setProperty("--my", Math.round(e.clientY - b.top) + "px");
      });
    });
  }

  /* ---------- 指针交互：按钮磁吸 ---------- */
  function bindMagnet() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    var els = document.querySelectorAll(
      ".btn-accent, .nav-cta, .btn-lg, .to-top, .theme-toggle, .dl-row");
    els.forEach(function (el) {
      el.classList.add("magnetic");
      el.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var b = el.getBoundingClientRect();
        var dx = (e.clientX - (b.left + b.width / 2)) / b.width;
        var dy = (e.clientY - (b.top + b.height / 2)) / b.height;
        el.style.translate = (dx * 3).toFixed(2) + "px " + (dy * 2).toFixed(2) + "px";
      });
      el.addEventListener("pointerleave", function () { el.style.translate = ""; });
    });
  }

  /* ---------- 公开聊天 / 反馈 ---------- */
  function bindChat() {
    var API = "https://chat.yanzutoolbox.cn/api/messages";
    var launcher = $("#chat-launcher"), panel = $("#chat-panel"), list = $("#chat-list"),
        form = $("#chat-form"), input = $("#chat-text"), nameInput = $("#chat-name"),
        sendBtn = $("#chat-send"), hint = $("#chat-hint"), counter = $("#chat-count"),
        empty = $("#chat-empty"), dot = $("#chat-launcher-dot");
    if (!launcher || !panel || !list) return;
    var intro = $("#chat-intro");
    function syncIntro() {
      if (!intro) return;
      intro.hidden = list.querySelectorAll(".chat-item").length >= 3;
    }

    var NAME_KEY = "yz-chat-name", SEEN_KEY = "yz-chat-seen", ADMIN_KEY = "yz-chat-admin";
    var adminToken = recall(ADMIN_KEY) || "";
    function adminHeaders(extra) {
      var h = extra || {};
      if (adminToken) h["X-Chat-Admin"] = adminToken;
      return h;
    }
    var lastId = 0, timer = null, idleTimer = null, busy = false, kind = "chat", loaded = false;

    function remember(key, value) {
      try { window.localStorage.setItem(key, value); } catch (e) {}
    }
    function recall(key) {
      try { return window.localStorage.getItem(key) || ""; } catch (e) { return ""; }
    }

    var seenId = Number(recall(SEEN_KEY) || 0) || 0;
    nameInput.value = recall(NAME_KEY) || ("访客" + String(Math.floor(1000 + Math.random() * 9000)));
    remember(NAME_KEY, nameInput.value);
    nameInput.addEventListener("change", function () {
      nameInput.value = (nameInput.value || "").trim().slice(0, 20) || "访客";
      remember(NAME_KEY, nameInput.value);
    });

    /* 指针泛光：跟随鼠标在整块浮层上移动 */
    var glowRaf = 0, glowEvent = null;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        glowEvent = e;
        if (glowRaf) return;
        glowRaf = window.requestAnimationFrame(function () {
          glowRaf = 0;
          var b = panel.getBoundingClientRect();
          panel.style.setProperty("--px", Math.round(glowEvent.clientX - b.left) + "px");
          panel.style.setProperty("--py", Math.round(glowEvent.clientY - b.top) + "px");
        });
      });
    }

    var headTitle = panel.querySelector(".chat-head-text strong");
    var subEl = panel.querySelector(".chat-sub");
    var chip = document.createElement("span");
    chip.className = "chat-admin-chip";
    chip.textContent = "管理员";
    chip.setAttribute("role", "button");
    chip.setAttribute("tabindex", "0");
    chip.title = "点一下退出管理员身份";
    if (headTitle && headTitle.parentNode) {
      var headRow = document.createElement("span");
      headRow.className = "chat-head-row";
      headTitle.parentNode.insertBefore(headRow, headTitle);
      headRow.appendChild(headTitle);
      headRow.appendChild(chip);
    }

    var adminRow = document.createElement("div");
    adminRow.className = "chat-admin";
    adminRow.hidden = true;
    adminRow.innerHTML = '<input type="password" id="chat-admin-token" placeholder="管理员口令" autocomplete="off" spellcheck="false" aria-label="管理员口令">' +
      '<button type="button" class="chat-admin-ok" id="chat-admin-ok">启用</button>' +
      '<button type="button" class="chat-admin-cancel" id="chat-admin-cancel">取消</button>';
    form.insertBefore(adminRow, form.firstChild);
    var adminInput = adminRow.querySelector("#chat-admin-token");

    function applyAdminUI() {
      var on = !!adminToken;
      chip.hidden = !on;
      if (subEl) subEl.textContent = on ? "管理员身份 · 所有人可见" : "所有人可见 · 也能提反馈";
      if (modal) {
        var ms = modal.el.querySelector(".modal-sub");
        if (ms) ms.textContent = on ? "管理员身份 · 所有访客可见" : "公开留言板 · 所有访客可见";
      }
    }

    function verifyAdmin(token, silent) {
      return fetch(API.replace("/api/messages", "/api/session"), { headers: adminHeaders(), cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.admin) { adminToken = token; remember(ADMIN_KEY, token); applyAdminUI(); return true; }
          adminToken = "";
          try { window.localStorage.removeItem(ADMIN_KEY); } catch (e) {}
          applyAdminUI();
          return false;
        })
        .catch(function () { return false; });
    }

    function hideAdminRow() {
      adminRow.hidden = true;
      if (adminInput) adminInput.value = "";
    }

    adminToken = recall(ADMIN_KEY) || adminToken;
    applyAdminUI();
    if (adminToken) verifyAdmin(adminToken, true);

    var titleClicks = 0, titleTimer = null;
    if (headTitle) {
      headTitle.style.cursor = "default";
      headTitle.addEventListener("click", function () {
        titleClicks += 1;
        window.clearTimeout(titleTimer);
        titleTimer = window.setTimeout(function () { titleClicks = 0; }, 2500);
        if (titleClicks >= 5) {
          titleClicks = 0;
          adminRow.hidden = false;
          if (adminInput) { adminInput.value = ""; adminInput.focus(); }
        }
      });
    }
    $("#chat-admin-cancel").addEventListener("click", hideAdminRow);
    $("#chat-admin-ok").addEventListener("click", function () {
      var t = (adminInput.value || "").trim();
      if (!t) { adminInput.focus(); return; }
      adminToken = t;
      verifyAdmin(t, false).then(function (ok) {
        if (ok) {
          hideAdminRow();
          setHint("管理员已启用，可以长按消息右侧的删除按钮", false);
          if (loaded) loadAll();
        } else {
          setHint("口令不对，再试一次", true);
          adminInput.select();
        }
      });
    });
    adminInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); $("#chat-admin-ok").click(); }
    });
    chip.addEventListener("click", function () {
      if (!adminToken) return;
      adminToken = "";
      try { window.localStorage.removeItem(ADMIN_KEY); } catch (e) {}
      applyAdminUI();
      setHint("已退出管理员身份", false);
      if (loaded) loadAll();
    });

    function relTime(ts) {
      var diff = Math.max(0, Date.now() - ts);
      if (diff < 60000) return "刚刚";
      if (diff < 3600000) return Math.floor(diff / 60000) + " 分钟前";
      var d = new Date(ts), now = new Date();
      var hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      if (d.toDateString() === now.toDateString()) return hm;
      if (now - d < 172800000) return "昨天 " + hm;
      return (d.getMonth() + 1) + "-" + d.getDate() + " " + hm;
    }

    function hueOf(text) {
      var h = 0;
      for (var i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
      return h;
    }

    function makeItem(m, pending) {
      var wrap = document.createElement("div");
      wrap.className = "chat-item" + (pending ? " is-pending" : "");
      wrap.dataset.id = m.id || "";

      var av = document.createElement("span");
      av.className = "chat-avatar";
      av.textContent = (m.name || "访").trim().slice(0, 1).toUpperCase();
      var hue = hueOf(m.name || "访客");
      av.style.background = "linear-gradient(160deg, hsl(" + hue + " 62% 56%), hsl(" + ((hue + 24) % 360) + " 58% 44%))";

      var body = document.createElement("div");
      body.className = "chat-body";
      var top = document.createElement("div");
      top.className = "chat-top";
      var nick = document.createElement("span");
      nick.className = "chat-nick";
      nick.textContent = m.name || "访客";
      var time = document.createElement("span");
      time.className = "chat-time";
      time.textContent = relTime(m.at || Date.now());
      top.appendChild(nick);
      if (m.admin) {
        var adm = document.createElement("span");
        adm.className = "chat-tag is-admin";
        adm.textContent = "管理员";
        top.appendChild(adm);
      }
      if (m.kind === "feedback") {
        var tag = document.createElement("span");
        tag.className = "chat-tag";
        tag.textContent = "反馈";
        top.appendChild(tag);
      }
      top.appendChild(time);

      var txt = document.createElement("p");
      txt.className = "chat-text";
      txt.textContent = m.text || "";

      body.appendChild(top);
      body.appendChild(txt);
      wrap.appendChild(av);
      wrap.appendChild(body);

      if (adminToken) {
        wrap.classList.add("has-del");
        var del = document.createElement("button");
        del.type = "button";
        del.className = "chat-del";
        del.setAttribute("aria-label", "删除这条消息");
        del.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.5h15M9.5 6.5V4.8h5v1.7M6.6 6.5l.8 12h9.2l.8-12M10.2 9.7v5.4M13.8 9.7v5.4"/></svg>';
        var asking = false, resetTimer = null;
        del.addEventListener("click", function (e) {
          e.stopPropagation();
          if (!asking) {
            asking = true;
            del.classList.add("is-ask");
            window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(function () {
              asking = false;
              del.classList.remove("is-ask");
            }, 3000);
            return;
          }
          window.clearTimeout(resetTimer);
          var id = m.id;
          if (!id) return;
          del.disabled = true;
          fetch(API + "/" + id, { method: "DELETE", headers: adminHeaders() })
            .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
            .then(function (res) {
              if (!res.ok) {
                del.disabled = false;
                asking = false;
                del.classList.remove("is-ask");
                setHint(res.d.error === "auth_locked" ? "试太多次被锁了，过一会儿再删" : "删不掉，检查管理员口令", true);
                return;
              }
              wrap.remove();
              syncIntro();
              if (!list.querySelector(".chat-item") && empty) empty.hidden = false;
              setHint("已删除这条消息", false);
            })
            .catch(function () {
              del.disabled = false;
              setHint("网络不通，没删掉", true);
            });
        });
        wrap.appendChild(del);
      }
      return wrap;
    }

    function nearBottom() {
      return list.scrollHeight - list.scrollTop - list.clientHeight < 90;
    }

    function scrollDown(force) {
      if (force || nearBottom()) list.scrollTop = list.scrollHeight;
    }

    function markSeen(id) {
      if (!id) return;
      seenId = Math.max(seenId, id);
      remember(SEEN_KEY, String(seenId));
      if (dot) dot.hidden = true;
    }

    function append(m, pending, force) {
      if (empty) empty.hidden = true;
      list.appendChild(makeItem(m, pending));
      if (m.id) lastId = Math.max(lastId, m.id);
      syncIntro();
      scrollDown(force);
    }

    function render(arr) {
      arr.forEach(function (m) { append(m, false); });
      if (arr.length) scrollDown(true);
    }

    function setHint(text, warn) {
      if (!hint) return;
      hint.textContent = text;
      hint.classList.toggle("is-warn", !!warn);
    }

    function loadAll() {
      fetch(API + "?limit=80", { cache: "no-store", headers: adminHeaders() })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || !data.messages) throw new Error("bad");
          list.querySelectorAll(".chat-item").forEach(function (n) { n.remove(); });
          lastId = 0;
          render(data.messages);
          if (!data.messages.length && empty) empty.hidden = false;
          syncIntro();
          loaded = true;
          markSeen(lastId);
          setHint("发送后所有人可见，请勿填写隐私信息", false);
        })
        .catch(function () {
          setHint("聊天服务连不上，稍后自动重试", true);
        });
    }

    function poll() {
      if (!loaded) return;
      fetch(API + "?since=" + lastId + "&limit=100", { cache: "no-store", headers: adminHeaders() })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || !data.messages || !data.messages.length) return;
          var stick = nearBottom();
          data.messages.forEach(function (m) {
            if (list.querySelector('.chat-item[data-id="' + m.id + '"]')) {
              lastId = Math.max(lastId, m.id);
              return;
            }
            append(m, false, stick);
          });
          if (!panel.hidden) markSeen(lastId);
        })
        .catch(function () {});
    }

    /* 关闭状态下的新消息提醒（页面可见时每 35 秒看一眼） */
    function checkUnread() {
      if (!panel.hidden) return;
      fetch(API + "?since=" + seenId + "&limit=1", { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data && data.messages && data.messages.length && dot) dot.hidden = false;
        })
        .catch(function () {});
    }
    function startIdle() {
      if (idleTimer) return;
      idleTimer = window.setInterval(function () {
        if (document.visibilityState === "visible") checkUnread();
      }, 35000);
    }

    var modal = null;
    function ensureModal() {
      if (modal || !window.Modal) return modal;
      modal = window.Modal.create({
        cls: "modal-chat",
        title: "大家聊",
        sub: "公开留言板 · 所有访客可见",
        icon: '<svg viewBox="0 0 24 24"><path d="M20.5 12.2c0 3.9-3.8 7-8.5 7-1 0-2-.14-2.9-.4L4 20.5l1.3-3.4c-1.1-1.2-1.8-2.9-1.8-4.9 0-3.9 3.8-7 8.5-7s8.5 3.1 8.5 7z"/><path d="M8.6 12.2h.01M12 12.2h.01M15.4 12.2h.01"/></svg>',
        onClose: function () { afterClose(); }
      });
      if (!modal) return null;
      var mTitle = modal.el.querySelector(".modal-title");
      if (mTitle) {
        mTitle.style.cursor = "default";
        var mClicks = 0, mTimer = null;
        mTitle.addEventListener("click", function () {
          mClicks += 1;
          window.clearTimeout(mTimer);
          mTimer = window.setTimeout(function () { mClicks = 0; }, 2500);
          if (mClicks >= 5) {
            mClicks = 0;
            adminRow.hidden = false;
            if (adminInput) { adminInput.value = ""; adminInput.focus(); }
          }
        });
      }
      panel.hidden = false;
      panel.classList.add("in-modal");
      modal.body.appendChild(panel);
      return modal;
    }

    function afterClose() {
      launcher.setAttribute("aria-expanded", "false");
      if (timer) { clearInterval(timer); timer = null; }
      markSeen(lastId);
      window.setTimeout(function () { try { launcher.focus(); } catch (e) {} }, 60);
    }

    function open() {
      var m = ensureModal();
      if (m) m.open(); else panel.hidden = false;
      launcher.setAttribute("aria-expanded", "true");
      if (dot) dot.hidden = true;
      if (!loaded) loadAll();
      else if (lastId > seenId) markSeen(lastId);
      if (!timer) timer = setInterval(poll, 5000);
      window.setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 160);
    }

    function close() {
      if (modal) { modal.close(); return; }
      afterClose();
      panel.hidden = true;
    }

    launcher.addEventListener("click", function () {
      if (modal ? modal.isOpen() : !panel.hidden) close(); else open();
    });
    var closeBtn = $("#chat-close");
    if (closeBtn) closeBtn.addEventListener("click", close);

    document.querySelectorAll(".chat-kind").forEach(function (btn) {
      btn.addEventListener("click", function () {
        kind = btn.dataset.kind === "feedback" ? "feedback" : "chat";
        document.querySelectorAll(".chat-kind").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-checked", on ? "true" : "false");
        });
        input.placeholder = kind === "feedback" ? "说说哪里不好用、想要什么功能…" : "说点什么…";
        input.focus();
      });
    });

    function autoGrow() {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 148) + "px";
    }
    input.addEventListener("input", function () {
      autoGrow();
      if (counter) counter.textContent = input.value.length + "/" + input.maxLength;
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true }));
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;
      var text = input.value.trim();
      if (text.length < 2) { setHint("至少写两个字再发吧", true); return; }
      busy = true;
      sendBtn.disabled = true;
      var pending = { id: "", name: nameInput.value.trim() || "访客", text: text, kind: kind, at: Date.now() };
      var optimistic = makeItem(pending, true);
      optimistic.dataset.pending = "1";
      if (empty) empty.hidden = true;
      list.appendChild(optimistic);
      scrollDown(true);

      fetch(API, {
        method: "POST",
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ name: pending.name, text: text, kind: kind })
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, status: r.status, data: d }; }); })
        .then(function (res) {
          if (!res.ok || !res.data.message) {
            optimistic.remove();
            if (res.status === 429) setHint("发得有点快，等几秒再试", true);
            else if (res.data.error === "duplicate") setHint("刚发过一样的，换个说法吧", true);
            else setHint("没发出去，检查网络后再试", true);
            return;
          }
          var m = res.data.message;
          optimistic.remove();
          if (!list.querySelector('.chat-item[data-id="' + m.id + '"]')) append(m, false, true);
          markSeen(m.id);
          sendBtn.classList.remove("is-sent");
          void sendBtn.offsetWidth;
          sendBtn.classList.add("is-sent");
          input.value = "";
          autoGrow();
          if (counter) counter.textContent = "0/" + input.maxLength;
          setHint("发送后所有人可见，请勿填写隐私信息", false);
        })
        .catch(function () {
          optimistic.remove();
          setHint("没发出去，检查网络后再试", true);
        })
        .then(function () {
          busy = false;
          sendBtn.disabled = false;
          input.focus();
        });
    });

    startIdle();
    checkUnread();
  }

  /* ---------- 启动 ---------- */
  renderRelease();
  renderTimeline();
  bindCopy();
  bindTheme();
  bindMockTilt();
  bindCardTilt();
  bindToTop();
  bindFaq();
  bindNavState();
  bindNavSpy();
  bindSpotlight();
  bindMagnet();
  bindChat();
  bindReveal();      // 放在渲染之后，保证动态生成的元素也有动效
  $("#year").textContent = new Date().getFullYear();
})();

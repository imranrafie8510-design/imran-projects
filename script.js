// ============ تنظیمات ============
var API_KEY = "کلید-API-خودت-را-اینجا-بگذار"; // از console.anthropic.com
var MODEL = "claude-sonnet-5-5";
// =================================

(function () {
  var D = document,
    $ = function (i) {
      return D.getElementById(i);
    },
    root = D.documentElement;
  root.classList.add("js");
  root.dataset.theme = matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
  $("theme").onclick = function () {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  };
  $("burger").onclick = function () {
    $("menu").classList.toggle("open");
  };
  $("menu").onclick = function () {
    $("menu").classList.remove("open");
  };
  var g = $("glow"),
    pr = $("prog");
  addEventListener("pointermove", function (e) {
    g.style.setProperty("--x", e.clientX + "px");
    g.style.setProperty("--y", e.clientY + "px");
  });
  addEventListener(
    "scroll",
    function () {
      var h = D.body.scrollHeight - innerHeight;
      pr.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
    },
    { passive: true },
  );

  // متن تایپ‌شونده
  var roles = [
      "توسعه‌دهنده فول‌استک",
      "طراح UI/UX",
      "مهندس هوش مصنوعی",
      "سازنده‌ی برند",
    ],
    ri = 0,
    ci = 0,
    del = false,
    rt = $("role");
  (function tick() {
    var w = roles[ri];
    ci += del ? -1 : 1;
    rt.textContent = w.slice(0, ci);
    var t = del ? 40 : 90;
    if (!del && ci === w.length) {
      del = true;
      t = 1400;
    } else if (del && ci === 0) {
      del = false;
      ri = (ri + 1) % roles.length;
      t = 300;
    }
    setTimeout(tick, t);
  })();

  // شمارنده‌ها و ظاهر شدن بخش‌ها
  function count(el) {
    var t = +el.dataset.n,
      s = 0,
      i = setInterval(function () {
        s += Math.ceil(t / 30);
        if (s >= t) {
          s = t;
          clearInterval(i);
        }
        el.textContent = s + (t >= 40 && t !== 99 ? "+" : "");
      }, 35);
  }
  D.querySelectorAll(".stat b").forEach(count);
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          e.target.querySelectorAll(".fill").forEach(function (f) {
            f.style.width = f.dataset.w + "%";
          });
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  D.querySelectorAll(".rv").forEach(function (el) {
    io.observe(el);
  });

  // افکت سه‌بعدی کارت‌ها
  D.querySelectorAll(".card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty(
        "--ry",
        ((e.clientX - r.left) / r.width - 0.5) * 8 + "deg",
      );
      c.style.setProperty(
        "--rx",
        -((e.clientY - r.top) / r.height - 0.5) * 8 + "deg",
      );
    });
    c.addEventListener("pointerleave", function () {
      c.style.setProperty("--rx", "0deg");
      c.style.setProperty("--ry", "0deg");
    });
  });

  // ذرات پس‌زمینه
  var cv = $("bg"),
    cx = cv.getContext("2d"),
    P = [],
    W,
    H;
  function rs() {
    W = cv.width = innerWidth;
    H = cv.height = innerHeight;
    P = [];
    for (var i = 0; i < Math.min(60, W / 18); i++)
      P.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      });
  }
  rs();
  addEventListener("resize", rs);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    (function draw() {
      cx.clearRect(0, 0, W, H);
      var col =
        getComputedStyle(root).getPropertyValue("--a").trim() || "#5EEAD4";
      cx.fillStyle = col;
      cx.strokeStyle = col;
      P.forEach(function (p, i) {
        p.x = (p.x + p.vx + W) % W;
        p.y = (p.y + p.vy + H) % H;
        cx.globalAlpha = 0.5;
        cx.beginPath();
        cx.arc(p.x, p.y, 1.6, 0, 6.3);
        cx.fill();
        for (var j = i + 1; j < P.length; j++) {
          var d = Math.hypot(p.x - P[j].x, p.y - P[j].y);
          if (d < 120) {
            cx.globalAlpha = (1 - d / 120) * 0.18;
            cx.beginPath();
            cx.moveTo(p.x, p.y);
            cx.lineTo(P[j].x, P[j].y);
            cx.stroke();
          }
        }
      });
      requestAnimationFrame(draw);
    })();

  // فرم تماس
  $("cf").onsubmit = function (e) {
    e.preventDefault();
    location.href =
      "mailto:emran@example.com?subject=" +
      encodeURIComponent("پیام از " + $("cn").value) +
      "&body=" +
      encodeURIComponent($("cm").value);
  };

  // ============ هوش مصنوعی واقعی ============
  function el(t, c, x) {
    var n = D.createElement(t);
    if (c) n.className = c;
    if (x != null) n.textContent = x;
    return n;
  }
  function noKey() {
    return !API_KEY || API_KEY.indexOf("کلید") === 0;
  }

  async function claude(system, messages, maxTokens) {
    if (noKey()) throw new Error("NOKEY");
    var c = new AbortController(),
      t = setTimeout(function () {
        c.abort();
      }, 45000);
    try {
      var r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: c.signal,
        headers: {
          "content-type": "application/json",
          "x-api-key": API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: maxTokens,
          system: system,
          messages: messages,
        }),
      });
      var d = await r.json().catch(function () {
        return {};
      });
      if (!r.ok) {
        var m = new Error((d.error && d.error.message) || "HTTP " + r.status);
        m.status = r.status;
        throw m;
      }
      return d.content
        .filter(function (b) {
          return b.type === "text";
        })
        .map(function (b) {
          return b.text;
        })
        .join("")
        .trim();
    } finally {
      clearTimeout(t);
    }
  }
  function errText(e) {
    if (e.message === "NOKEY")
      return "ابتدا کلید API را در بالای فایل script.js بگذارید.";
    if (e.status === 401) return "کلید API اشتباه است.";
    if (e.status === 429) return "تعداد درخواست‌ها زیاد است. کمی صبر کنید.";
    if (e.status === 400 && /credit/i.test(e.message))
      return "اعتبار حساب API تمام شده است.";
    if (e.name === "AbortError") return "پاسخ دیر شد. دوباره تلاش کنید.";
    return "خطا در ارتباط. اینترنت و کلید را بررسی کنید.";
  }

  // دستیار گفتگو
  var SYS =
    "You are the AI assistant on the portfolio website of Emran (عمران), a developer and digital product designer with about 6 years of experience and 40 projects. Services: UI/UX design, React/Next.js front-end, backend and APIs, AI integration, branding and logo design. Contact: emran@example.com. Reply in the same language as the visitor (usually Persian), warm and professional, at most 4 short sentences. If you are unsure about something concerning Emran, say so honestly and suggest emailing him. Never invent prices or deadlines.";
  var log = $("log"),
    q = $("q"),
    go = $("go"),
    hist = [],
    busy = false;
  function add(c, t) {
    var d = el("div", "msg " + c, t);
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  async function ask(t) {
    t = (t || "").trim().slice(0, 1000);
    if (!t || busy) return;
    busy = true;
    go.disabled = true;
    q.value = "";
    add("me", t);
    var o = add("bot", "…");
    hist.push({ role: "user", content: t });
    try {
      var text = await claude(SYS, hist.slice(-8), 400);
      o.textContent = text;
      hist.push({ role: "assistant", content: text });
    } catch (e) {
      hist.pop();
      o.textContent = errText(e);
    }
    log.scrollTop = log.scrollHeight;
    busy = false;
    go.disabled = false;
    q.focus();
  }
  go.onclick = function () {
    ask(q.value);
  };
  q.onkeydown = function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      ask(q.value);
    }
  };
  D.querySelectorAll(".sg").forEach(function (b) {
    b.onclick = function () {
      ask(b.textContent);
    };
  });

  // طراح پروژه با AI
  var PLAN_SYS =
    "You are a senior product consultant. Return ONLY valid JSON, no markdown, with keys: title (string), summary (string, 1-2 sentences), features (array of 5 short strings), stack (array of 4-5 technologies), phases (array of 3-4 objects {name:string, weeks:number}), notes (string). Write all text values in Persian.";
  D.querySelectorAll(".ex").forEach(function (b) {
    b.onclick = function () {
      $("idea").value = b.textContent;
    };
  });
  function row(t, body) {
    var d = el("div", "pr");
    d.appendChild(el("h4", "", t));
    if (Array.isArray(body)) {
      var u = el("ul");
      body.forEach(function (x) {
        u.appendChild(el("li", "", String(x)));
      });
      d.appendChild(u);
    } else d.appendChild(el("p", "", String(body)));
    return d;
  }
  function parseJSON(s) {
    s = s.replace(/```json|```/g, "");
    var a = s.indexOf("{"),
      b = s.lastIndexOf("}");
    return JSON.parse(s.slice(a, b + 1));
  }
  $("planGo").onclick = async function () {
    var idea = $("idea").value.trim().slice(0, 500),
      out = $("plan"),
      b = this;
    if (!idea) {
      $("idea").focus();
      return;
    }
    b.disabled = true;
    out.replaceChildren(el("p", "sub", "در حال ساخت طرح…"));
    try {
      var r = parseJSON(
          await claude(
            PLAN_SYS,
            [{ role: "user", content: "Project idea: " + idea }],
            900,
          ),
        ),
        tot = 0;
      out.replaceChildren(
        row(r.title || "طرح پروژه", r.summary || ""),
        row("ویژگی‌های پیشنهادی", r.features || []),
        row("تکنولوژی", (r.stack || []).join("، ")),
      );
      var ph = el("div", "pr");
      ph.appendChild(el("h4", "", "زمان‌بندی"));
      (r.phases || []).forEach(function (p) {
        tot += +p.weeks || 0;
        var d = el("div");
        d.appendChild(el("p", "", p.name + " (" + p.weeks + " هفته)"));
        var bar = el("div", "ph");
        bar.style.width = Math.min(100, (+p.weeks || 1) * 14) + "%";
        d.appendChild(bar);
        ph.appendChild(d);
      });
      ph.appendChild(el("p", "", "جمع: حدود " + tot + " هفته"));
      out.appendChild(ph);
      if (r.notes) out.appendChild(row("نکته", r.notes));
    } catch (e) {
      out.replaceChildren(
        el(
          "p",
          "sub",
          e instanceof SyntaxError
            ? "پاسخ نامعتبر بود. دوباره تلاش کنید."
            : errText(e),
        ),
      );
    }
    b.disabled = false;
  };
})();

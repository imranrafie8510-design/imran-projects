const express = require("express");
const path = require("path");

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.MODEL || "claude-sonnet-5-5";
const PORT = process.env.PORT || 3000;
if (!KEY) {
  console.error("ANTHROPIC_API_KEY در فایل .env تنظیم نشده است.");
  process.exit(1);
}

const SYS =
  "You are the AI assistant on the portfolio website of Emran (عمران), a developer and digital product designer with about 6 years of experience and 40 projects. Services: UI/UX design, React/Next.js front-end, backend and APIs, AI integration, branding and logo design. Contact: emran@example.com. Reply in the same language as the visitor (usually Persian), warm and professional, at most 4 short sentences. If you are unsure about something concerning Emran, say so honestly and suggest emailing him. Never invent prices or deadlines.";

const PLAN_SYS =
  "You are a senior product consultant. Return ONLY valid JSON, no markdown, with keys: title (string), summary (string, 1-2 sentences), features (array of 5 short strings), stack (array of 4-5 technologies), phases (array of 3-4 objects {name:string, weeks:number}), notes (string). Write all text values in Persian.";

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

// محدودیت: ۱۲ درخواست در دقیقه برای هر IP
const hits = new Map();
function limiter(req, res, next) {
  const now = Date.now();
  const arr = (hits.get(req.ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(req.ip, arr);
  if (arr.length > 12)
    return res
      .status(429)
      .json({ error: "تعداد درخواست‌ها زیاد است. کمی صبر کنید." });
  next();
}
setInterval(() => {
  const n = Date.now();
  for (const [ip, a] of hits)
    if (!a.some((t) => n - t < 60000)) hits.delete(ip);
}, 120000);

async function askClaude(system, messages, maxTokens) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 40000);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: maxTokens,
        system,
        messages,
      }),
    });
    if (!r.ok)
      throw new Error(
        "upstream " + r.status + " " + (await r.text()).slice(0, 200),
      );
    const d = await r.json();
    return d.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
  } finally {
    clearTimeout(timer);
  }
}

app.post("/api/chat", limiter, async (req, res) => {
  try {
    let msgs = Array.isArray(req.body.messages) ? req.body.messages : [];
    msgs = msgs
      .slice(-8)
      .filter(
        (m) =>
          m &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim(),
      )
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    if (!msgs.length || msgs[msgs.length - 1].role !== "user")
      return res.status(400).json({ error: "پیام نامعتبر است." });
    const reply = await askClaude(SYS, msgs, 400);
    res.json({ reply });
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: "پاسخ‌دهی ممکن نیست." });
  }
});

app.post("/api/plan", limiter, async (req, res) => {
  try {
    const idea =
      typeof req.body.idea === "string"
        ? req.body.idea.trim().slice(0, 500)
        : "";
    if (!idea) return res.status(400).json({ error: "ایده را بنویسید." });
    let text = await askClaude(
      PLAN_SYS,
      [{ role: "user", content: "Project idea: " + idea }],
      900,
    );
    text = text
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/, "")
      .trim();
    res.json(JSON.parse(text));
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: "ساخت طرح ممکن نیست." });
  }
});

app.listen(PORT, () => console.log("http://localhost:" + PORT));

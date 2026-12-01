// Shared data API for The Community Library hub.
// Data lives in Netlify Blobs (built in, no database to set up).
// There is no login: anyone with the website link can use it, so only share the link with your team.
// Used only to sign the messages sent to your Google Sheet script (keep it the same as KEY in google-sheet-script.gs).
const SHEET_KEY = "tclsupport";
// Paste your Google Apps Script web app URL here (see README) to enable "Send to Google Sheet".
const SHEET_URL = "https://script.google.com/macros/s/AKfycbwdlfal9gouO_9Npnr2M8Gw8ZqR8drORa_Q5O1KUEdJ-0N6lbZO2_75thAVtZGL9A6twA/exec";
import { getStore } from "@netlify/blobs";

const COLLECTIONS = ["ev", "plan", "pmeta", "vol", "notice", "lists", "noshows"]; // sign-in events, calendar, month meta, volunteer logs, PR notice board, checker lists, no-show list
const validId = (s) => typeof s === "string" && /^[A-Za-z0-9_-]{1,60}$/.test(s);
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export default async (req) => {

  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, "") || "/";
  const store = getStore({ name: "library", consistency: "strong" });

  const list = async (c) => {
    const { blobs } = await store.list({ prefix: c + "/" });
    const all = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
    return all.filter(Boolean);
  };

  try {
    if (path === "/login") return json({ ok: true });

    if (path === "/all" && req.method === "GET") {
      const [plan, pmeta, vol, ev, notice, lists, noshows] = await Promise.all(["plan", "pmeta", "vol", "ev", "notice", "lists", "noshows"].map(list));
      return json({
        plan, pmeta, vol, notice, lists, noshows,
        ev: ev.map((e) => ({ id: e.id, updated: e.updated || 0, date: e.date || "" })),
      });
    }

    if (path === "/ev" && req.method === "GET") {
      const ids = (url.searchParams.get("ids") || "").split(",").filter(validId).slice(0, 40);
      const recs = await Promise.all(ids.map((id) => store.get("ev/" + id, { type: "json" })));
      return json(recs.filter(Boolean));
    }

    if (path === "/sheet" && req.method === "POST") {
      if (!SHEET_URL) return json({ ok: false, error: "Google Sheet isn’t connected yet (SHEET_URL is empty in api.mjs)" });
      const b = await req.json();
      const r = await fetch(SHEET_URL, {
        method: "POST",
        headers: { "content-type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ ...b, key: SHEET_KEY }),
        redirect: "follow",
      });
      const t = await r.text();
      try { return json(JSON.parse(t)); }
      catch { return json({ ok: false, error: "Google sent an unexpected reply – check the script is deployed with access set to Anyone" }); }
    }

    if (req.method === "POST" && (path === "/put" || path === "/del")) {
      const b = await req.json();
      if (!COLLECTIONS.includes(b.c)) return json({ error: "bad collection" }, 400);
      if (path === "/put") {
        if (!b.o || !validId(b.o.id)) return json({ error: "bad id" }, 400);
        await store.setJSON(b.c + "/" + b.o.id, b.o);
      } else {
        if (!validId(b.id)) return json({ error: "bad id" }, 400);
        await store.delete(b.c + "/" + b.id);
      }
      return json({ ok: true });
    }
  } catch (e) {
    return json({ error: String((e && e.message) || e) }, 500);
  }
  return json({ error: "not found" }, 404);
};

export const config = { path: "/api/*" };

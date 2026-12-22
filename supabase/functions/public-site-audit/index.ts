import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json" } });
const privateHost = (host: string) => /^(localhost|.*\.localhost|.*\.local)$/i.test(host) || /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) || host === "::1";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST required" }, 405);
  try {
    const auth = req.headers.get("Authorization") ?? "";
    if (!auth.startsWith("Bearer ")) return json({ error: "Admin sign-in required." }, 401);
    const base = Deno.env.get("SUPABASE_URL")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(base, service);
    const { data: authData } = await admin.auth.getUser(auth.slice(7));
    if (!authData.user) return json({ error: "Session expired. Sign in again." }, 401);
    const { data: roles, error: roleError } = await admin.from("user_roles").select("role").eq("user_id", authData.user.id);
    if (roleError) throw roleError;
    if (!roles?.some((row) => row.role === "admin")) return json({ error: "Admin access required." }, 403);

    const body = await req.json();
    let target = String(body.url ?? "").trim();
    if (!/^https?:\/\//i.test(target)) target = "https://" + target;
    let start: URL;
    try { start = new URL(target); } catch { return json({ error: "Enter a valid public website URL." }, 400); }
    if (!["http:", "https:"].includes(start.protocol) || privateHost(start.hostname)) return json({ error: "Only public websites can be audited." }, 400);
    const origin = start.origin;
    const queue = [start.href];
    const seen = new Set<string>();
    const pages: any[] = [];
    const findings: any[] = [];
    const add = (id: string, severity: string, title: string, fix: string, url: string) => findings.push({ id, severity, title, fix, url });
    while (queue.length && pages.length < 10) {
      const next = queue.shift()!;
      if (seen.has(next)) continue;
      seen.add(next);
      try {
        const response = await fetch(next, { headers: { "User-Agent": "CrazySEOAuditBot/1.0 (+https://crazyseoteam.in)" }, redirect: "follow", signal: AbortSignal.timeout(10000) });
        const final = new URL(response.url);
        if (final.origin !== origin || !response.ok) { pages.push({ url: next, status: response.status, title: "", description: "", h1: [], words: 0, images: 0, missingAlt: 0, links: 0 }); continue; }
        const html = (await response.text()).slice(0, 1_500_000);
        const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, "").trim() ?? "";
        const description = html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)/i)?.[1] ?? html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']description/i)?.[1] ?? "";
        const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean);
        const imageTags = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
        const missingAlt = imageTags.filter(tag => !/\balt\s*=/i.test(tag)).length;
        const linkTags = [...html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>/gi)];
        const internal = linkTags.map(m => { try { return new URL(m[1], final).href; } catch { return ""; } }).filter(u => u.startsWith(origin));
        const textContent = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ");
        const words = textContent.trim().split(/\s+/).filter(Boolean).length;
        const page = { url: final.href, status: response.status, title, description, h1, words, images: imageTags.length, missingAlt, links: internal.length };
        pages.push(page);
        if (!title) add("title_missing", "high", "Missing title tag", "Add a unique, descriptive title tag to this page.", final.href);
        else if (title.length < 30 || title.length > 60) add("title_length", "medium", "Title length needs review", "Aim for a concise title, commonly around 30–60 characters.", final.href);
        if (!description) add("description_missing", "high", "Missing meta description", "Write a unique summary that explains the page and encourages relevant clicks.", final.href);
        if (h1.length === 0) add("h1_missing", "high", "Missing H1 heading", "Add one clear main heading that describes the page topic.", final.href);
        if (h1.length > 1) add("h1_multiple", "medium", "Multiple H1 headings", "Review heading hierarchy and keep one primary H1 where practical.", final.href);
        if (missingAlt) add("image_alt", "medium", "Images missing alt text", `Add meaningful alt text to ${missingAlt} image(s) on this page.`, final.href);
        if (words < 250) add("thin_content", "low", "Limited visible page text", "Review whether the page answers its search intent with sufficient original, useful content.", final.href);
        for (const u of internal) if (!seen.has(u) && queue.length < 30 && pages.length + queue.length < 10) queue.push(u);
      } catch { pages.push({ url: next, status: 0, title: "", description: "", h1: [], words: 0, images: 0, missingAlt: 0, links: 0 }); }
    }
    const unique = new Map<string, any>();
    findings.forEach(f => unique.set(f.id + "|" + f.url, f));
    const results = [...unique.values()];
    const score = Math.max(0, Math.min(100, 100 - results.reduce((n, f) => n + (f.severity === "high" ? 12 : f.severity === "medium" ? 6 : 3), 0)));
    return json({ ok: true, domain: start.hostname, auditedAt: new Date().toISOString(), score, pagesRead: pages.length, findings: results, pages, notice: "This is an on-page technical/content sample audit. It does not measure Google rankings, backlinks, traffic, real-user Core Web Vitals or keyword volume." });
  } catch (error) { return json({ error: error instanceof Error ? error.message : "Audit failed." }, 500); }
});

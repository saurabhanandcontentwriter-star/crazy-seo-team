import dns from "node:dns/promises";
import net from "node:net";

const blocked = (ip) => {
  if (net.isIPv4(ip)) {
    const p = ip.split(".").map(Number);
    return p[0] === 0 || p[0] === 10 || p[0] === 127 || p[0] === 169 && p[1] === 254 ||
      p[0] === 172 && p[1] >= 16 && p[1] <= 31 || p[0] === 192 && p[1] === 168 ||
      p[0] >= 224;
  }
  if (net.isIPv6(ip)) return ip === "::1" || ip === "::" || /^f[cd]/i.test(ip) || /^fe[89ab]/i.test(ip) || ip.startsWith("::ffff:");
  return true;
};
const json = (res, status, body) => res.status(status).setHeader("Cache-Control", "no-store").json(body);

export default async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "POST required." });
  try {
    let raw = String(req.body?.url || "").trim();
    if (!raw) return json(res, 400, { error: "Enter a website URL." });
    if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
    let start;
    try { start = new URL(raw); } catch { return json(res, 400, { error: "Enter a valid public website URL." }); }
    if (!["http:", "https:"].includes(start.protocol) || start.username || start.password ||
      /^(localhost|.*\.localhost|.*\.local)$/i.test(start.hostname)) return json(res, 400, { error: "Only public websites can be audited." });
    const addresses = await dns.lookup(start.hostname, { all: true });
    if (!addresses.length || addresses.some(a => blocked(a.address))) return json(res, 400, { error: "Private and internal network hosts cannot be audited." });

    const origin = start.origin, queue = [start.href], seen = new Set(), pages = [], findings = [];
    const add = (id, severity, title, fix, url) => findings.push({ id, severity, title, fix, url });
    while (queue.length && pages.length < 10) {
      const next = queue.shift();
      if (seen.has(next)) continue;
      seen.add(next);
      try {
        const response = await fetch(next, { headers: { "User-Agent": "CrazySEOAuditBot/1.0 (+https://crazyseoteam.in)" }, redirect: "manual", signal: AbortSignal.timeout(10000) });
        if ([301,302,303,307,308].includes(response.status)) {
          const loc = response.headers.get("location");
          if (loc) { const dest = new URL(loc, next); if (dest.origin === origin && !seen.has(dest.href)) queue.push(dest.href); }
          pages.push({ url: next, status: response.status, title: "", description: "", h1: [], words: 0, images: 0, missingAlt: 0, links: 0 });
          continue;
        }
        if (!response.ok || !/^text\/html/i.test(response.headers.get("content-type") || "")) {
          pages.push({ url: next, status: response.status, title: "", description: "", h1: [], words: 0, images: 0, missingAlt: 0, links: 0 });
          continue;
        }
        const html = (await response.text()).slice(0, 1500000);
        const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, "").trim() || "";
        const description = html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)/i)?.[1] || html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']description/i)?.[1] || "";
        const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean);
        const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
        const missingAlt = imgs.filter(t => !/\balt\s*=/i.test(t)).length;
        const links = [...html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>/gi)].map(m => { try { return new URL(m[1], next).href; } catch { return ""; } }).filter(u => u.startsWith(origin));
        const plain = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ");
        const words = plain.trim().split(/\s+/).filter(Boolean).length;
        pages.push({ url: next, status: response.status, title, description, h1, words, images: imgs.length, missingAlt, links: links.length });
        if (!title) add("title_missing", "high", "Missing title tag", "Add a unique, descriptive title tag.", next);
        else if (title.length < 30 || title.length > 60) add("title_length", "medium", "Title length needs review", "Review the title; a concise title around 30–60 characters is a useful guideline.", next);
        if (!description) add("description_missing", "high", "Missing meta description", "Write a unique description that summarizes the page.", next);
        if (!h1.length) add("h1_missing", "high", "Missing H1 heading", "Add a clear main heading describing the page topic.", next);
        if (h1.length > 1) add("h1_multiple", "medium", "Multiple H1 headings", "Review the heading hierarchy and use one primary H1 where practical.", next);
        if (missingAlt) add("image_alt", "medium", "Images missing alt text", "Add meaningful alt text to " + missingAlt + " image(s).", next);
        if (words < 250) add("thin_content", "low", "Limited visible page text", "Check whether the page sufficiently answers its search intent with useful original content.", next);
        for (const link of links) if (!seen.has(link) && queue.length + pages.length < 10) queue.push(link);
      } catch {
        pages.push({ url: next, status: 0, title: "", description: "", h1: [], words: 0, images: 0, missingAlt: 0, links: 0 });
      }
    }
    let performance = null;
    let performanceNotice = "";
    try {
      const psiUrl = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=" + encodeURIComponent(start.href) + "&strategy=mobile&category=performance&category=accessibility&category=best-practices&category=seo";
      const psiResponse = await fetch(psiUrl, { signal: AbortSignal.timeout(25000) });
      if (psiResponse.ok) {
        const psi = await psiResponse.json();
        const audits = psi.lighthouseResult?.audits || {};
        const scoreOf = (key) => {
          const value = psi.lighthouseResult?.categories?.[key]?.score;
          return typeof value === "number" ? Math.round(value * 100) : null;
        };
        const metric = (key) => {
          const a = audits[key];
          return a ? { value: a.displayValue || null, score: a.score ?? null } : null;
        };
        performance = {
          strategy: "mobile",
          performanceScore: scoreOf("performance"),
          accessibilityScore: scoreOf("accessibility"),
          bestPracticesScore: scoreOf("best-practices"),
          seoScore: scoreOf("seo"),
          lcp: metric("largest-contentful-paint"),
          inp: metric("interaction-to-next-paint") || metric("experimental-interaction-to-next-paint"),
          cls: metric("cumulative-layout-shift"),
          fcp: metric("first-contentful-paint"),
          tbt: metric("total-blocking-time"),
          source: "Google PageSpeed Insights Lighthouse lab data"
        };
      } else {
        performanceNotice = "Google PageSpeed Insights did not return a result (HTTP " + psiResponse.status + ").";
      }
    } catch {
      performanceNotice = "Google PageSpeed Insights could not be reached. Retry the audit later.";
    }
    const unique = [...new Map(findings.map(f => [f.id + "|" + f.url, f])).values()];
    const score = Math.max(0, Math.min(100, 100 - unique.reduce((n, f) => n + (f.severity === "high" ? 12 : f.severity === "medium" ? 6 : 3), 0)));
    return json(res, 200, { ok: true, domain: start.hostname, auditedAt: new Date().toISOString(), score, pagesRead: pages.length, findings: unique, pages, performance, performanceNotice, notice: "Sample on-page technical/content audit only. It does not measure Google rankings, backlinks, traffic, real-user Core Web Vitals (the included PageSpeed results are Lighthouse lab data) or keyword volume." });
  } catch (error) {
    return json(res, 502, { error: error instanceof Error ? error.message : "Could not fetch the website. Please try again." });
  }
};

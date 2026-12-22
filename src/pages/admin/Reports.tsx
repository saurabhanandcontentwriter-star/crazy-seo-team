import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, Loader2, FileDown, Globe, AlertTriangle, CheckCircle2, ExternalLink, BrainCircuit, Bot, Target, Gauge, FileText, WandSparkles, Copy, Sparkles, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

type Finding = { id: string; severity: "high" | "medium" | "low"; title: string; fix: string; url: string };
type Page = { url: string; status: number; title: string; description: string; h1: string[]; words: number; images: number; missingAlt: number; links: number };
type Performance = { strategy: string; performanceScore: number | null; accessibilityScore: number | null; bestPracticesScore: number | null; seoScore: number | null; lcp: { value: string | null; score: number | null } | null; inp: { value: string | null; score: number | null } | null; cls: { value: string | null; score: number | null } | null; fcp: { value: string | null; score: number | null } | null; tbt: { value: string | null; score: number | null } | null; source: string };
type Audit = { domain: string; auditedAt: string; score: number; pagesRead: number; findings: Finding[]; pages: Page[]; performance: Performance | null; performanceNotice?: string; notice: string };

export default function Reports() {
  const [url, setUrl] = useState("");
  const [audit, setAudit] = useState<Audit | null>(null);
  const [busy, setBusy] = useState(false);
  const [briefTopic, setBriefTopic] = useState("");
  const [briefKeyword, setBriefKeyword] = useState("");
  const [brief, setBrief] = useState("");
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [selectedSignature, setSelectedSignature] = useState<string | null>(null);

  const runAudit = async () => {
    const value = url.trim();
    if (!value) { toast.error("Website URL enter karein."); return; }
    setBusy(true); setAudit(null);
    try {
      const response = await fetch("/api/site-audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: value }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.ok) throw new Error(data?.error || `Audit request failed (${response.status}).`);
      setAudit(data as Audit);
      toast.success("Website audit complete");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Audit failed";
      toast.error(message);
    } finally { setBusy(false); }
  };

  const exportCsv = () => {
    if (!audit) return;
    const rows = [["Severity", "Issue", "Page URL", "Recommended fix"], ...audit.findings.map(f => [f.severity, f.title, f.url, f.fix])];
    const csv = rows.map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = audit.domain + "-seo-audit.csv"; link.click(); URL.revokeObjectURL(link.href);
  };

  const exportPdf = async () => {
    if (!audit) { toast.error("Run a website audit before exporting the PDF."); return; }
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
      const doc = new jsPDF();
      doc.setFontSize(20); doc.text("Website SEO & AI Intelligence Report", 14, 20);
      doc.setFontSize(11); doc.text("Domain: " + audit.domain, 14, 30);
      doc.text("Audit date: " + new Date(audit.auditedAt).toLocaleString(), 14, 37);
      doc.text("On-page SEO score: " + audit.score + "/100", 14, 44);
      doc.text("Pages checked: " + audit.pagesRead, 14, 51);
      autoTable(doc, { startY: 60, head: [["Severity", "Issue", "Page", "Recommended fix"]], body: audit.findings.length ? audit.findings.map(f => [f.severity.toUpperCase(), f.title, f.url, f.fix]) : [["—", "No issues detected in this sample", "—", "Continue monitoring and validate with Search Console."]], styles: { fontSize: 8, cellWidth: "wrap" }, columnStyles: { 0: { cellWidth: 20 }, 1: { cellWidth: 38 }, 2: { cellWidth: 52 }, 3: { cellWidth: 70 } } });
      let y = (doc as any).lastAutoTable.finalY + 12;
      autoTable(doc, { startY: y, head: [["Page", "HTTP", "Title", "Words", "Images missing alt"]], body: audit.pages.map(p => [p.url, p.status || "Failed", p.title || "Missing", p.words, p.missingAlt]), styles: { fontSize: 7 } });
      y = (doc as any).lastAutoTable.finalY + 12;
      doc.setFontSize(14); doc.text("Google PageSpeed Insights — Mobile Lab Data", 14, y);
      autoTable(doc, { startY: y + 5, head: [["Metric", "Result"]], body: audit.performance ? [
        ["Performance score", audit.performance.performanceScore ?? "Unavailable"],
        ["Accessibility score", audit.performance.accessibilityScore ?? "Unavailable"],
        ["Best practices score", audit.performance.bestPracticesScore ?? "Unavailable"],
        ["Lighthouse SEO score", audit.performance.seoScore ?? "Unavailable"],
        ["LCP", audit.performance.lcp?.value || "Unavailable"],
        ["INP", audit.performance.inp?.value || "Unavailable"],
        ["CLS", audit.performance.cls?.value || "Unavailable"],
        ["FCP", audit.performance.fcp?.value || "Unavailable"],
        ["Total blocking time", audit.performance.tbt?.value || "Unavailable"]
      ] : [["PageSpeed result", audit.performanceNotice || "No PageSpeed result returned"]], styles: { fontSize: 8 } });
      y = (doc as any).lastAutoTable.finalY + 12;
      doc.setFontSize(14); doc.text("AI & SEO Growth Modules", 14, y);
      autoTable(doc, { startY: y + 5, head: [["Module", "Result / status", "Findings and next action"]], body: [
        ["Overview", audit.score + "/100 on-page sample score; " + audit.pagesRead + " pages; " + audit.findings.length + " issues", high + " high, " + medium + " medium, " + low + " low priority. Review the issue list above."],
        ["Site Explorer", audit.pagesRead + " same-domain pages sampled", "Review HTTP status, page titles, descriptions, word counts and internal links in the scanned-pages table."],
        ["Keyword Explorer", "Not connected — no live keyword metrics", "Connect a keyword data provider for volume, difficulty, CPC, SERP intent and related terms. Do not treat estimates as measured results."],
        ["Rank Tracker", "Not connected — no position history", "Connect verified Google Search Console and/or a rank provider for query positions, country, device and date history."],
        ["Backlink Explorer", "Not connected — no backlink index", "Connect a backlink provider for referring domains, anchors, new/lost links and link gaps."],
        ["Competitor Research", "Competitor URL audit supported by rerunning this report with that domain", "This run does not include cross-domain keyword gaps or backlink comparisons; connect an SEO data provider for those."],
        ["Site Audit", audit.findings.length + " technical/content findings", "Prioritize high-severity issues, then medium and low. Findings are based on the sampled pages only."],
        ["Content Writer", brief ? "SEO brief generated and included below" : "No brief generated in this run", brief ? "Review the generated outline, validate facts and add original expertise." : "Generate a brief in the Reports page to include it in the next PDF."],
        ["Content Optimizer", "Not connected — no semantic scoring", "Connect a SERP/content analysis provider for topic coverage and competitor-informed term recommendations."],
        ["AI Visibility", "Not connected — no AI citation observations", "Connect an AI search monitoring provider to measure brand mentions and citations."],
        ["Reports", "PDF / CSV export available", "This file contains audit findings, sampled page data, PageSpeed results and module-level status."],
        ["Core Web Vitals / PageSpeed", audit.performance ? "Mobile Lighthouse lab results returned" : (audit.performanceNotice || "No PageSpeed result"), audit.performance ? "Performance " + audit.performance.performanceScore + ", Accessibility " + audit.performance.accessibilityScore + ", Best Practices " + audit.performance.bestPracticesScore + ", SEO " + audit.performance.seoScore + ". LCP " + (audit.performance.lcp?.value || "n/a") + "; INP " + (audit.performance.inp?.value || "n/a") + "; CLS " + (audit.performance.cls?.value || "n/a") + "." : "Retry the audit. Lighthouse lab data is distinct from real-user CrUX field data."]
      ], styles: { fontSize: 7, cellWidth: "wrap" }, columnStyles: { 0: { cellWidth: 34 }, 1: { cellWidth: 55 }, 2: { cellWidth: 91 } } });
      if (brief) {
        y = (doc as any).lastAutoTable.finalY + 12;
        doc.setFontSize(14); doc.text("Generated SEO Content Brief", 14, y);
        const lines = doc.splitTextToSize(brief, 180);
        doc.setFontSize(9);
        let pos = y + 8;
        for (const line of lines) {
          if (pos > 275) { doc.addPage(); pos = 18; }
          doc.text(line, 14, pos); pos += 5;
        }
      }
      y = (doc as any).lastAutoTable.finalY + 12;
      if (y > 270) { doc.addPage(); y = 18; }
      doc.setFontSize(8); doc.text(doc.splitTextToSize(audit.notice, 180), 14, y);
      doc.save(audit.domain + "-seo-ai-report.pdf"); toast.success("Complete SEO & AI PDF report downloaded");
    } catch { toast.error("PDF export failed"); }
  };

  const generateBrief = () => {
    if (!briefTopic.trim()) { toast.error("Topic enter karein."); return; }
    setBrief("# SEO Content Brief: " + briefTopic.trim() + "\\n\\nPrimary keyword: " + (briefKeyword.trim() || "Select after keyword research") + "\\n\\n## Search intent\\nIdentify whether readers want to learn, compare, or take action. Match the page format to that intent.\\n\\n## Suggested outline\\n1. Clear introduction and direct answer\\n2. Core concepts and definitions\\n3. Step-by-step explanation\\n4. Examples, evidence and practical tips\\n5. Common mistakes and alternatives\\n6. Frequently asked questions\\n7. Helpful conclusion and next step\\n\\n## On-page checklist\\n- Write a unique title and meta description.\\n- Use one clear main H1 and descriptive subheadings.\\n- Add relevant internal links and descriptive image alt text.\\n- Cite reliable sources and include first-hand expertise.\\n- Review accuracy, originality and freshness before publishing.");
  };
  const high = audit?.findings.filter(f => f.severity === "high").length ?? 0;
  const medium = audit?.findings.filter(f => f.severity === "medium").length ?? 0;
  const low = audit?.findings.filter(f => f.severity === "low").length ?? 0;

  return <div className="min-h-screen bg-background">
    <Helmet><title>Website SEO Audit — Crazy SEO Team</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <header className="border-b bg-card"><div className="container mx-auto px-4 py-4 flex items-center gap-3"><Button asChild variant="ghost" size="sm"><Link to="/admin/analytics"><ArrowLeft className="w-4 h-4 mr-1" />Analytics</Link></Button><div><h1 className="text-xl font-bold">Website SEO Audit</h1><p className="text-xs text-muted-foreground">Audit any public website, including competitor websites</p></div></div></header>
    <main className="container mx-auto max-w-6xl px-4 py-7 space-y-6">
      <Card id="website-audit-input"><CardContent className="p-5 space-y-4"><div><h2 className="text-lg font-bold flex items-center gap-2"><Globe className="w-5 h-5 text-primary" />Enter website URL</h2><p className="text-sm text-muted-foreground mt-1">Public website ka URL enter karein. Audit up to 10 same-domain pages ko sample karega.</p></div><div className="flex flex-col sm:flex-row gap-2"><Input value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !busy) runAudit(); }} placeholder="https://example.com" type="url" /><Button onClick={runAudit} disabled={busy || !url.trim()}>{busy ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Auditing…</> : <><Search className="w-4 h-4 mr-2" />Run SEO Audit</>}</Button></div><p className="text-xs text-muted-foreground">Only public websites can be audited. Private, localhost and internal network URLs are blocked.</p></CardContent></Card>
      <section className="space-y-3">
        <div><h2 className="text-lg font-bold flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary"/>SEO & AI growth toolkit</h2><p className="text-sm text-muted-foreground">Useful workflows available here. Ahrefs/Semrush-inspired research workflows in one place. Provider-dependent metrics are labelled until connected.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Gauge, name: "Overview", detail: "SEO health, traffic and visibility summary.", status: "Audit summary available", action: "Shows the current audit score, scanned page count and severity breakdown. Run an audit to populate this module." },
            { icon: Globe, name: "Site Explorer", detail: "Domain overview, sampled pages and on-page analysis.", status: "Basic domain audit available", action: "Run an audit to inspect sampled URLs, HTTP status, titles, descriptions, headings, word counts, images and internal links." },
            { icon: Search, name: "Keyword Explorer", detail: "Keyword ideas, search volume, difficulty, CPC, intent.", status: "Keyword data provider required", action: "Live search volume, keyword difficulty, CPC and SERP data need a keyword provider. No estimated values are fabricated." },
            { icon: Target, name: "Rank Tracker", detail: "Keyword positions, device/location breakdown and history.", status: "Search Console / rank API required", action: "Connect a verified Search Console property or rank provider to load keyword positions and historical changes." },
            { icon: ExternalLink, name: "Backlink Explorer", detail: "Referring domains, anchors, new/lost links and gaps.", status: "Backlink data provider required", action: "A backlink index provider is required to retrieve referring domains, anchor text and link history." },
            { icon: BrainCircuit, name: "Competitor Research", detail: "Compare domains, pages, keyword gaps and opportunities.", status: "URL audit available; research API required", action: "To audit a competitor, replace the URL above with its public domain and run the audit. Cross-domain keyword and backlink gaps require a research provider." },
            { icon: ShieldCheck, name: "Site Audit", detail: "Technical issues, metadata, headings, image alt and crawl checks.", status: "Basic crawl checks available", action: "Run the audit to generate page-level technical findings. Use the issue list to review severity and recommended fixes." },
            { icon: WandSparkles, name: "Content Writer", detail: "AI articles, briefs, outlines, FAQs and metadata.", status: "Brief builder available", action: "Use the Content Brief Builder below to create a topic outline and editorial checklist. This is a structured brief tool, not a connected generative AI article service." },
            { icon: FileText, name: "Content Optimizer", detail: "Semantic terms, content coverage and recommendations.", status: "Content scoring provider required", action: "Semantic coverage scoring and SERP competitor recommendations need a content data provider." },
            { icon: Bot, name: "AI Visibility", detail: "Brand mentions and citations across AI search platforms.", status: "AI visibility provider required", action: "ChatGPT, Gemini and Perplexity mentions/citations require a monitoring provider. No visibility score is invented." },
            { icon: FileDown, name: "Reports", detail: "Export audit findings, page details and performance as PDF or CSV.", status: "PDF / CSV available", action: "Run an audit, then use the PDF or CSV buttons in the audit result header. PDF includes module status and recommendations." }
          ].map((module) => <button type="button" key={module.name} onClick={() => setSelectedModule(selectedModule === module.name ? null : module.name)} className="text-left rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <Card className={selectedModule === module.name ? "h-full border-primary ring-1 ring-primary" : "h-full transition-colors hover:border-primary/60"}><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><module.icon className="h-5 w-5 text-primary"/><span className="text-xs text-muted-foreground">{selectedModule === module.name ? "Selected" : "View details →"}</span></div><h3 className="font-semibold">{module.name}</h3><p className="text-xs text-muted-foreground min-h-9">{module.detail}</p><Badge variant={module.status.toLowerCase().includes("available") ? "secondary" : "outline"}>{module.status}</Badge></CardContent></Card>
          </button>)}
        </div>
        {selectedModule && <Card className="border-primary/40"><CardContent className="p-4 space-y-2">
          <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{selectedModule} — module details</h3><Button size="sm" variant="ghost" onClick={() => setSelectedModule(null)}>Close</Button></div>
          <p className="text-sm text-muted-foreground">{({
            "Overview": "Shows measured results from the latest completed website audit. Run an audit to populate the overview.",
            "Site Explorer": "Run a website audit to see sampled pages, metadata, HTTP status and content checks.",
            "Keyword Explorer": "Live keyword metrics require a keyword data provider. Connect one before using search volume, KD or CPC.",
            "Rank Tracker": "Keyword positions require Search Console property access or a rank-tracking provider.",
            "Backlink Explorer": "Backlink counts and referring-domain data require a backlink index provider.",
            "Competitor Research": "Enter a competitor's public URL in the audit field and run the same page-level audit. Cross-domain keyword gap reports require a provider.",
            "Site Audit": "Run the audit to generate technical findings and page-level recommended fixes.",
            "Content Writer": "Generate a structured SEO content brief below. It can be copied and included in the PDF report.",
            "Content Optimizer": "Semantic scoring requires a content/SERP data provider. This module will not show invented scores.",
            "AI Visibility": "AI search mentions and citations require an AI visibility provider.",
            "Reports": "After a successful audit, export the current findings and module statuses as PDF or CSV."
          } as Record<string,string>)[selectedModule]}</p>
          {selectedModule === "Content Writer" && <Button size="sm" onClick={() => document.getElementById("seo-content-brief")?.scrollIntoView({behavior:"smooth",block:"center"})}>Open Content Brief Builder</Button>}
          {(selectedModule === "Overview" || selectedModule === "Site Explorer" || selectedModule === "Site Audit" || selectedModule === "Competitor Research") && <Button size="sm" onClick={() => document.getElementById("website-audit-input")?.scrollIntoView({behavior:"smooth",block:"center"})}>Go to website audit</Button>}
          {selectedModule === "Reports" && <p className="text-xs">PDF and CSV export buttons appear after an audit completes.</p>}
        </CardContent></Card>}
      </section>
      <section className="space-y-3">
        <div><h2 className="text-lg font-bold flex items-center gap-2"><BrainCircuit className="h-5 w-5 text-primary"/>Crazy SEO signature tools</h2><p className="text-sm text-muted-foreground">15 specialist workflows. Select a tool to see its purpose, inputs and data requirements.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["SEO Opportunity Radar","Prioritise keywords and pages using verified Search Console performance, audit issues and business relevance.","Needs Search Console data for measured opportunities."],
            ["Backlink Gap Intelligence","Compare referring domains across your site and competitors; identify link prospects.","Needs a backlink index provider."],
            ["Keyword Gap Matrix","Find missing, weak and shared keywords across up to four domains.","Needs keyword and competitor ranking data."],
            ["AI Brand Radar","Track brand mentions and citations across AI answer platforms.","Needs AI search monitoring data."],
            ["Content Decay Detector","Find pages whose clicks, impressions or engagement have declined over time.","Needs connected analytics or Search Console history."],
            ["Cannibalization Finder","Identify multiple pages receiving impressions for overlapping queries.","Needs Search Console query-to-page data."],
            ["Internal Link Architect","Find orphan pages and relevant internal-link suggestions from crawled pages.","Basic crawl sample is available after an audit; full-site coverage needs a deeper crawl."],
            ["SERP Intent Analyzer","Classify search intent and compare the formats appearing in search results.","Needs a SERP data provider for live result analysis."],
            ["Schema Doctor","Validate structured data types and flag common JSON-LD issues.","A structured-data crawl/validator integration is required."],
            ["Local SEO Grid","Compare local visibility across locations and map-grid points.","Needs a local rank tracking provider and configured locations."],
            ["SEO Recovery Assistant","Investigate traffic or ranking drops against page, query and technical changes.","Needs historical Search Console and analytics data."],
            ["Competitor Change Radar","Monitor competitor pages for content, title and structural changes.","Needs scheduled crawling and stored snapshots."],
            ["AI Content Optimizer","Review content coverage, entities, headings and useful answer completeness.","Basic editorial checks can be made from supplied content; SERP scoring needs provider data."],
            ["SEO Forecast Studio","Model possible traffic scenarios from historical performance and assumptions.","Needs historical analytics/Search Console data; forecasts are scenarios, not guarantees."],
            ["Agency Command Center","Manage client projects, tasks, recurring audits and branded reports.","Needs client workspace, permissions and scheduling setup."]
          ].map(([name,detail,requirement])=><button type="button" key={name} onClick={()=>setSelectedSignature(selectedSignature===name?null:name)} className="text-left rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"><Card className={selectedSignature===name?"h-full border-primary ring-1 ring-primary":"h-full hover:border-primary/60"}><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><Sparkles className="h-5 w-5 text-primary"/><span className="text-xs text-muted-foreground">{selectedSignature===name?"Selected":"View details →"}</span></div><h3 className="font-semibold text-sm">{name}</h3><p className="text-xs text-muted-foreground min-h-12">{detail}</p><Badge variant="outline">Workflow specification</Badge></CardContent></Card></button>)}
        </div>
        {selectedSignature && <Card className="border-primary/40"><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">{selectedSignature}</h3><Button size="sm" variant="ghost" onClick={()=>setSelectedSignature(null)}>Close</Button></div><p className="text-sm text-muted-foreground">{({
          "SEO Opportunity Radar":"Combine verified query impressions, page performance and audit findings to rank practical SEO tasks. No opportunity score should be shown until the source data is connected.",
          "Backlink Gap Intelligence":"Compare competitor referring-domain lists, filter domains that do not link to your site, then review relevance and editorial fit.",
          "Keyword Gap Matrix":"Compare your domain with up to three competitors and group missing, weak and shared queries by intent and landing page.",
          "AI Brand Radar":"Collect repeatable prompts, check brand and competitor mentions, and record cited URLs with date and platform.",
          "Content Decay Detector":"Compare equivalent date ranges for clicks, impressions and engagement, then flag pages with sustained declines.",
          "Cannibalization Finder":"Group queries that receive impressions for multiple URLs and review whether pages serve distinct intents before changing them.",
          "Internal Link Architect":"Use crawled page topics and existing links to suggest contextual internal links and identify orphaned pages.",
          "SERP Intent Analyzer":"Review current result types and classify intent; refresh results on a schedule because SERPs change.",
          "Schema Doctor":"Parse JSON-LD and microdata, validate syntax and required properties, then link to the applicable schema guidance.",
          "Local SEO Grid":"Track map-pack visibility at configured geographic points and compare changes over time.",
          "SEO Recovery Assistant":"Correlate traffic changes with query/page changes, indexing signals and site releases; show possible causes, not certainty.",
          "Competitor Change Radar":"Store dated page snapshots and highlight meaningful title, heading, content and link changes.",
          "AI Content Optimizer":"Check topical coverage and usefulness against a brief; editorial scores must be clearly labelled as internal guidance.",
          "SEO Forecast Studio":"Project ranges using historical trends and explicit assumptions; label forecasts as scenarios rather than promised results.",
          "Agency Command Center":"Organise client sites, team access, audit schedules, tasks and white-label report delivery."
        } as Record<string,string>)[selectedSignature]}</p><p className="text-xs text-muted-foreground">Data requirement: {({
          "SEO Opportunity Radar":"Google Search Console / analytics connection.",
          "Backlink Gap Intelligence":"Backlink database provider.",
          "Keyword Gap Matrix":"Keyword and SERP database provider.",
          "AI Brand Radar":"AI visibility monitoring provider.",
          "Content Decay Detector":"Historical analytics or Search Console data.",
          "Cannibalization Finder":"Search Console query-to-page history.",
          "Internal Link Architect":"Full-site crawler and stored link graph.",
          "SERP Intent Analyzer":"Live SERP data provider.",
          "Schema Doctor":"Structured-data validator.",
          "Local SEO Grid":"Local rank tracking provider.",
          "SEO Recovery Assistant":"Historical analytics, Search Console and release timeline.",
          "Competitor Change Radar":"Scheduled crawler and snapshot storage.",
          "AI Content Optimizer":"Content brief and optional SERP provider.",
          "SEO Forecast Studio":"Historical performance data.",
          "Agency Command Center":"Client workspace and permissions."
        } as Record<string,string>)[selectedSignature]}</p></CardContent></Card>}
      </section>
      <Card><CardHeader><CardTitle className="flex items-center gap-2"><FileDown className="h-5 w-5"/>Report sections included</CardTitle><p className="text-sm text-muted-foreground">These sections are visible here and are also listed in the downloadable PDF report.</p></CardHeader><CardContent><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Overview", "SEO health, traffic and visibility summary", "Audit summary available"],
          ["Site Explorer", "Domain overview and sampled page analysis", "Basic audit available"],
          ["Keyword Explorer", "Volume, difficulty, CPC, intent and keyword ideas", "Keyword data provider required"],
          ["Rank Tracker", "Keyword positions and history by location/device", "Search Console / rank API required"],
          ["Backlink Explorer", "Referring domains, anchors and link history", "Backlink provider required"],
          ["Competitor Research", "Domain, page and keyword-gap comparison", "Partial / provider required"],
          ["Site Audit", "Technical issues, metadata, headings and crawl checks", "Basic checks available"],
          ["Content Writer", "AI articles, briefs, outlines and FAQs", brief ? "Brief generated" : "Brief builder available"],
          ["Content Optimizer", "Semantic terms and content coverage score", "Content data provider required"],
          ["AI Visibility", "AI platform brand mentions and citations", "AI visibility provider required"],
          ["Reports", "PDF and CSV exports of audit results", "Export available"]
        ].map(([name, detail, status]) => <div key={name} className="rounded-lg border p-3 space-y-1"><div className="font-semibold text-sm">{name}</div><p className="text-xs text-muted-foreground">{detail}</p><Badge variant={status.startsWith("Included") ? "secondary" : "outline"}>{status}</Badge></div>)}
      </div></CardContent></Card>
      <Card id="seo-content-brief"><CardHeader><CardTitle className="flex items-center gap-2"><WandSparkles className="h-5 w-5"/>AI SEO Content Brief Builder</CardTitle><p className="text-sm text-muted-foreground">Create a structured brief starter for a blog or landing page.</p></CardHeader><CardContent className="space-y-3"><div className="grid gap-2 sm:grid-cols-2"><Input value={briefTopic} onChange={e=>setBriefTopic(e.target.value)} placeholder="Content topic"/><Input value={briefKeyword} onChange={e=>setBriefKeyword(e.target.value)} placeholder="Primary keyword (optional)"/></div><Button onClick={generateBrief}>Generate content brief</Button>{brief&&<div className="space-y-2"><textarea readOnly value={brief} className="min-h-64 w-full rounded-md border bg-muted/30 p-3 text-sm"/><Button variant="outline" size="sm" onClick={()=>{navigator.clipboard.writeText(brief);toast.success("Brief copied");}}><Copy className="mr-2 h-4 w-4"/>Copy brief</Button></div>}</CardContent></Card>
      {busy && <Card><CardContent className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /><p className="mt-3 font-medium">Website pages scan ho rahe hain…</p><p className="text-sm text-muted-foreground">Large websites par thoda time lag sakta hai.</p></CardContent></Card>}
      {audit && <><Card><CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"><div><p className="text-sm text-muted-foreground">Audit result for</p><h2 className="text-xl font-bold break-all">{audit.domain}</h2><p className="text-xs text-muted-foreground mt-1">{audit.pagesRead} pages checked · {new Date(audit.auditedAt).toLocaleString()}</p></div><div className="flex gap-2"><Button variant="outline" onClick={exportCsv}><FileDown className="w-4 h-4 mr-2" />CSV</Button><Button onClick={exportPdf}><FileDown className="w-4 h-4 mr-2" />PDF report</Button></div></CardContent></Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"><Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">On-page score</p><p className="text-4xl font-black mt-1">{audit.score}<span className="text-base text-muted-foreground">/100</span></p><p className="text-xs text-muted-foreground">Sample audit score</p></CardContent></Card><Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">High priority</p><p className="text-3xl font-bold mt-1">{high}</p></CardContent></Card><Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Medium priority</p><p className="text-3xl font-bold mt-1">{medium}</p></CardContent></Card><Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Low priority</p><p className="text-3xl font-bold mt-1">{low}</p></CardContent></Card></div>
      <Card><CardHeader><CardTitle className="flex items-center gap-2"><Gauge className="h-5 w-5"/>Google PageSpeed Insights — Mobile</CardTitle></CardHeader><CardContent>{audit.performance ? <><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[["Performance",audit.performance.performanceScore],["Accessibility",audit.performance.accessibilityScore],["Best practices",audit.performance.bestPracticesScore],["SEO",audit.performance.seoScore]].map(([label,value])=><div key={String(label)} className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="text-2xl font-bold">{value ?? "—"}{value !== null ? "/100" : ""}</p></div>)}</div><div className="mt-3 grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">{[["LCP",audit.performance.lcp?.value],["INP",audit.performance.inp?.value],["CLS",audit.performance.cls?.value],["FCP",audit.performance.fcp?.value],["TBT",audit.performance.tbt?.value]].map(([label,value])=><div key={String(label)} className="rounded-md bg-muted/50 p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="font-semibold">{value || "—"}</p></div>)}</div><p className="mt-3 text-xs text-muted-foreground">Source: {audit.performance.source}. Lighthouse lab data is not the same as real-user CrUX field data.</p></> : <p className="text-sm text-muted-foreground">{audit.performanceNotice || "PageSpeed result unavailable for this run."}</p>}</CardContent></Card>
      <section className="space-y-3"><div><h2 className="text-lg font-bold">11 module results & recommendations</h2><p className="text-sm text-muted-foreground">Each module shows this audit's result, what is not measured yet, and the next action. Provider-dependent metrics are never fabricated.</p></div>
      <div className="grid gap-3 md:grid-cols-2">
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">1. Overview</h3><Badge variant="secondary">Measured</Badge></div><p className="text-3xl font-bold">{audit.score}/100</p><p className="text-sm text-muted-foreground">{audit.pagesRead} pages scanned · {audit.findings.length} findings · {high} high / {medium} medium / {low} low.</p><p className="text-xs">Next action: resolve high-priority issues first, then rerun the audit.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">2. Site Explorer</h3><Badge variant="secondary">Measured sample</Badge></div><p className="text-sm">{audit.pagesRead} same-domain pages sampled.</p><p className="text-sm text-muted-foreground">HTTP failures: {audit.pages.filter(p=>!p.status || p.status>=400).length} · Missing titles: {audit.pages.filter(p=>!p.title).length} · Missing descriptions: {audit.pages.filter(p=>!p.description).length}.</p><p className="text-xs">Next action: inspect the scanned page list and fix missing metadata or failed URLs.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">3. Keyword Explorer</h3><Badge variant="outline">Provider required</Badge></div><p className="text-sm text-muted-foreground">Search volume, keyword difficulty, CPC, intent and related keywords are not available in this audit.</p><p className="text-xs">Next action: connect a keyword data provider before showing numeric metrics.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">4. Rank Tracker</h3><Badge variant="outline">Data connection required</Badge></div><p className="text-sm text-muted-foreground">No verified keyword positions or ranking history returned.</p><p className="text-xs">Next action: connect Search Console for a verified property and/or a rank tracking provider.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">5. Backlink Explorer</h3><Badge variant="outline">Provider required</Badge></div><p className="text-sm text-muted-foreground">Referring domains, anchors and new/lost backlinks are not measured by this crawler.</p><p className="text-xs">Next action: connect a backlink index provider.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">6. Competitor Research</h3><Badge variant="secondary">Partial</Badge></div><p className="text-sm text-muted-foreground">This domain's pages can be sampled. Run a separate audit for a competitor domain; no keyword-gap or backlink comparison is included.</p><p className="text-xs">Next action: audit a competitor URL and connect an SEO data provider for side-by-side gaps.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">7. Site Audit</h3><Badge variant="secondary">Measured sample</Badge></div><p className="text-sm text-muted-foreground">{audit.findings.length} findings across scanned pages. Checks include titles, descriptions, H1s, image alt and visible text.</p><p className="text-xs">Next action: use the issue list below to work through fixes by severity.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">8. Content Writer</h3><Badge variant={brief ? "secondary" : "outline"}>{brief ? "Brief generated" : "Awaiting brief"}</Badge></div><p className="text-sm text-muted-foreground">{brief ? "A topic brief is included in the PDF." : "No content brief has been generated for this report yet."}</p><p className="text-xs">Next action: generate a brief below to include the outline in the PDF.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">9. Content Optimizer</h3><Badge variant="outline">Provider required</Badge></div><p className="text-sm text-muted-foreground">No semantic coverage score or competitor-based term analysis is available.</p><p className="text-xs">Next action: connect a SERP/content analysis provider for topic coverage recommendations.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">10. AI Visibility</h3><Badge variant="outline">Provider required</Badge></div><p className="text-sm text-muted-foreground">ChatGPT, Gemini and Perplexity brand mentions/citations have not been measured.</p><p className="text-xs">Next action: connect an AI search monitoring provider.</p></CardContent></Card>
        <Card><CardContent className="p-4 space-y-2"><div className="flex items-center justify-between"><h3 className="font-semibold">11. Reports</h3><Badge variant="secondary">Available</Badge></div><p className="text-sm text-muted-foreground">This report can be exported as PDF or CSV. PDF includes module results, recommendations and provider status.</p><p className="text-xs">Next action: export after reviewing the audit findings.</p></CardContent></Card>
      </div></section>
      <Card><CardHeader><CardTitle>SEO issues and recommended fixes</CardTitle></CardHeader><CardContent className="space-y-3">{audit.findings.length ? audit.findings.map((f,i) => <div key={f.id + f.url + i} className="rounded-xl border p-4 space-y-2"><div className="flex flex-wrap items-center gap-2"><Badge variant={f.severity === "high" ? "destructive" : "secondary"}>{f.severity.toUpperCase()}</Badge><span className="font-semibold">{f.title}</span></div><p className="text-sm">{f.fix}</p><a className="text-xs text-primary break-all inline-flex items-center gap-1" href={f.url} target="_blank" rel="noreferrer">{f.url}<ExternalLink className="w-3 h-3" /></a></div>) : <p className="text-sm text-muted-foreground flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />No issues were detected in this sample.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle>Pages scanned</CardTitle></CardHeader><CardContent className="space-y-3">{audit.pages.map((p,i)=><div key={p.url+i} className="border-b last:border-0 pb-3 last:pb-0"><a href={p.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary break-all">{p.url}</a><div className="mt-2 grid grid-cols-2 md:grid-cols-5 gap-2 text-xs text-muted-foreground"><span>HTTP: {p.status || "Failed"}</span><span>Words: {p.words}</span><span>Images: {p.images}</span><span>Missing alt: {p.missingAlt}</span><span>Internal links: {p.links}</span></div><p className="text-xs mt-1">{p.title ? "Title: " + p.title : "Title tag missing"}</p></div>)}</CardContent></Card>
      <Card className="border-amber-500/30"><CardContent className="p-4 flex gap-3"><AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" /><p className="text-xs text-muted-foreground">{audit.notice} This score is a sample on-page score, not a Google ranking or performance score.</p></CardContent></Card></>}
    </main>
  </div>;
}

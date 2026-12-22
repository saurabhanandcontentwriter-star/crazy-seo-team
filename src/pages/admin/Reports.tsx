import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, Loader2, FileDown, Globe, AlertTriangle, CheckCircle2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

type Finding = { id: string; severity: "high" | "medium" | "low"; title: string; fix: string; url: string };
type Page = { url: string; status: number; title: string; description: string; h1: string[]; words: number; images: number; missingAlt: number; links: number };
type Audit = { domain: string; auditedAt: string; score: number; pagesRead: number; findings: Finding[]; pages: Page[]; notice: string };

export default function Reports() {
  const [url, setUrl] = useState("");
  const [audit, setAudit] = useState<Audit | null>(null);
  const [busy, setBusy] = useState(false);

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
    if (!audit) return;
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
      const doc = new jsPDF();
      doc.setFontSize(20); doc.text("Website SEO Audit", 14, 20);
      doc.setFontSize(11); doc.text("Domain: " + audit.domain, 14, 30);
      doc.text("Audit date: " + new Date(audit.auditedAt).toLocaleString(), 14, 37);
      doc.text("On-page score: " + audit.score + "/100", 14, 44);
      doc.text("Pages checked: " + audit.pagesRead, 14, 51);
      autoTable(doc, { startY: 60, head: [["Severity", "Issue", "Page", "Recommended fix"]], body: audit.findings.map(f => [f.severity.toUpperCase(), f.title, f.url, f.fix]), styles: { fontSize: 8, cellWidth: "wrap" }, columnStyles: { 0: { cellWidth: 20 }, 1: { cellWidth: 38 }, 2: { cellWidth: 52 }, 3: { cellWidth: 70 } } });
      const y = (doc as any).lastAutoTable.finalY + 12;
      autoTable(doc, { startY: y, head: [["Page", "HTTP", "Title", "Words", "Images missing alt"]], body: audit.pages.map(p => [p.url, p.status, p.title || "Missing", p.words, p.missingAlt]), styles: { fontSize: 7 } });
      doc.save(audit.domain + "-seo-audit.pdf"); toast.success("PDF report downloaded");
    } catch { toast.error("PDF export failed"); }
  };

  const high = audit?.findings.filter(f => f.severity === "high").length ?? 0;
  const medium = audit?.findings.filter(f => f.severity === "medium").length ?? 0;
  const low = audit?.findings.filter(f => f.severity === "low").length ?? 0;

  return <div className="min-h-screen bg-background">
    <Helmet><title>Website SEO Audit — Crazy SEO Team</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <header className="border-b bg-card"><div className="container mx-auto px-4 py-4 flex items-center gap-3"><Button asChild variant="ghost" size="sm"><Link to="/admin/analytics"><ArrowLeft className="w-4 h-4 mr-1" />Analytics</Link></Button><div><h1 className="text-xl font-bold">Website SEO Audit</h1><p className="text-xs text-muted-foreground">Audit any public website, including competitor websites</p></div></div></header>
    <main className="container mx-auto max-w-6xl px-4 py-7 space-y-6">
      <Card><CardContent className="p-5 space-y-4"><div><h2 className="text-lg font-bold flex items-center gap-2"><Globe className="w-5 h-5 text-primary" />Enter website URL</h2><p className="text-sm text-muted-foreground mt-1">Public website ka URL enter karein. Audit up to 10 same-domain pages ko sample karega.</p></div><div className="flex flex-col sm:flex-row gap-2"><Input value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !busy) runAudit(); }} placeholder="https://example.com" type="url" /><Button onClick={runAudit} disabled={busy || !url.trim()}>{busy ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Auditing…</> : <><Search className="w-4 h-4 mr-2" />Run SEO Audit</>}</Button></div><p className="text-xs text-muted-foreground">Only public websites can be audited. Private, localhost and internal network URLs are blocked.</p></CardContent></Card>
      {busy && <Card><CardContent className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /><p className="mt-3 font-medium">Website pages scan ho rahe hain…</p><p className="text-sm text-muted-foreground">Large websites par thoda time lag sakta hai.</p></CardContent></Card>}
      {audit && <><Card><CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"><div><p className="text-sm text-muted-foreground">Audit result for</p><h2 className="text-xl font-bold break-all">{audit.domain}</h2><p className="text-xs text-muted-foreground mt-1">{audit.pagesRead} pages checked · {new Date(audit.auditedAt).toLocaleString()}</p></div><div className="flex gap-2"><Button variant="outline" onClick={exportCsv}><FileDown className="w-4 h-4 mr-2" />CSV</Button><Button onClick={exportPdf}><FileDown className="w-4 h-4 mr-2" />PDF report</Button></div></CardContent></Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"><Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">On-page score</p><p className="text-4xl font-black mt-1">{audit.score}<span className="text-base text-muted-foreground">/100</span></p><p className="text-xs text-muted-foreground">Sample audit score</p></CardContent></Card><Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">High priority</p><p className="text-3xl font-bold mt-1">{high}</p></CardContent></Card><Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Medium priority</p><p className="text-3xl font-bold mt-1">{medium}</p></CardContent></Card><Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Low priority</p><p className="text-3xl font-bold mt-1">{low}</p></CardContent></Card></div>
      <Card><CardHeader><CardTitle>SEO issues and recommended fixes</CardTitle></CardHeader><CardContent className="space-y-3">{audit.findings.length ? audit.findings.map((f,i) => <div key={f.id + f.url + i} className="rounded-xl border p-4 space-y-2"><div className="flex flex-wrap items-center gap-2"><Badge variant={f.severity === "high" ? "destructive" : "secondary"}>{f.severity.toUpperCase()}</Badge><span className="font-semibold">{f.title}</span></div><p className="text-sm">{f.fix}</p><a className="text-xs text-primary break-all inline-flex items-center gap-1" href={f.url} target="_blank" rel="noreferrer">{f.url}<ExternalLink className="w-3 h-3" /></a></div>) : <p className="text-sm text-muted-foreground flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" />No issues were detected in this sample.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle>Pages scanned</CardTitle></CardHeader><CardContent className="space-y-3">{audit.pages.map((p,i)=><div key={p.url+i} className="border-b last:border-0 pb-3 last:pb-0"><a href={p.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary break-all">{p.url}</a><div className="mt-2 grid grid-cols-2 md:grid-cols-5 gap-2 text-xs text-muted-foreground"><span>HTTP: {p.status || "Failed"}</span><span>Words: {p.words}</span><span>Images: {p.images}</span><span>Missing alt: {p.missingAlt}</span><span>Internal links: {p.links}</span></div><p className="text-xs mt-1">{p.title ? "Title: " + p.title : "Title tag missing"}</p></div>)}</CardContent></Card>
      <Card className="border-amber-500/30"><CardContent className="p-4 flex gap-3"><AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" /><p className="text-xs text-muted-foreground">{audit.notice} This score is a sample on-page score, not a Google ranking or performance score.</p></CardContent></Card></>}
    </main>
  </div>;
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, FileDown, ArrowLeft, RefreshCw, Eye, Users, FileText, Newspaper, Mail, Globe, Monitor, Smartphone, Tablet, Activity, Wrench } from "lucide-react";
import { toast } from "sonner";

type PageView = {
  id: string; session_id: string; path: string; country: string | null;
  country_code: string | null; city: string | null; region: string | null;
  device: string | null; browser: string | null; os: string | null; created_at: string;
};
type ReportData = {
  views: PageView[];
  blogs: { title: string; published: boolean; published_at: string | null; created_at: string }[];
  news: { title: string; category: string | null; published_at: string | null }[];
  subscribers: { email: string; source: string | null; created_at: string }[];
  tools: { tool_name: string; created_at: string }[];
  users: number;
};

const PERIODS = [{ value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }, { value: "90", label: "Last 90 days" }] as const;
const emptyData: ReportData = { views: [], blogs: [], news: [], subscribers: [], tools: [], users: 0 };

const downloadCsv = (filename: string, rows: (string | number)[][]) => {
  const csv = rows.map(row => row.map(value => {
    const text = String(value ?? "");
    return '"' + text.replace(/"/g, '""') + '"';
  }).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; anchor.click();
  URL.revokeObjectURL(url);
};

const Reports = () => {
  const { loading: authLoading, user, isAdmin } = useAuth();
  const [period, setPeriod] = useState("30");
  const [data, setData] = useState<ReportData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const loadReport = useCallback(async (quiet = false) => {
    if (!user || !isAdmin) return;
    if (quiet) setRefreshing(true); else setLoading(true);
    const since = new Date(Date.now() - Number(period) * 86400000).toISOString();
    try {
      const [viewsRes, blogsRes, newsRes, subsRes, toolsRes, usersRes] = await Promise.all([
        supabase.from("page_views").select("*").gte("created_at", since).order("created_at", { ascending: false }).limit(10000),
        supabase.from("blog_posts").select("title, published, published_at, created_at").order("created_at", { ascending: false }).limit(1000),
        supabase.from("news_articles").select("title, category, published_at").gte("published_at", since).order("published_at", { ascending: false }).limit(1000),
        supabase.from("newsletter_subscribers").select("email, source, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(5000),
        supabase.from("tool_usage").select("tool_name, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(10000),
        supabase.from("user_roles").select("user_id, role"),
      ]);
      const firstError = [viewsRes, blogsRes, newsRes, subsRes, toolsRes, usersRes].find(result => result.error)?.error;
      if (firstError) throw firstError;
      setData({
        views: (viewsRes.data ?? []) as PageView[],
        blogs: (blogsRes.data ?? []) as ReportData["blogs"],
        news: (newsRes.data ?? []) as ReportData["news"],
        subscribers: (subsRes.data ?? []) as ReportData["subscribers"],
        tools: (toolsRes.data ?? []) as ReportData["tools"],
        users: new Set((usersRes.data ?? []).map((row: any) => row.user_id)).size,
      });
      setUpdatedAt(new Date());
    } catch (error) {
      console.error("Report loading failed", error);
      toast.error("Report data load nahi ho saka. Database permissions aur connection check karein.");
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, [user, isAdmin, period]);

  useEffect(() => { loadReport(); }, [loadReport]);

  const metrics = useMemo(() => {
    const sessions = new Set(data.views.map(view => view.session_id).filter(Boolean));
    const paths = new Map<string, number>();
    const devices = new Map<string, number>();
    const countries = new Map<string, number>();
    data.views.forEach(view => {
      paths.set(view.path || "/", (paths.get(view.path || "/") ?? 0) + 1);
      const device = view.device || "Unknown";
      devices.set(device, (devices.get(device) ?? 0) + 1);
      const country = view.country || "Unknown";
      countries.set(country, (countries.get(country) ?? 0) + 1);
    });
    const top = (map: Map<string, number>) => Array.from(map, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 8);
    return {
      views: data.views.length, visitors: sessions.size,
      publishedBlogs: data.blogs.filter(blog => blog.published).length,
      drafts: data.blogs.filter(blog => !blog.published).length,
      news: data.news.length, subscribers: data.subscribers.length,
      toolUses: data.tools.length, topPages: top(paths), devices: top(devices), countries: top(countries),
    };
  }, [data]);

  const exportAll = () => {
    const rows: (string | number)[][] = [
      ["Crazy SEO Team — Website & Business Report"], ["Period", PERIODS.find(item => item.value === period)?.label ?? period],
      ["Generated", new Date().toLocaleString()], [],
      ["KPI", "Value"], ["Page views", metrics.views], ["Unique sessions", metrics.visitors],
      ["Registered users", data.users], ["Published blogs", metrics.publishedBlogs], ["Draft blogs", metrics.drafts],
      ["News published in period", metrics.news], ["New newsletter subscribers", metrics.subscribers], ["Tool uses", metrics.toolUses], [],
      ["Top pages", "Views"], ...metrics.topPages.map(item => [item.name, item.count]), [],
      ["Devices", "Views"], ...metrics.devices.map(item => [item.name, item.count]), [],
      ["Countries", "Views"], ...metrics.countries.map(item => [item.name, item.count]), [],
      ["Recent subscribers", "Source", "Date"], ...data.subscribers.slice(0, 100).map(item => [item.email, item.source || "", new Date(item.created_at).toLocaleString()]), [],
      ["Blog title", "Status", "Published date"], ...data.blogs.slice(0, 100).map(item => [item.title, item.published ? "Published" : "Draft", item.published_at || ""]),
      [], ["News title", "Category", "Published date"], ...data.news.slice(0, 100).map(item => [item.title, item.category || "", item.published_at || ""]),
    ];
    downloadCsv(`crazy-seo-team-report-${period}d.csv`, rows);
    toast.success("CSV report exported");
  };

  const exportPdf = async () => {
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const margin = 42;
      doc.setFillColor(31, 58, 138); doc.rect(0, 0, doc.internal.pageSize.getWidth(), 92, "F");
      doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(22); doc.text("Crazy SEO Team", margin, 40);
      doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.text("Website & Business Performance Report", margin, 62);
      doc.setFontSize(9); doc.text(`Generated: ${new Date().toLocaleString()}`, margin, 80);
      doc.setTextColor(25); doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.text(PERIODS.find(item => item.value === period)?.label ?? period, margin, 124);
      autoTable(doc, { startY: 140, head: [["Metric", "Actual value"]], body: [
        ["Page views", metrics.views], ["Unique sessions", metrics.visitors], ["Registered users", data.users],
        ["Published blogs", metrics.publishedBlogs], ["Draft blogs", metrics.drafts], ["News in selected period", metrics.news],
        ["New newsletter subscribers", metrics.subscribers], ["Tool uses", metrics.toolUses],
      ], margin: { left: margin, right: margin }, headStyles: { fillColor: [37, 99, 235] }, styles: { fontSize: 9 } });
      let y = (doc as any).lastAutoTable.finalY + 22;
      const sections = [
        { title: "Top Pages", rows: metrics.topPages.map(item => [item.name, String(item.count)]) },
        { title: "Traffic by Device", rows: metrics.devices.map(item => [item.name, String(item.count)]) },
        { title: "Traffic by Country", rows: metrics.countries.map(item => [item.name, String(item.count)]) },
      ];
      sections.forEach(section => {
        if (y > 700) { doc.addPage(); y = 55; }
        doc.setTextColor(25); doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.text(section.title, margin, y);
        autoTable(doc, { startY: y + 8, head: [["Name", "Count"]], body: section.rows.length ? section.rows : [["No data", "0"]], margin: { left: margin, right: margin }, headStyles: { fillColor: [91, 63, 180] }, styles: { fontSize: 9 } });
        y = (doc as any).lastAutoTable.finalY + 20;
      });
      const detailSections = [
        { title: "Recent Blog Posts", head: ["Blog title", "Status", "Published date"], body: data.blogs.slice(0, 30).map(item => [item.title, item.published ? "Published" : "Draft", item.published_at ? new Date(item.published_at).toLocaleDateString() : "—"]) },
        { title: "News Articles", head: ["Article title", "Category", "Published date"], body: data.news.slice(0, 30).map(item => [item.title, item.category || "—", item.published_at ? new Date(item.published_at).toLocaleDateString() : "—"]) },
        { title: "Newsletter Subscribers", head: ["Email", "Source", "Subscribed date"], body: data.subscribers.slice(0, 50).map(item => [item.email, item.source || "—", new Date(item.created_at).toLocaleDateString()]) },
        { title: "Tool Usage", head: ["Tool name", "Used at"], body: data.tools.slice(0, 50).map(item => [item.tool_name, new Date(item.created_at).toLocaleString()]) },
      ];
      detailSections.forEach(section => {
        doc.addPage(); y = 55;
        doc.setTextColor(25); doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.text(section.title, margin, y);
        autoTable(doc, { startY: y + 10, head: [section.head], body: section.body.length ? section.body : [["No data", "—", "—"]], margin: { left: margin, right: margin }, headStyles: { fillColor: [37, 99, 235] }, styles: { fontSize: 8, cellPadding: 5 }, columnStyles: { 0: { cellWidth: 220 } } });
      });
      const pages = doc.getNumberOfPages();
      for (let page = 1; page <= pages; page++) {
        doc.setPage(page); doc.setTextColor(120); doc.setFontSize(8);
        doc.text("Crazy SEO Team · Data sourced from connected website database", margin, 820);
        doc.text(`Page ${page} of ${pages}`, doc.internal.pageSize.getWidth() - margin, 820, { align: "right" });
      }
      doc.save(`crazy-seo-team-report-${period}d.pdf`);
      toast.success("PDF report exported");
    } catch (error) { console.error(error); toast.error("PDF export failed"); }
  };

  if (authLoading || loading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!isAdmin) return <div className="container mx-auto px-4 py-16 text-center"><h1 className="text-xl font-bold">Admin access required</h1><p className="text-sm text-muted-foreground mt-2">This report center is available to administrators only.</p><Button asChild className="mt-4"><Link to="/">Go to website</Link></Button></div>;

  const Stat = ({ icon: Icon, label, value, note }: { icon: any; label: string; value: number; note: string }) => (
    <Card><CardContent className="p-4 flex items-start justify-between gap-3"><div><p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">{label}</p><p className="text-3xl font-black mt-1 tabular-nums">{value.toLocaleString()}</p><p className="text-xs text-muted-foreground mt-1">{note}</p></div><div className="p-2 rounded-lg bg-primary/10 text-primary"><Icon className="w-5 h-5" /></div></CardContent></Card>
  );

  const Ranking = ({ title, icon: Icon, items }: { title: string; icon: any; items: { name: string; count: number }[] }) => (
    <Card><CardHeader><CardTitle className="text-base flex items-center gap-2"><Icon className="w-4 h-4 text-primary" />{title}</CardTitle></CardHeader><CardContent className="space-y-3">
      {items.length ? items.map((item, index) => <div key={item.name} className="flex items-center justify-between gap-3 text-sm"><span className="min-w-0 truncate"><span className="text-muted-foreground mr-2">{index + 1}.</span>{item.name}</span><Badge variant="secondary" className="tabular-nums">{item.count.toLocaleString()}</Badge></div>) : <p className="text-sm text-muted-foreground">No data recorded for this period.</p>}
    </CardContent></Card>
  );

  return <div className="min-h-screen bg-background">
    <Helmet><title>Live Reports — Crazy SEO Team Admin</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur"><div className="container mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3"><Button asChild variant="ghost" size="sm"><Link to="/admin/analytics"><ArrowLeft className="w-4 h-4 mr-1" />Analytics</Link></Button><div><h1 className="text-xl font-bold">Live Report Center</h1><p className="text-xs text-muted-foreground">Actual website and business data</p></div></div>
      <div className="flex items-center gap-2"><Select value={period} onValueChange={setPeriod}><SelectTrigger className="w-[145px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="7">Last 7 days</SelectItem><SelectItem value="30">Last 30 days</SelectItem><SelectItem value="90">Last 90 days</SelectItem></SelectContent></Select><Button variant="outline" size="sm" onClick={() => loadReport(true)} disabled={refreshing}><RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />Refresh</Button></div>
    </div></header>
    <main className="container mx-auto px-4 py-7 max-w-7xl space-y-6">
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-violet-500/5"><CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"><div><h2 className="font-bold text-lg flex items-center gap-2"><Activity className="w-5 h-5 text-primary" />Performance snapshot</h2><p className="text-sm text-muted-foreground mt-1">Reports use connected Supabase records for the selected period. SEO and AI search rankings are not inferred from traffic data.</p>{updatedAt && <p className="text-xs text-muted-foreground mt-2">Last updated: {updatedAt.toLocaleString()}</p>}</div><div className="flex gap-2 flex-wrap"><Button variant="outline" onClick={exportAll}><FileDown className="w-4 h-4 mr-2" />Export CSV</Button><Button onClick={exportPdf}><FileDown className="w-4 h-4 mr-2" />Download PDF</Button></div></CardContent></Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Stat icon={Eye} label="Page views" value={metrics.views} note={`Last ${period} days`} />
        <Stat icon={Users} label="Unique sessions" value={metrics.visitors} note="Based on session IDs" />
        <Stat icon={Users} label="Registered users" value={data.users} note="All roles in user_roles" />
        <Stat icon={Mail} label="New subscribers" value={metrics.subscribers} note={`Last ${period} days`} />
        <Stat icon={FileText} label="Published blogs" value={metrics.publishedBlogs} note={`${metrics.drafts} drafts · all records`} />
        <Stat icon={Newspaper} label="News articles" value={metrics.news} note={`Published in last ${period} days`} />
        <Stat icon={Wrench} label="Tool uses" value={metrics.toolUses} note={`Last ${period} days`} />
        <Stat icon={Globe} label="Countries reached" value={metrics.countries.length} note="Countries with recorded views" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Ranking title="Top pages" icon={Eye} items={metrics.topPages} />
        <Ranking title="Devices" icon={Monitor} items={metrics.devices} />
        <Ranking title="Countries" icon={Globe} items={metrics.countries} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card><CardHeader><CardTitle className="text-base flex items-center gap-2"><FileText className="w-4 h-4 text-primary" />Recent blog content</CardTitle></CardHeader><CardContent className="space-y-3">
          {data.blogs.slice(0, 8).map((blog, index) => <div key={index} className="flex items-center justify-between gap-3 text-sm border-b border-border/50 pb-2 last:border-0"><span className="truncate font-medium">{blog.title}</span><Badge variant={blog.published ? "default" : "secondary"}>{blog.published ? "Published" : "Draft"}</Badge></div>)}
          {!data.blogs.length && <p className="text-sm text-muted-foreground">No blog records found.</p>}
        </CardContent></Card>
        <Card><CardHeader><CardTitle className="text-base flex items-center gap-2"><Mail className="w-4 h-4 text-primary" />Recent subscribers</CardTitle></CardHeader><CardContent className="space-y-3">
          {data.subscribers.slice(0, 8).map((subscriber, index) => <div key={index} className="flex items-center justify-between gap-3 text-sm border-b border-border/50 pb-2 last:border-0"><span className="truncate">{subscriber.email}</span><span className="text-xs text-muted-foreground whitespace-nowrap">{new Date(subscriber.created_at).toLocaleDateString()}</span></div>)}
          {!data.subscribers.length && <p className="text-sm text-muted-foreground">No new subscribers in this period.</p>}
        </CardContent></Card>
      </div>
      <Card><CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"><div><p className="font-semibold">Need detailed traffic analysis?</p><p className="text-sm text-muted-foreground">Open Analytics for live activity, hourly trends, geography and device breakdowns.</p></div><Button asChild variant="outline"><Link to="/admin/analytics">Open Analytics <ArrowLeft className="w-4 h-4 ml-2 rotate-180" /></Link></Button></CardContent></Card>
      <p className="text-xs text-muted-foreground">Data availability depends on visitor tracking, Supabase connectivity and table permissions. Unique sessions are an estimate based on recorded session IDs; this report does not claim Google Search Console, GA4, Core Web Vitals or competitor-ranking data unless those sources are connected.</p>
    </main>
  </div>;
};

export default Reports;

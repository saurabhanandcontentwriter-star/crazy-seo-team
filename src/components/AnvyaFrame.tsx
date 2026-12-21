import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Compass, Users, CalendarDays, Sparkles, LogIn, Home, HelpCircle } from "lucide-react";
import type { ReactNode } from "react";

const links = [
  { to: "/anvya", label: "Home", icon: Home },
  { to: "/anvya/explore", label: "Explore", icon: Compass },
  { to: "/anvya/communities", label: "Communities", icon: Users },
  { to: "/anvya/events", label: "Events", icon: CalendarDays },
  { to: "/anvya/premium", label: "Premium", icon: Sparkles },
];

export default function AnvyaFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const activePath = pathname.startsWith("/anvya/communities") ? "/anvya/communities"
    : pathname.startsWith("/anvya/events") ? "/anvya/events"
    : pathname.startsWith("/anvya/premium") ? "/anvya/premium"
    : pathname.startsWith("/anvya/explore") ? "/anvya/explore"
    : pathname === "/anvya" ? "/anvya" : "";

  return (
    <div className="anvya-app-frame min-h-screen">
      <header className="anvya-global-header">
        <div className="anvya-global-header-inner">
          <Link to="/anvya" className="anvya-brand" aria-label="ANVYA home">
            <span className="anvya-brand-mark">A</span>
            <span className="anvya-brand-copy"><strong>ANVYA</strong><small>Ideas connect us</small></span>
          </Link>
          <nav className="anvya-global-nav" aria-label="ANVYA main navigation">
            {links.map(({to,label,icon:Icon}) => (
              <Link key={to} to={to} aria-current={activePath===to?"page":undefined} className={activePath===to?"is-active":""}>
                <Icon size={16} strokeWidth={1.9}/><span>{label}</span>
              </Link>
            ))}
          </nav>
          <div className="anvya-header-actions">
            <Link to="/anvya/help" className="anvya-help-link"><HelpCircle size={16}/><span>Help</span></Link>
            <Link to="/anvya/login" className="anvya-header-cta"><LogIn size={16}/><span>Sign in</span><ArrowUpRight size={14}/></Link>
          </div>
        </div>
      </header>
      <div className="anvya-mobile-nav" aria-label="ANVYA mobile navigation">
        {links.map(({to,label,icon:Icon}) => (
          <Link key={to} to={to} aria-current={activePath===to?"page":undefined} className={activePath===to?"is-active":""}>
            <Icon size={17}/><span>{label}</span>
          </Link>
        ))}
      </div>
      <main className="anvya-framed-content">{children}</main>
      <footer className="anvya-global-footer">
        <Link to="/anvya" className="anvya-footer-brand">ANVYA</Link>
        <span>Ideas connect us. People move us forward.</span>
        <div><Link to="/anvya/help">Help centre</Link><Link to="/anvya/communities">Communities</Link><Link to="/anvya/login">Join ANVYA</Link></div>
      </footer>
      <style>{`
        .anvya-app-frame{--anvya-ink:#17223b;--anvya-muted:#69758d;--anvya-line:#e7ebf3;--anvya-violet:#6555dc;--anvya-cyan:#21a6b8;background:#f6f8fc;color:var(--anvya-ink);font-family:Inter,ui-sans-serif,system-ui,sans-serif}
        .anvya-global-header{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.92);border-bottom:1px solid rgba(224,230,241,.9);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
        .anvya-global-header-inner{width:min(1240px,calc(100% - 48px));height:76px;margin:auto;display:flex;align-items:center;gap:34px}
        .anvya-brand{display:inline-flex;align-items:center;gap:11px;text-decoration:none;color:inherit;flex-shrink:0}
        .anvya-brand-mark{display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:linear-gradient(145deg,#7466ef,#4b42b8);color:#fff;font-size:22px;font-weight:900;box-shadow:0 8px 20px #6555dc38}
        .anvya-brand-copy{display:grid;gap:1px}.anvya-brand-copy strong{font-size:17px;letter-spacing:.16em;font-weight:900}.anvya-brand-copy small{font-size:10px;color:#7b8498;letter-spacing:.04em}
        .anvya-global-nav{display:flex;align-items:center;justify-content:center;gap:5px;flex:1}
        .anvya-global-nav a,.anvya-help-link{display:inline-flex;align-items:center;gap:8px;padding:11px 13px;border-radius:12px;color:#657089;text-decoration:none;font-size:13px;font-weight:700;transition:background .18s,color .18s}
        .anvya-global-nav a:hover,.anvya-help-link:hover{background:#f2f3ff;color:#5146c6}
        .anvya-global-nav a.is-active{background:#efedff;color:#5146c6}
        .anvya-header-actions{display:flex;align-items:center;gap:10px;flex-shrink:0}
        .anvya-header-cta{display:inline-flex;align-items:center;gap:8px;padding:11px 16px;border-radius:12px;background:#5b50cc;color:white;text-decoration:none;font-size:13px;font-weight:800;box-shadow:0 7px 18px #5b50cc30;transition:transform .18s,background .18s}
        .anvya-header-cta:hover{background:#493eae;transform:translateY(-1px)}
        .anvya-mobile-nav{display:none}
        .anvya-framed-content{min-height:65vh;background:#f6f8fc}
        .anvya-framed-content>div{color:var(--anvya-ink)}
        .anvya-framed-content .container{max-width:1180px}
        .anvya-framed-content h1{color:#17223b;letter-spacing:-.045em;line-height:1.08}
        .anvya-framed-content h2,.anvya-framed-content h3{color:#202b45;letter-spacing:-.025em}
        .anvya-framed-content p{line-height:1.65}
        .anvya-framed-content input,.anvya-framed-content textarea,.anvya-framed-content select{border-color:#dfe5f0;border-radius:12px;background:#fff;box-shadow:0 1px 2px #17223b08}
        .anvya-framed-content input:focus,.anvya-framed-content textarea:focus,.anvya-framed-content select:focus{border-color:#8278e8;box-shadow:0 0 0 3px #7568e51c;outline:none}
        .anvya-framed-content [data-slot="card"],.anvya-framed-content .rounded-3xl.border,.anvya-framed-content .rounded-2xl.border{border-color:#e5eaf3;background:#fff;box-shadow:0 8px 28px #24345a0a}
        .anvya-framed-content [data-slot="card"]:hover{border-color:#d8dcf2}
        .anvya-framed-content button:not([data-variant="ghost"]){transition:transform .16s ease,box-shadow .16s ease}
        .anvya-framed-content button:focus-visible,.anvya-framed-content a:focus-visible{outline:3px solid #8175e866;outline-offset:2px}
        .anvya-framed-content img{border-radius:16px}
        .anvya-framed-content [class*="rounded-2xl"],.anvya-framed-content [class*="rounded-3xl"]{scroll-margin-top:100px}
        .anvya-framed-content [data-slot="card"],.anvya-framed-content .border.bg-card,.anvya-framed-content .bg-background.rounded-3xl{border-color:var(--anvya-line)}
        .anvya-global-footer{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:25px max(24px,calc((100% - 1192px)/2));border-top:1px solid #e6eaf2;background:#fff;color:#7b8498;font-size:12px}
        .anvya-footer-brand{color:#5146c6;font-size:15px;font-weight:900;letter-spacing:.17em;text-decoration:none}
        .anvya-global-footer>div{display:flex;gap:20px}.anvya-global-footer a:not(.anvya-footer-brand){color:#657089;text-decoration:none;font-weight:650}.anvya-global-footer a:hover{color:#5146c6}
        @media(max-width:900px){.anvya-global-header-inner{width:calc(100% - 32px);gap:18px}.anvya-global-nav{gap:0}.anvya-global-nav a{padding:10px 9px}.anvya-global-nav a span{display:none}.anvya-global-nav a.is-active span{display:inline}.anvya-global-nav a.is-active{white-space:nowrap}}
        @media(max-width:640px){.anvya-global-header-inner{height:66px;width:calc(100% - 28px);gap:10px}.anvya-brand-mark{width:38px;height:38px;border-radius:12px}.anvya-brand-copy strong{font-size:15px}.anvya-brand-copy small{font-size:9px}.anvya-global-nav,.anvya-help-link{display:none}.anvya-header-actions{margin-left:auto}.anvya-header-cta{padding:10px 12px}.anvya-mobile-nav{position:sticky;top:66px;z-index:40;display:flex;justify-content:space-around;gap:4px;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);border-bottom:1px solid #e7ebf3;backdrop-filter:blur(16px);overflow-x:auto}.anvya-mobile-nav a{display:flex;flex:1;min-width:58px;flex-direction:column;align-items:center;gap:4px;padding:7px 4px;border-radius:11px;color:#78839a;text-decoration:none;font-size:10px;font-weight:750;white-space:nowrap}.anvya-mobile-nav a.is-active{background:#efedff;color:#5146c6}.anvya-global-footer{flex-wrap:wrap;justify-content:center;text-align:center;padding:22px 16px;gap:10px}.anvya-global-footer>span{width:100%;order:3}.anvya-global-footer>div{gap:14px;flex-wrap:wrap;justify-content:center}.anvya-framed-content{min-height:60vh}}
        @media(prefers-reduced-motion:reduce){.anvya-app-frame *{scroll-behavior:auto!important;transition:none!important}}
      `}</style>
    </div>
  );
}

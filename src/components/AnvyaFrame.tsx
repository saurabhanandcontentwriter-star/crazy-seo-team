import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Compass, Users, CalendarDays, Sparkles, LogIn } from "lucide-react";
import type { ReactNode } from "react";

export default function AnvyaFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const links = [
    { to: "/anvya/explore", label: "Explore", icon: Compass },
    { to: "/anvya/communities", label: "Communities", icon: Users },
    { to: "/anvya/events", label: "Events", icon: CalendarDays },
    { to: "/anvya/premium", label: "Premium", icon: Sparkles },
  ];
  return (
    <div className="anvya-app-frame min-h-screen">
      <header className="anvya-global-header">
        <div className="anvya-global-header-inner">
          <Link to="/anvya" className="anvya-brand" aria-label="ANVYA home">
            <span className="anvya-brand-mark">A</span>
            <span className="anvya-brand-copy"><strong>ANVYA</strong><small>Ideas connect us</small></span>
          </Link>
          <nav className="anvya-global-nav" aria-label="ANVYA navigation">
            {links.map(({to,label,icon:Icon}) => (
              <Link key={to} to={to} aria-current={pathname===to?"page":undefined} className={pathname===to?"is-active":""}>
                <Icon size={15} />{label}
              </Link>
            ))}
          </nav>
          <Link to="/anvya/login" className="anvya-header-cta"><LogIn size={15}/> Sign in <ArrowUpRight size={14}/></Link>
        </div>
      </header>
      <div className="anvya-page-ribbon" aria-label="ANVYA community platform">
        <div className="anvya-page-ribbon-copy"><span>THE SPACE TO</span><strong>Discover. Create. Connect.</strong><small>Ideas, people and possibilities — together.</small></div>
        <div className="anvya-page-ribbon-art" role="img" aria-label="Abstract collaborative creative workspace"/>
        <div className="anvya-ribbon-orb anvya-ribbon-orb-one"/><div className="anvya-ribbon-orb anvya-ribbon-orb-two"/>
      </div>
      <main className="anvya-framed-content">{children}</main>
      <footer className="anvya-global-footer">
        <Link to="/anvya" className="anvya-footer-brand">ANVYA</Link>
        <span>Ideas connect us. People move us forward.</span>
        <div><Link to="/anvya/help">Help</Link><Link to="/anvya/communities">Communities</Link><Link to="/anvya/login">Join ANVYA</Link></div>
      </footer>
    </div>
  );
}

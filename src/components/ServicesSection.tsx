import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, Sparkles, FileText, Newspaper, BookOpen, UserCheck, PenTool, MousePointerClick, Code2, RotateCw, Check } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { servicesByCategory, categoryOrder, type ServiceCategory, type ServiceDef } from "@/data/services";

const ICONS: Record<ServiceCategory, typeof Search> = {
  "SEO Services": Search,
  "AI SEO Services": Sparkles,
  "Content Writing": FileText,
  "Article Writing": Newspaper,
  "Blog Writing": BookOpen,
  "Ghostwriting": UserCheck,
  "Copywriting": PenTool,
  "Google Ads": MousePointerClick,
  "AI Software Development": Code2,
};

const GRADIENTS: Record<ServiceCategory, string> = {
  "SEO Services": "from-[hsl(230,80%,56%)] to-[hsl(270,80%,60%)]",
  "AI SEO Services": "from-[hsl(270,80%,55%)] to-[hsl(330,80%,55%)]",
  "Content Writing": "from-[hsl(200,80%,50%)] to-[hsl(230,80%,56%)]",
  "Article Writing": "from-[hsl(145,60%,45%)] to-[hsl(200,80%,50%)]",
  "Blog Writing": "from-[hsl(190,70%,45%)] to-[hsl(230,80%,56%)]",
  "Ghostwriting": "from-[hsl(280,70%,55%)] to-[hsl(330,80%,55%)]",
  "Copywriting": "from-[hsl(330,80%,55%)] to-[hsl(15,90%,55%)]",
  "Google Ads": "from-[hsl(40,90%,55%)] to-[hsl(15,90%,55%)]",
  "AI Software Development": "from-[hsl(230,80%,56%)] to-[hsl(330,80%,55%)]",
};

const TAGLINE: Record<ServiceCategory, string> = {
  "SEO Services": "Rank #1 on Google with AI-powered SEO.",
  "AI SEO Services": "Win visibility in ChatGPT, Gemini, Claude & Perplexity.",
  "Content Writing": "SEO + AI-optimized content that ranks and converts.",
  "Article Writing": "Research-grade articles that earn links and AI citations.",
  "Blog Writing": "Weekly blog programs that compound traffic month after month.",
  "Ghostwriting": "Thought leadership content in your authentic voice.",
  "Copywriting": "Conversion copy backed by research and proven frameworks.",
  "Google Ads": "Profitable PPC across Search, Shopping, YouTube & PMax.",
  "AI Software Development": "Custom AI apps, agents, chatbots and SaaS platforms.",
};

function ServiceFlipCard({ service, gradient }: { service: ServiceDef; gradient: string }) {
  const [flipped, setFlipped] = useState(false);
  const Icon = ICONS[service.category];

  return (
    <article className="service-flip-card group h-[270px] [perspective:1200px]">
      <div className={`service-flip-inner relative h-full w-full rounded-2xl ${flipped ? "is-flipped" : ""}`}>
        <div className="service-flip-face service-flip-front absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-[0_8px_24px_-12px_hsl(var(--foreground)/0.22)] transition-shadow duration-500 group-hover:shadow-[0_20px_45px_-18px_hsl(var(--primary)/0.45)]">
          <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${gradient}`} />
          <div className="mb-4 flex items-start justify-between">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg shadow-primary/20`}>
              <Icon size={20} />
            </div>
            <span className="rounded-full border border-border/70 bg-background/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Explore service</span>
          </div>
          <div className="flex-1">
            <h3 className="mb-2 text-lg font-bold leading-snug text-foreground">{service.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{service.tagline}</p>
          </div>
          <button
            type="button"
            onClick={() => setFlipped(true)}
            aria-label={`View details for ${service.title}`}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[hsl(270,80%,60%)] px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Discover more <RotateCw size={15} />
          </button>
        </div>

        <div className="service-flip-face service-flip-back absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-primary/30 bg-card p-5 shadow-[0_18px_45px_-16px_hsl(var(--primary)/0.4)]">
          <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${gradient}`} />
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">What’s included</p>
            <button type="button" onClick={() => setFlipped(false)} aria-label={`Flip ${service.title} card back`} className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <RotateCw size={14} />
            </button>
          </div>
          <h3 className="mb-2 text-base font-bold leading-snug text-foreground">{service.title}</h3>
          <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{service.description}</p>
          <ul className="mb-3 flex-1 space-y-1.5 overflow-hidden">
            {service.features.slice(0, 3).map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-xs text-foreground/85">
                <Check size={14} className="mt-0.5 shrink-0 text-primary" />
                <span className="line-clamp-1">{feature}</span>
              </li>
            ))}
          </ul>
          <Link to={`/services/${service.slug}`} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[hsl(270,80%,60%)] px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            Explore Service <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}

const ServicesSection = () => {
  const grouped = servicesByCategory();

  return (
    <>
      <Helmet>
        <title>Services — AI SEO, GEO, Content, Google Ads & AI Development | Crazy SEO Team</title>
        <meta
          name="description"
          content="Complete services hub: Technical & AI SEO, GEO/AEO/LLM SEO, content & blog writing, ghostwriting, copywriting, Google Ads, and custom AI software development."
        />
        <link rel="canonical" href="/services" />
      </Helmet>

      <style>{`
        .service-flip-inner {
          transform-style: preserve-3d;
          transition: transform 750ms cubic-bezier(0.2, 0.75, 0.25, 1);
        }
        .service-flip-face {
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
        }
        .service-flip-back {
          transform: rotateY(180deg);
        }
        .service-flip-inner.is-flipped {
          transform: rotateY(180deg);
        }
        @media (hover: hover) and (pointer: fine) {
          .service-flip-card:hover .service-flip-inner {
            transform: rotateY(180deg);
          }
          .service-flip-card:hover .service-flip-inner.is-flipped {
            transform: rotateY(180deg);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .service-flip-inner {
            transition-duration: 1ms;
          }
        }
      `}</style>

      <section id="services" className="py-16 px-4">
        <div className="container mx-auto">
          <p className="mb-2 text-center text-sm font-semibold text-primary">Our Expertise</p>
          <h1 className="mb-3 text-center text-3xl font-black text-foreground md:text-5xl">
            Complete <span className="gradient-text">Services Hub</span>
          </h1>
          <p className="mx-auto mb-12 max-w-2xl text-center text-muted-foreground">
            55+ specialized services across SEO, AI search, content, Google Ads, and AI software development — built for 2026.
          </p>

          {categoryOrder.map((cat) => {
            const items = grouped[cat] || [];
            const Icon = ICONS[cat];
            const gradient = GRADIENTS[cat];
            return (
              <div key={cat} className="mb-14">
                <div className="mb-5 flex items-center gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-r ${gradient} shadow-lg shadow-primary/15`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground md:text-3xl">{cat}</h2>
                    <p className="text-sm text-muted-foreground">{TAGLINE[cat]}</p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((service) => (
                    <ServiceFlipCard key={service.slug} service={service} gradient={gradient} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
};

export default ServicesSection;

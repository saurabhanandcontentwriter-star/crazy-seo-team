import React from "react";

const copy: Record<string, {title:string; intro:string; points:string[]; faqs?: {q:string; a:string}[]}> = {
  about: {
    title: "How we approach SEO and AI search",
    intro: "Search has become more varied, but the fundamentals still matter: a site needs to be crawlable, useful, easy to understand and connected to a clear business goal. We combine technical work, content, internal linking, structured data and measurement rather than chasing a single SEO trick.",
    points: [
      "Technical SEO: crawlability, indexation, metadata, canonical URLs, structured data, internal links, redirects and performance.",
      "AI-search optimization: clear information, useful answers, strong topical coverage and trustworthy sources that make a site easier for modern search systems to interpret.",
      "Content strategy: search-intent mapping, useful service pages, topic clusters, FAQs and editorial updates based on what people actually need to know.",
      "Measurement: traffic, conversions, page performance and search visibility are reviewed together so decisions are based on business outcomes, not one ranking number."
    ]
  },
  services: {
    title: "SEO and AI-search work built around real business needs",
    intro: "Good SEO is more than adding keywords. It connects technical health, useful content, site structure, authority, user experience and measurement. Our work is designed around the pages that matter to a business and the people trying to find them.",
    points: [
      "AI-search and semantic work improve topical coverage, relationships between important concepts and content structure.",
      "Technical SEO addresses crawlability, indexation, canonicalization, site architecture, structured data and Core Web Vitals.",
      "GEO and AEO focus on clear answers, useful question coverage and information that can be understood in answer-focused search experiences.",
      "Content and digital marketing support can connect service pages, articles, case studies and conversion paths into a clearer site journey."
    ]
  },
  "seo-tools": {
    title: "Practical SEO tools for repeatable checks",
    intro: "Our tools help marketers and developers handle repeatable checks faster. They are meant to support human review, not replace technical judgment or real performance data.",
    points: [
      "SEO Audit reviews page-level signals such as title tags, descriptions, canonical URLs, headings, image alternatives, internal links, crawl directives and structured data.",
      "Keyword Research develops topic and search-intent ideas. It does not report verified search volume, CPC or ranking difficulty unless a connected data source is explicitly used.",
      "Metadata, SERP Preview and Schema Generator help prepare page titles, descriptions, social metadata and JSON-LD. Generated markup must match the page's visible, factual content.",
      "Robots.txt and Sitemap tools help create crawler directives and XML URL lists. Always validate the output against the site's real routes before publishing.",
      "AEO, GEO and LLM checks review answer clarity, entity context, crawlability and machine-readable signals. Their scores are diagnostic heuristics, not a prediction of rankings or AI citations.",
      "NLP and Internal Link checks help identify topical language, entities and linking opportunities for editorial review."
    ],
    faqs: [
      { q: "Which SEO tools are available?", a: "The public toolkit includes SEO Audit, AEO Checker, GEO Checker, LLM Checker, Keyword Research, Meta Generator, Schema Generator, Robots.txt Generator, Sitemap Generator, SERP Preview, NLP Analyzer and Internal Link Checker." },
      { q: "Do the AEO, GEO and LLM checkers guarantee AI citations?", a: "No. They review observable page signals and provide diagnostic guidance. No checker can guarantee that Google, ChatGPT, Gemini, Perplexity or another AI system will cite or recommend a website." },
      { q: "Does keyword research show verified search volume?", a: "The current keyword workflow can surface autocomplete suggestions and intent ideas. It does not claim verified search volume, CPC or difficulty metrics without a licensed keyword-data source." },
      { q: "Should generated schema be published without review?", a: "No. Review every generated property and ensure it accurately describes visible page content and the real organization, service or article before publishing." }
    ]
  },
  "ai-tools": {
    title: "AI tools for SEO, content and search growth",
    intro: "AI tools are most useful when they remove repetitive work while keeping strategy, facts and editorial judgment under human control. Crazy SEO Team's AI SEO tools combine content workflows with technical SEO, semantic optimization and AI-search visibility checks.",
    points: [
      "Article AI supports first drafts and content workflows. Human review remains necessary for factual accuracy, originality, useful examples, source checks and editorial quality.",
      "The Meta workflow prepares title tags, descriptions, canonical and social metadata. Treat character guidance as an editorial aid rather than a guarantee of how search snippets will appear.",
      "The Schema workflow creates JSON-LD starters for supported types. Only publish properties that are accurate and supported by visible page content.",
      "The Sitemap workflow creates an XML starting point. Confirm that every included URL is canonical, indexable and intended for public discovery.",
      "The Audit workflow checks selected SEO and readability signals. Its findings are a starting point for review, not a substitute for Search Console, analytics, server logs or real-user performance data.",
      "Use AI-generated content as an assistant to research and drafting, not as an automatic publishing system. Verify claims, cite primary sources and add genuine first-hand expertise."
    ],
    faqs: [
      { q: "What can I do with the AI SEO Toolkit?", a: "The current toolkit provides Article AI, Meta, Schema, Sitemap and Audit workflows to support content drafting and repeatable SEO tasks." },
      { q: "Can AI-generated articles be published without editing?", a: "They should be reviewed and improved by a knowledgeable editor. Verify factual claims, sources, originality, search intent and usefulness before publication." },
      { q: "Does the toolkit guarantee higher rankings?", a: "No. Tools can support research, drafting and technical checks, but rankings depend on many factors including relevance, competition, technical accessibility, content quality and external signals." },
      { q: "What is the difference between SEO, AEO, GEO and LLM optimization?", a: "SEO supports discovery in search engines; AEO structures useful direct answers; GEO improves clarity and source context for generative search; LLM optimization focuses on consistent, understandable and retrievable information. None guarantees inclusion or citations." }
    ]
  },
  results: {
    title: "SEO reporting should explain what changed",
    intro: "A useful SEO report should answer three questions: what changed, why it changed and what we should do next. We look at search visibility alongside traffic, conversions, technical improvements and the pages that support the business.",
    points: [
      "Track organic clicks, impressions, conversions and important landing pages in Search Console and analytics.",
      "Separate technical improvements from content and authority work so teams can understand what changed and why.",
      "Monitor high-value service and product pages instead of relying only on site-wide averages.",
      "Use repeatable audits and reporting to turn findings into prioritized developer, content and marketing actions."
    ]
  },
  news: {
    title: "SEO and AI news with context",
    intro: "Search and AI platforms change quickly. This section is intended to explain developments in plain language and separate confirmed announcements from commentary. For important production changes, always check the original source and your own site data.",
    points: [
      "Google Search and AI-search changes can affect how pages are discovered, displayed and measured.",
      "AI product announcements can change content, automation and workflow capabilities.",
      "Technical SEO updates should be evaluated against the site's own crawl, indexation and performance data.",
      "Source links and publication dates help readers understand when a development was reported and where the underlying information originated."
    ]
  },
  faq: {
    title: "Frequently asked questions about SEO and AI search",
    intro: "These answers cover common questions about SEO, website performance, AI search optimization and digital growth. SEO outcomes vary by website, competition, content quality and implementation. Treat these answers as practical guidance and validate technical changes with your own analytics and Search Console data.",
    points: [
      "SEO combines technical accessibility, useful content, internal linking, authority and a clear site structure.",
      "AI-search optimization benefits from accurate entities, concise answers, topical depth, trustworthy information and strong technical foundations.",
      "Structured data helps search engines understand eligible page content, but it does not guarantee a particular search appearance.",
      "Performance improvements should be measured using real-user Core Web Vitals and controlled tests rather than a single lab score."
    ]
  }
};

export default function SEOContentBlock({ page }: { page: keyof typeof copy }) {
  const data = copy[page];
  return (
    <section className="border-t border-border bg-secondary/20 py-14 px-4">
      <div className="container mx-auto max-w-5xl">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">{data.title}</h2>
        <p className="text-base md:text-lg leading-8 text-muted-foreground max-w-4xl">{data.intro}</p>
        <div className="mt-7 grid md:grid-cols-2 gap-4">
          {data.points.map((point, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm md:text-base leading-7 text-muted-foreground">{point}</p>
            </div>
          ))}
        </div>
        {data.faqs?.length ? (
          <div className="mt-12">
            <h3 className="text-xl md:text-2xl font-bold text-foreground mb-5">Frequently asked questions</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {data.faqs.map((faq) => (
                <article key={faq.q} className="rounded-xl border border-border bg-card p-5">
                  <h4 className="font-semibold text-foreground">{faq.q}</h4>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{faq.a}</p>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

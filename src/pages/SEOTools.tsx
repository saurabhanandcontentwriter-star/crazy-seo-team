import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOToolsGrid from "@/components/SEOToolsGrid";
import SEOToolsSection from "@/components/SEOToolsSection";
import ToolsCloudRunner from "@/components/ToolsCloudRunner";
import SEOContentBlock from "@/components/SEOContentBlock";

const SEOTools = () => (
  <div className="min-h-screen">
    <Helmet>
      <title>Free SEO Tools: Audit, AEO, GEO & LLM Checker | Crazy SEO Team</title>
      <meta name="description" content="Check website SEO, AEO, GEO and LLM-readiness with practical tools for audits, keywords, metadata, schema, robots.txt, sitemaps, SERP previews, NLP and internal links." />
      <link rel="canonical" href="https://crazyseoteam.in/seo-tools" />
    </Helmet>
    <Navbar />
    <div className="pt-16">
      <SEOToolsGrid />
      <ToolsCloudRunner />
      <div id="seo-tools-interactive">
        <SEOToolsSection />
      </div>
      <SEOContentBlock page="seo-tools" />
    </div>
    <Footer />
  </div>
);

export default SEOTools;

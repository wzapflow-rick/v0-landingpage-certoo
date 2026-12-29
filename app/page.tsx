import { MetaMarketingPreferences } from "@/components/zapflow/meta-marketing-preferences"
import { FinalCta, SiteFooter } from "@/components/zapflow/closing"
import { Faq } from "@/components/zapflow/faq"
import { InteractiveDemo } from "@/components/zapflow/interactive-demo"
import { Hero } from "@/components/zapflow/hero"
import { MobileCtaBar } from "@/components/zapflow/mobile-cta-bar"
import { Pricing } from "@/components/zapflow/pricing"
import { SiteHeader } from "@/components/zapflow/site-header"
import { VideoShowcase } from "@/components/zapflow/video-showcase"

export default function Home() {
  return (
    <div className="pb-24 font-sans md:pb-0">
      <MetaMarketingPreferences active={true} route="/" />
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Ir para o conteúdo
      </a>
      <SiteHeader />
      <main id="conteudo">
        <Hero />
        <div id="como-funciona" className="scroll-mt-20">
          <InteractiveDemo />
        </div>
        <VideoShowcase />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <MobileCtaBar />
    </div>
  )
}

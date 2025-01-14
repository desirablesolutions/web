import { Header } from '@/views/components/header'
import { Hero } from '@/views/components/hero'
import { Technology } from '@/views/components/technology'
import { Services } from '@/views/components/services'
import { Projects } from '@/views/components/projects'
import { Vision } from '@/views/components/vision'
//import { Agents } from '@/components/agents'
import { Campaigns } from '@/views/components/campaigns'
import { Publications } from '@/views/components/publications'
import { Testimonials } from '@/views/components/testimonials'
import { Footer } from '@/views/components/footer'
import { SiteWrapper } from '@/views/components/layout/site-wrapper'
import { ThemeProvider } from '@/views/components/theme-provider'
import { Agents } from "@/views/components/agents"
import { MarketingMetrics } from '@/views/components/marketing-metrics'


export default function Home() {
  return (
    <ThemeProvider>
      <SiteWrapper>
        <Header />
        <main>
          <Hero />
          <Agents />
          <Technology />
          <Services />
          <Projects />
          <MarketingMetrics/>
          <Vision />
          <Campaigns />
          <Publications />
          <Testimonials />
        </main>
        <Footer />
      </SiteWrapper>
    </ThemeProvider>
  )
}


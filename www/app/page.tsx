import { Header } from '../components/header'
import { Hero } from '../components/hero'
import { Technology } from '../components/technology'
import { Services } from '../components/services'
import { Projects } from '../components/projects'
import { Vision } from '../components/vision'
//import { Agents } from '@/components/agents'
import { Campaigns } from '../components/campaigns'
import { Publications } from '../components/publications'
import { Testimonials } from '../components/testimonials'
import { Footer } from '../components/footer'
import { SiteWrapper } from '../components/layout/site-wrapper'
import { ThemeProvider } from '../components/theme-provider'
import { Agents } from "../components/agents"
import { MarketingMetrics } from '../components/marketing-metrics'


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


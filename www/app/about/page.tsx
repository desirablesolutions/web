import { Header } from '../../components/header'
import { Hero } from '../../components/hero'
import { Technology } from '../../components/technology'
import { Services } from '../../components/services'
import { Projects } from '../../components/projects'
import { Vision } from '../../components/vision'
//import { Agents } from '@/components/agents'
import { Campaigns } from '../../components/campaigns'
import { Publications } from '../../components/publications'
import { Testimonials } from '../../components/testimonials'
import { Footer } from '../../components/footer'
import { SiteWrapper } from '../../components/layout/site-wrapper'
import { ThemeProvider } from '../../components/theme-provider'



export default function Home() {
  return (
    <ThemeProvider>
      <SiteWrapper>
        <Header />
        <main>
          <Hero />
          <Technology />
          <Services />
          <Projects />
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


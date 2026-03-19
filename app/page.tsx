import Navbar        from './components/Navbar'
import Hero          from './components/Hero'
import Ticker        from './components/Ticker'
import Intro         from './components/Intro'
import FullBleedImage from './components/FullBleedImage'
import Spices        from './components/Spices'
import WhyUs         from './components/WhyUs'
import Contact       from './components/Contact'
import Footer        from './components/Footer'

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Ticker />
        <Intro />
        <Spices />
        <FullBleedImage />
        <WhyUs />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

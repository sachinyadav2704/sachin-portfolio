import SEO from '../components/SEO';
import Hero from '../components/sections/Hero';
import Stats from '../components/sections/Stats';
import Recruiter from '../components/sections/Recruiter';
import Work from '../components/sections/Work';
import Playground from '../components/sections/Playground';
import Experience from '../components/sections/Experience';
import Testimonials from '../components/sections/Testimonials';
import Skills from '../components/sections/Skills';
import About from '../components/sections/About';
import TerminalSection from '../components/sections/TerminalSection';
import Contact from '../components/sections/Contact';
import Marquee from '../components/visuals/Marquee';

export default function Home() {
   return (
      <>
         <SEO />
         <Hero />
         <Marquee />
         <Recruiter />
         <div className="pt-16">
            <Stats />
         </div>
         <Work />
         <Playground />
         <Experience />
         <Testimonials />
         <Skills />
         <About />
         <TerminalSection />
         <Contact />
      </>
   );
}

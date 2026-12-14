import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import PremiumLoader from './components/loader/PremiumLoader';
import Navbar from './components/navbar/Navbar';
import Hero from './components/hero/Hero';
import About from './components/about/About';
import Programs from './components/programs/Programs';
import Facilities from './components/facilities/Facilities';
import Equipment from './components/equipment/Equipment';
import PersonalTraining from './components/personal-training/PersonalTraining';
import Membership from './components/membership/Membership';
import Gallery from './components/gallery/Gallery';
import Testimonials from './components/testimonials/Testimonials';
import FAQ from './components/faq/FAQ';
import Contact from './components/contact/Contact';
import Footer from './components/footer/Footer';
import AdminApp from './admin/AdminApp';
import { useLenis } from './hooks/useLenis';

function PublicSite() {
  const [isLoading, setIsLoading] = useState(true);
  // Flips true when the loader's panels start splitting (not when they
  // finish) — see PremiumLoader's onExitStart — so Hero's entrance reads
  // as one continuous motion with the reveal instead of starting after it.
  const [isRevealed, setIsRevealed] = useState(false);
  useLenis();

  return (
    <>
      {isLoading && (
        <PremiumLoader
          onExitStart={() => setIsRevealed(true)}
          onFinish={() => setIsLoading(false)}
        />
      )}

      <Navbar />

      {/*
        Main content is always mounted (never conditional on isLoading) so
        it's already painted underneath the loader — the split-panel exit
        reveals a fully-rendered page instead of triggering content to pop
        in after the fact.

        All 14 features are now built, in section-flow order.
      */}
      <main id="main-content">
        <Hero isReady={isRevealed} />
        <About />
        <Programs />
        <Facilities />
        <Equipment />
        <PersonalTraining />
        <Membership />
        <Gallery />
        <Testimonials />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="/*" element={<PublicSite />} />
    </Routes>
  );
}

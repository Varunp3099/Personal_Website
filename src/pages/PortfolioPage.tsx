import React, { useEffect } from 'react';
import { Navbar } from '../components/portfolio/Navbar';
import { HeroSection } from '../components/portfolio/HeroSection';
import { AboutSection } from '../components/portfolio/AboutSection';
import { SkillsSection } from '../components/portfolio/SkillsSection';
import { ProjectsSection } from '../components/portfolio/ProjectsSection';
import { ApproachSection } from '../components/portfolio/ApproachSection';
import { JourneySection } from '../components/portfolio/JourneySection';
import { AchievementsSection } from '../components/portfolio/AchievementsSection';
import { ContactSection } from '../components/portfolio/ContactSection';
import { Footer } from '../components/portfolio/Footer';
import { usePortfolio } from '../context/PortfolioContext';

export const PortfolioPage: React.FC = () => {
  const { data } = usePortfolio();

  useEffect(() => {
    document.title = `${data.siteContent.name} — ${data.siteContent.roleSubtitle}`;
  }, [data.siteContent.name, data.siteContent.roleSubtitle]);

  return (
    <div className="min-h-screen bg-midnight text-ink-primary">
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ApproachSection />
        <JourneySection />
        <AchievementsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

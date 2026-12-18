import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, MapPin, Target } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PillarIcon } from '../shared/IconMapper';

export const AboutSection: React.FC = () => {
  const { data } = usePortfolio();
  const { siteContent } = data;

  return (
    <section id="about" className="relative border-t border-line-subtle/60 bg-deep/45 py-24 lg:py-28">
      <div className="section-container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <p className="tech-label">{siteContent.aboutLabel}</p>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-ink-primary sm:text-4xl">
              {siteContent.aboutHeading}
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-secondary">
              {siteContent.aboutParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </motion.div>

          {/* Compact Profile Facts Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-line-subtle bg-elevated/85 p-6 shadow-card sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet-neural">
                Profile Snapshot
              </p>

              <div className="mt-5 divide-y divide-line-subtle/70">
                <div className="flex items-start gap-3.5 py-4 first:pt-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-electric/30 bg-cyan-electric/10 text-cyan-electric">
                    <MapPin className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                      Location
                    </p>
                    <p className="mt-1 text-sm font-medium text-ink-primary">
                      {siteContent.aboutLocation}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 py-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-neural/30 bg-violet-neural/10 text-violet-neural">
                    <GraduationCap className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                      Education
                    </p>
                    <p className="mt-1 text-sm font-medium text-ink-primary">
                      {siteContent.aboutEducation}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 py-4 last:pb-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lime-signal/30 bg-lime-signal/10 text-lime-signal">
                    <Target className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                      Core Focus
                    </p>
                    <p className="mt-1 text-sm font-medium text-ink-primary">
                      {siteContent.aboutFocus}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 3 Capability Pillar Cards */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          {siteContent.aboutPillars.map((pillar, idx) => (
            <motion.div
              key={pillar.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="group rounded-2xl border border-line-subtle bg-elevated/65 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-electric/45 hover:bg-elevated"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-bright bg-deep text-cyan-electric transition-colors group-hover:border-cyan-electric/50 group-hover:shadow-glow-cyan">
                <PillarIcon icon={pillar.icon} className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-heading text-lg font-semibold text-ink-primary">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                {pillar.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

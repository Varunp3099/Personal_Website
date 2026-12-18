import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

export const ApproachSection: React.FC = () => {
  const { data } = usePortfolio();
  const { siteContent, approachStages } = data;

  return (
    <section id="approach" className="relative border-t border-line-subtle/60 bg-midnight py-24 lg:py-28">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="tech-label">{siteContent.approachLabel}</p>
          <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-ink-primary sm:text-4xl">
            {siteContent.approachHeading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            {siteContent.approachSubtext}
          </p>
        </motion.div>

        {/* Horizontal pipeline on desktop, vertical stack on mobile */}
        <div className="relative mt-14">
          {/* Desktop horizontal connector line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-7 hidden h-[2px] bg-gradient-to-r from-cyan-electric/50 via-violet-neural/60 to-lime-signal/50 lg:block"
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            {approachStages.map((stage, idx) => (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="relative flex flex-row gap-4 lg:flex-col lg:gap-0"
              >
                {/* Step Node */}
                <div className="relative z-10 flex flex-col items-center lg:items-start">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-electric/45 bg-elevated font-mono text-sm font-semibold text-cyan-electric shadow-glow-cyan">
                    {stage.step}
                  </div>
                  {idx < approachStages.length - 1 && (
                    <div className="mt-2 h-full w-[2px] bg-gradient-to-b from-cyan-electric/45 to-line-subtle lg:hidden" />
                  )}
                </div>

                {/* Card Content */}
                <div className="flex-1 rounded-2xl border border-line-subtle bg-elevated/65 p-5 transition-colors hover:border-violet-neural/50 lg:mt-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-lg font-semibold text-ink-primary">
                      {stage.title}
                    </h3>
                    {idx < approachStages.length - 1 && (
                      <ArrowRight className="hidden h-4 w-4 text-ink-muted lg:block" />
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {stage.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { motion } from 'framer-motion';
import { usePortfolio } from '../../context/PortfolioContext';
import { SkillCategoryIcon } from '../shared/IconMapper';

export const SkillsSection: React.FC = () => {
  const { data } = usePortfolio();
  const { siteContent, skillCategories } = data;

  return (
    <section id="skills" className="relative border-t border-line-subtle/60 bg-midnight py-24 lg:py-28">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="tech-label">{siteContent.skillsLabel}</p>
          <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-ink-primary sm:text-4xl">
            {siteContent.skillsHeading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            {siteContent.skillsSubtext}
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className={`group flex flex-col rounded-2xl border border-line-subtle bg-elevated/70 p-6 transition-all duration-300 hover:border-cyan-electric/45 hover:bg-elevated ${
                cat.skills.length >= 7 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line-bright bg-deep text-cyan-electric transition-colors group-hover:border-cyan-electric/50 group-hover:text-cyan-electric">
                  <SkillCategoryIcon icon={cat.icon} className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-lg font-semibold leading-snug text-ink-primary">
                  {cat.name}
                </h3>
              </div>

              {cat.description && (
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  {cat.description}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                {cat.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-line-subtle bg-midnight/75 px-3 py-1.5 font-mono text-xs text-ink-primary transition-colors group-hover:border-line-bright"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

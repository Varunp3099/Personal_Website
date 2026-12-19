import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpDown,
  Briefcase,
  Calendar,
  GraduationCap,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { JourneyCategory } from '../../types/portfolio';
import {
  formatJourneyDateRange,
  isEducationOrExperience,
  JourneySortOrder,
  sortJourneyEntries,
} from '../../utils/journey';

const CATEGORY_META: Record<
  JourneyCategory,
  { icon: React.ReactNode; badgeClass: string; dotClass: string }
> = {
  Education: {
    icon: <GraduationCap className="h-4 w-4" />,
    badgeClass: 'border-cyan-electric/35 bg-cyan-electric/10 text-cyan-electric',
    dotClass: 'bg-cyan-electric shadow-[0_0_10px_#48D6E8]',
  },
  Experience: {
    icon: <Briefcase className="h-4 w-4" />,
    badgeClass: 'border-lime-signal/35 bg-lime-signal/10 text-lime-signal',
    dotClass: 'bg-lime-signal shadow-[0_0_10px_#B7F36B]',
  },
};

export const JourneySection: React.FC = () => {
  const { data } = usePortfolio();
  const { siteContent, journeyEntries } = data;
  const [sortOrder, setSortOrder] = useState<JourneySortOrder>('desc');

  const sortedEntries = useMemo(
    () =>
      sortJourneyEntries(
        journeyEntries.filter((entry) => isEducationOrExperience(entry.category)),
        sortOrder
      ),
    [journeyEntries, sortOrder]
  );

  return (
    <section id="journey" className="relative border-t border-line-subtle/60 bg-deep/45 py-24 lg:py-28">
      <div className="section-container">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <p className="tech-label">{siteContent.journeyLabel}</p>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-ink-primary sm:text-4xl">
              {siteContent.journeyHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              {siteContent.journeySubtext}
            </p>
          </motion.div>

          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-line-subtle bg-elevated/80 px-4 py-2 font-mono text-xs text-ink-secondary transition-colors hover:border-cyan-electric/50 hover:text-cyan-electric sm:self-auto"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-cyan-electric" />
            {sortOrder === 'desc' ? 'Newest first' : 'Oldest first'}
          </button>
        </div>

        <div className="relative mt-12 pl-6 sm:pl-9">
          {/* Vertical Spine */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[7px] top-2 w-[2px] bg-gradient-to-b from-cyan-electric/60 via-violet-neural/50 to-line-subtle sm:left-[11px]"
          />

          <div className="space-y-6">
            {sortedEntries.map((entry, idx) => {
              const meta = CATEGORY_META[entry.category] ?? CATEGORY_META.Education;
              const formattedDate = formatJourneyDateRange(entry);

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24) }}
                  className="relative"
                >
                  {/* Dot on spine */}
                  <span
                    className={`absolute -left-[22px] top-6 h-3 w-3 rounded-full ring-4 ring-midnight sm:-left-[30px] sm:h-3.5 sm:w-3.5 ${meta.dotClass}`}
                  />

                  <div className="rounded-2xl border border-line-subtle bg-elevated/75 p-6 transition-colors hover:border-cyan-electric/40">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.icon}
                        {entry.category}
                      </span>
                      <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-ink-muted">
                        {entry.date && <span>{entry.date}</span>}
                        {formattedDate && (
                          <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                            <Calendar className="h-3.5 w-3.5 text-cyan-electric/80" />
                            {formattedDate}
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="mt-4 font-heading text-xl font-semibold text-ink-primary">
                      {entry.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-cyan-electric">
                      {entry.organization}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                      {entry.description}
                    </p>

                    {entry.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {entry.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-line-subtle bg-midnight/70 px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

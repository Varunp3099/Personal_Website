import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  BookOpen,
  Calendar,
  ExternalLink,
  GitPullRequest,
  Trophy,
  Zap,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { AchievementCategory } from '../../types/portfolio';
import { normalizeExternalUrl } from '../../utils/links';

const CATEGORIES: AchievementCategory[] = [
  'Publication',
  'Award',
  'Certification',
  'Hackathon',
  'Open Source',
];

const CATEGORY_META: Record<
  AchievementCategory,
  {
    icon: React.ReactNode;
    badgeClass: string;
    cardHoverClass: string;
    defaultLinkLabel: string;
  }
> = {
  Publication: {
    icon: <BookOpen className="h-3.5 w-3.5" />,
    badgeClass: 'border-cyan-electric/35 bg-cyan-electric/10 text-cyan-electric',
    cardHoverClass: 'hover:border-cyan-electric/45',
    defaultLinkLabel: 'Read Paper',
  },
  Award: {
    icon: <Trophy className="h-3.5 w-3.5" />,
    badgeClass: 'border-amber-400/35 bg-amber-400/10 text-amber-300',
    cardHoverClass: 'hover:border-amber-400/45',
    defaultLinkLabel: 'View Award',
  },
  Certification: {
    icon: <BadgeCheck className="h-3.5 w-3.5" />,
    badgeClass: 'border-violet-neural/40 bg-violet-neural/15 text-violet-300',
    cardHoverClass: 'hover:border-violet-neural/50',
    defaultLinkLabel: 'Verify Credential',
  },
  Hackathon: {
    icon: <Zap className="h-3.5 w-3.5" />,
    badgeClass: 'border-lime-signal/35 bg-lime-signal/10 text-lime-signal',
    cardHoverClass: 'hover:border-lime-signal/45',
    defaultLinkLabel: 'View Project',
  },
  'Open Source': {
    icon: <GitPullRequest className="h-3.5 w-3.5" />,
    badgeClass: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
    cardHoverClass: 'hover:border-emerald-400/45',
    defaultLinkLabel: 'View Contribution',
  },
};

export const AchievementsSection: React.FC = () => {
  const { data } = usePortfolio();
  const { siteContent, achievements } = data;
  const [activeCategory, setActiveCategory] = useState<AchievementCategory | 'All'>('All');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: achievements.length };
    for (const cat of CATEGORIES) {
      counts[cat] = achievements.filter((item) => item.category === cat).length;
    }
    return counts;
  }, [achievements]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return achievements;
    return achievements.filter((item) => item.category === activeCategory);
  }, [achievements, activeCategory]);

  return (
    <section
      id="achievements"
      className="relative border-t border-line-subtle/60 bg-deep/25 py-24 lg:py-28"
    >
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
        >
          <p className="tech-label">{siteContent.achievementsLabel}</p>
          <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-ink-primary sm:text-4xl">
            {siteContent.achievementsHeading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            {siteContent.achievementsSubtext}
          </p>
        </motion.div>

        {/* Category Filter Bar */}
        <div
          className="mt-10 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter recognition by category"
        >
          {(['All', ...CATEGORIES] as const).map((cat) => {
            const isActive = activeCategory === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs transition-all ${
                  isActive
                    ? 'border-cyan-electric/60 bg-cyan-electric/15 text-cyan-electric shadow-[0_0_16px_rgba(72,214,232,0.12)]'
                    : 'border-line-subtle bg-elevated/70 text-ink-secondary hover:border-line-bright hover:text-ink-primary'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive
                      ? 'bg-cyan-electric/20 text-cyan-electric'
                      : 'bg-midnight/70 text-ink-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-line-subtle bg-elevated/40 p-12 text-center">
            <Award className="mx-auto h-9 w-9 text-ink-muted" />
            <p className="mt-3 font-heading text-base font-semibold text-ink-primary">
              No {activeCategory === 'All' ? 'entries' : `${activeCategory} entries`} yet
            </p>
            <p className="mt-1 text-sm text-ink-secondary">
              Add publications, awards, certifications, hackathons, or open-source work from the Admin CMS.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, idx) => {
              const meta = CATEGORY_META[item.category] ?? CATEGORY_META.Publication;
              const externalUrl = item.link ? normalizeExternalUrl(item.link) : '';

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.42, delay: Math.min(idx * 0.05, 0.25) }}
                  className={`group flex flex-col justify-between rounded-2xl border border-line-subtle bg-elevated/75 p-6 transition-all duration-300 hover:bg-elevated ${meta.cardHoverClass}`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.icon}
                        {item.category}
                      </span>

                      <div className="flex items-center gap-2">
                        {item.badge && (
                          <span className="rounded-md border border-line-bright bg-midnight/80 px-2 py-0.5 font-mono text-[10px] text-ink-primary">
                            {item.badge}
                          </span>
                        )}
                        {item.date && (
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted">
                            <Calendar className="h-3 w-3 text-cyan-electric/75" />
                            {item.date}
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="mt-4 font-heading text-lg font-semibold leading-snug text-ink-primary">
                      {item.title}
                    </h3>
                    {item.issuer && (
                      <p className="mt-1 font-mono text-xs text-cyan-electric">{item.issuer}</p>
                    )}

                    <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5">
                    {item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-line-subtle bg-midnight/70 px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {externalUrl && (
                      <a
                        href={externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-cyan-electric transition-colors hover:text-cyan-electric/80"
                      >
                        <span>{item.linkLabel || meta.defaultLinkLabel}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

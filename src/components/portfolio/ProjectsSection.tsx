import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, Github, Sparkles } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Project } from '../../types/portfolio';
import { ProjectCaseStudyModal } from './ProjectCaseStudyModal';

export const ProjectsSection: React.FC = () => {
  const { data } = usePortfolio();
  const { siteContent, projects } = data;
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const orderedProjects = useMemo(() => {
    const sorted = [...projects].sort((a, b) => a.order - b.order);
    const featuredIdx = sorted.findIndex((p) => p.featured);
    if (featuredIdx > 0) {
      const [feat] = sorted.splice(featuredIdx, 1);
      return [feat, ...sorted];
    }
    return sorted;
  }, [projects]);

  return (
    <section id="projects" className="relative border-t border-line-subtle/60 bg-deep/40 py-24 lg:py-28">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <p className="tech-label">{siteContent.projectsLabel}</p>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-tight tracking-tight text-ink-primary sm:text-4xl">
              {siteContent.projectsHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              {siteContent.projectsSubtext}
            </p>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            {orderedProjects.length} {orderedProjects.length === 1 ? 'Project' : 'Projects'} ·
            Click for Case Study
          </span>
        </motion.div>

        {/* Asymmetric Editorial Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {orderedProjects.map((project, idx) => {
            const isHeroCard = idx === 0;

            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24) }}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-line-subtle bg-elevated/80 transition-all duration-300 hover:border-cyan-electric/50 hover:shadow-card ${
                  isHeroCard ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''
                }`}
              >
                {/* Project Visual */}
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className={`relative block overflow-hidden bg-midnight text-left focus:outline-none ${
                    isHeroCard ? 'lg:col-span-6 lg:h-full' : ''
                  }`}
                  aria-label={`Open case study for ${project.title}`}
                >
                  {project.imageUrl ? (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                        isHeroCard ? 'aspect-video lg:h-full lg:aspect-auto' : 'aspect-video'
                      }`}
                    />
                  ) : (
                    <div
                      className={`flex w-full items-center justify-center bg-gradient-to-br from-deep to-midnight ${
                        isHeroCard ? 'aspect-video lg:h-full' : 'aspect-video'
                      }`}
                    >
                      <span className="font-mono text-xs text-ink-muted">No Preview Image</span>
                    </div>
                  )}

                  {isHeroCard && (
                    <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-lime-signal/40 bg-midnight/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-lime-signal backdrop-blur-md">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </div>
                  )}
                </button>

                {/* Project Body */}
                <div
                  className={`flex flex-1 flex-col p-6 sm:p-7 ${
                    isHeroCard ? 'lg:col-span-6 lg:justify-center lg:p-8' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-violet-neural">
                      {project.category}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3
                    className={`mt-2.5 font-heading font-bold leading-snug text-ink-primary transition-colors group-hover:text-cyan-electric ${
                      isHeroCard ? 'text-2xl sm:text-[26px]' : 'text-xl'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-left focus:outline-none"
                    >
                      {project.title}
                    </button>
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                    {project.shortDescription}
                  </p>

                  {project.problemSummary && (
                    <div className="mt-4 rounded-xl border border-line-subtle/80 bg-midnight/60 px-4 py-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-electric">
                        Problem
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        {project.problemSummary}
                      </p>
                    </div>
                  )}

                  {/* Tech Stack Tags */}
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-line-subtle bg-deep/90 px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Card Actions */}
                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line-subtle/60 pt-5">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-2 rounded-lg bg-cyan-electric/15 px-4 py-2 text-xs font-semibold text-cyan-electric transition-all hover:bg-cyan-electric hover:text-midnight"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      View Case Study
                    </button>

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line-subtle px-3 py-2 font-mono text-xs text-ink-secondary transition-colors hover:border-cyan-electric/50 hover:text-ink-primary"
                      >
                        <Github className="h-3.5 w-3.5" />
                        GitHub
                      </a>
                    )}

                    {project.liveDemoUrl && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-line-subtle px-3 py-2 font-mono text-xs text-ink-secondary transition-colors hover:border-violet-neural/60 hover:text-ink-primary"
                      >
                        Live Demo
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Full Case Study Slide-over Modal */}
      <ProjectCaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};

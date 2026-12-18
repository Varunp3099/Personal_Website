import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Database,
  Github,
  Lightbulb,
  Rocket,
  Target,
  X,
} from 'lucide-react';
import { Project } from '../../types/portfolio';

interface ProjectCaseStudyModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectCaseStudyModal: React.FC<ProjectCaseStudyModalProps> = ({
  project,
  onClose,
}) => {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  const sections = project
    ? [
        {
          title: 'Problem Statement',
          content: project.caseStudy.problemStatement,
          icon: <AlertTriangle className="h-4 w-4 text-amber-400" />,
        },
        {
          title: 'Objective',
          content: project.caseStudy.objective,
          icon: <Target className="h-4 w-4 text-cyan-electric" />,
        },
        {
          title: 'Dataset / Data Source',
          content: project.caseStudy.dataSource,
          icon: <Database className="h-4 w-4 text-violet-neural" />,
        },
        {
          title: 'Architecture & Methodology',
          content: project.caseStudy.methodology,
          icon: <Cpu className="h-4 w-4 text-cyan-electric" />,
        },
        {
          title: 'Key Challenges',
          content: project.caseStudy.challenges,
          icon: <AlertTriangle className="h-4 w-4 text-violet-neural" />,
        },
        {
          title: 'Results & Evaluation',
          content: project.caseStudy.results,
          icon: <CheckCircle2 className="h-4 w-4 text-lime-signal" />,
        },
        {
          title: 'Key Learnings',
          content: project.caseStudy.keyLearnings,
          icon: <Lightbulb className="h-4 w-4 text-cyan-electric" />,
        },
        {
          title: 'Future Improvements',
          content: project.caseStudy.futureImprovements,
          icon: <Rocket className="h-4 w-4 text-lime-signal" />,
        },
      ].filter((s) => s.content && s.content.trim().length > 0)
    : [];

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-midnight/80 backdrop-blur-sm"
          />

          {/* Slide-over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 300 }}
            className="relative z-10 flex h-full w-full max-w-3xl flex-col overflow-hidden border-l border-line-subtle bg-deep shadow-2xl"
          >
            {/* Sticky Header */}
            <div className="flex items-start justify-between gap-4 border-b border-line-subtle bg-deep/95 px-6 py-5 backdrop-blur-md sm:px-8">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-cyan-electric">
                  {project.category} · Case Study
                </p>
                <h2
                  id="case-study-title"
                  className="mt-1.5 font-heading text-2xl font-bold leading-snug text-ink-primary sm:text-3xl"
                >
                  {project.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-subtle bg-elevated text-ink-secondary transition-colors hover:border-cyan-electric/60 hover:text-ink-primary"
                aria-label="Close case study"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
              {/* Cover Image */}
              {project.imageUrl && (
                <div className="overflow-hidden rounded-2xl border border-line-subtle bg-midnight">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="aspect-video w-full object-cover"
                  />
                </div>
              )}

              {/* Summary & Action Links */}
              <p className="mt-6 text-base leading-relaxed text-ink-secondary">
                {project.shortDescription}
              </p>

              {(project.githubUrl || project.liveDemoUrl) && (
                <div className="mt-5 flex flex-wrap gap-3">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-line-bright bg-elevated px-4 py-2.5 text-sm font-medium text-ink-primary transition-colors hover:border-cyan-electric"
                    >
                      <Github className="h-4 w-4 text-cyan-electric" />
                      Source Code
                    </a>
                  )}
                  {project.liveDemoUrl && (
                    <a
                      href={project.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-midnight transition-colors hover:bg-cyan-electric/90"
                    >
                      Live Demo
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
              )}

              {/* Technologies Used */}
              <div className="mt-7">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                  Technologies Used
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-cyan-electric/25 bg-elevated px-3 py-1.5 font-mono text-xs text-cyan-electric"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Detailed Case Study Sections */}
              <div className="mt-8 space-y-5">
                {sections.map((sec) => (
                  <div
                    key={sec.title}
                    className="rounded-2xl border border-line-subtle bg-elevated/60 p-5"
                  >
                    <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-ink-primary">
                      {sec.icon}
                      {sec.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                      {sec.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

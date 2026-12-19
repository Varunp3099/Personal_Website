import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Image as ImageIcon,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Project } from '../../types/portfolio';
import { slugify, uploadImageToFolder } from '../../utils/image';
import { useToast } from '../shared/Toast';

interface ProjectsTabProps {
  openNewModalSignal?: number;
}

const EMPTY_PROJECT: Omit<Project, 'id' | 'order'> = {
  title: '',
  slug: '',
  category: '',
  shortDescription: '',
  problemSummary: '',
  techStack: [],
  imageUrl: '',
  githubUrl: '',
  liveDemoUrl: '',
  featured: false,
  caseStudy: {
    problemStatement: '',
    objective: '',
    dataSource: '',
    methodology: '',
    challenges: '',
    results: '',
    keyLearnings: '',
    futureImprovements: '',
  },
};

export const ProjectsTab: React.FC<ProjectsTabProps> = ({ openNewModalSignal = 0 }) => {
  const {
    data,
    addProject,
    updateProject,
    deleteProject,
    moveProject,
    setFeaturedProject,
  } = usePortfolio();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Project, 'id' | 'order'>>(EMPTY_PROJECT);
  const [techInput, setTechInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setTechInput('');
    setModalOpen(true);
  };

  useEffect(() => {
    if (openNewModalSignal > 0) {
      openCreateModal();
    }
  }, [openNewModalSignal]);

  const openEditModal = (proj: Project) => {
    setEditingId(proj.id);
    setForm({
      title: proj.title,
      slug: proj.slug,
      category: proj.category,
      shortDescription: proj.shortDescription,
      problemSummary: proj.problemSummary,
      techStack: proj.techStack,
      imageUrl: proj.imageUrl,
      githubUrl: proj.githubUrl,
      liveDemoUrl: proj.liveDemoUrl,
      featured: proj.featured,
      caseStudy: { ...proj.caseStudy },
    });
    setTechInput(proj.techStack.join(', '));
    setModalOpen(true);
  };

  const sortedProjects = useMemo(() => {
    const sorted = [...data.projects].sort((a, b) => a.order - b.order);
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
    );
  }, [data.projects, query]);

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const uploaded = await uploadImageToFolder(file, {
        category: 'projects',
        name: form.slug.trim() || form.title.trim() || file.name,
        maxWidth: 1120,
        maxHeight: 680,
        quality: 0.82,
      });
      setForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
      showToast(
        uploaded.savedToDisk
          ? `Project image saved to ${uploaded.path} (${uploaded.originalSizeKB} KB → ${uploaded.finalSizeKB} KB).`
          : `API server offline; image stored inline (${uploaded.finalSizeKB} KB).`,
        uploaded.savedToDisk ? 'info' : 'error'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to process image.', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Project title is required.', 'error');
      return;
    }

    const payload: Omit<Project, 'id' | 'order'> = {
      ...form,
      title: form.title.trim(),
      slug: form.slug.trim() || slugify(form.title),
      category: form.category.trim() || 'AI Engineering',
      shortDescription: form.shortDescription.trim(),
      problemSummary: form.problemSummary.trim(),
      techStack: techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    const res = editingId ? updateProject(editingId, payload) : addProject(payload);
    if (!res.ok) {
      showToast(res.error ?? 'Could not save project.', 'error');
      return;
    }

    showToast(editingId ? 'Project updated successfully.' : 'New project created!', 'success');
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    deleteProject(id);
    setConfirmDeleteId(null);
    showToast('Project deleted.', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold text-ink-primary">Projects Manager</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Reorder projects, pick the featured asymmetric hero card, upload images, and edit full
            case studies.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-electric px-5 py-3 text-sm font-semibold text-midnight transition-all hover:bg-cyan-electric/90 hover:shadow-glow-cyan"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects by title, category, or tech..."
          className="admin-input pl-10"
        />
      </div>

      {/* Project Cards List */}
      <div className="grid grid-cols-1 gap-4">
        {sortedProjects.map((proj, idx) => (
          <div
            key={proj.id}
            className="flex flex-col gap-4 rounded-2xl border border-line-subtle bg-elevated/80 p-4 transition-colors hover:border-line-bright md:flex-row md:items-center"
          >
            {/* Thumbnail */}
            <div className="aspect-video w-full shrink-0 overflow-hidden rounded-xl border border-line-subtle bg-midnight md:w-44">
              {proj.imageUrl ? (
                <img
                  src={proj.imageUrl}
                  alt={proj.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <ImageIcon className="h-6 w-6 text-ink-muted" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-violet-neural">
                  {proj.category}
                </span>
                {proj.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-lime-signal/40 bg-lime-signal/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-lime-signal">
                    <Star className="h-2.5 w-2.5 fill-current" />
                    FEATURED
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-heading text-lg font-semibold text-ink-primary">
                {proj.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                {proj.shortDescription}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {proj.techStack.slice(0, 6).map((t) => (
                  <span
                    key={t}
                    className="rounded border border-line-subtle bg-midnight/70 px-2 py-0.5 font-mono text-[10px] text-ink-secondary"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Row Controls */}
            <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end lg:flex-row">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveProject(proj.id, 'up')}
                  disabled={idx === 0 || Boolean(query.trim())}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-subtle bg-deep text-ink-secondary transition-colors hover:border-cyan-electric/60 hover:text-cyan-electric disabled:opacity-35"
                  title="Move up"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveProject(proj.id, 'down')}
                  disabled={idx === sortedProjects.length - 1 || Boolean(query.trim())}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-subtle bg-deep text-ink-secondary transition-colors hover:border-cyan-electric/60 hover:text-cyan-electric disabled:opacity-35"
                  title="Move down"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFeaturedProject(proj.id, !proj.featured);
                  showToast(
                    !proj.featured ? `"${proj.title}" marked as featured.` : 'Featured cleared.',
                    'info'
                  );
                }}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  proj.featured
                    ? 'border-lime-signal/50 bg-lime-signal/15 text-lime-signal'
                    : 'border-line-subtle bg-deep text-ink-secondary hover:border-lime-signal/40 hover:text-lime-signal'
                }`}
                title="Toggle featured"
              >
                <Star className={`h-3.5 w-3.5 ${proj.featured ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">Feature</span>
              </button>

              <button
                type="button"
                onClick={() => openEditModal(proj)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-bright bg-deep px-3 text-xs font-medium text-ink-primary transition-colors hover:border-cyan-electric"
              >
                <Edit3 className="h-3.5 w-3.5 text-cyan-electric" />
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDelete(proj.id)}
                onBlur={() => setConfirmDeleteId(null)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  confirmDeleteId === proj.id
                    ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                    : 'border-line-subtle bg-deep text-ink-secondary hover:border-rose-500/50 hover:text-rose-400'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {confirmDeleteId === proj.id ? 'Confirm?' : 'Delete'}
              </button>
            </div>
          </div>
        ))}

        {sortedProjects.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line-subtle bg-midnight/40 py-12 text-center text-sm text-ink-muted">
            No matching projects found.
          </div>
        )}
      </div>

      {/* Add / Edit Project Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-midnight/85 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line-subtle bg-deep shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-line-subtle px-6 py-4">
                <h3 className="font-heading text-xl font-bold text-ink-primary">
                  {editingId ? 'Edit Project & Case Study' : 'Add New Project'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-subtle text-ink-secondary hover:text-ink-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="admin-label">Title *</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          title,
                          slug: editingId ? prev.slug : slugify(title),
                        }));
                      }}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Slug</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                      className="admin-input font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Category</label>
                    <input
                      type="text"
                      value={form.category}
                      onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                      placeholder="e.g. RAG & Document AI"
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Tech Stack (comma-separated)</label>
                    <input
                      type="text"
                      value={techInput}
                      onChange={(e) => setTechInput(e.target.value)}
                      placeholder="Python, LangChain, ChromaDB, FastAPI"
                      className="admin-input font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="admin-label">Short Description</label>
                    <textarea
                      rows={3}
                      value={form.shortDescription}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, shortDescription: e.target.value }))
                      }
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Card Problem Summary</label>
                    <textarea
                      rows={3}
                      value={form.problemSummary}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, problemSummary: e.target.value }))
                      }
                      className="admin-input"
                    />
                  </div>
                </div>

                {/* Image Upload & Preview */}
                <div className="rounded-xl border border-line-subtle bg-midnight/60 p-4">
                  <label className="admin-label">Project Cover Image</label>
                  <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
                    <div className="aspect-video overflow-hidden rounded-lg border border-line-subtle bg-deep md:col-span-4">
                      {form.imageUrl ? (
                        <img
                          src={form.imageUrl}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-ink-muted">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="space-y-3 md:col-span-8">
                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-cyan-electric px-3.5 py-2 text-xs font-semibold text-midnight">
                          <Upload className="h-3.5 w-3.5" />
                          {uploadingImage ? 'Processing...' : 'Upload Local Image'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e.target.files?.[0])}
                            className="hidden"
                          />
                        </label>
                        {form.imageUrl && (
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                            className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs text-rose-300"
                          >
                            Clear Image
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                        onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                        placeholder="Or paste image URL (e.g., https://... or /images/project-boq.svg)"
                        className="admin-input text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Links & Featured Toggle */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="admin-label">GitHub URL (optional)</label>
                    <input
                      type="url"
                      value={form.githubUrl}
                      onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
                      placeholder="https://github.com/..."
                      className="admin-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Live Demo URL (optional)</label>
                    <input
                      type="url"
                      value={form.liveDemoUrl}
                      onChange={(e) => setForm((p) => ({ ...p, liveDemoUrl: e.target.value }))}
                      placeholder="https://..."
                      className="admin-input text-xs"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-line-subtle bg-midnight/70 px-4 py-2.5 text-xs font-medium text-ink-primary">
                      <span>Mark as Featured</span>
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                        className="h-4 w-4 accent-[#B7F36B]"
                      />
                    </label>
                  </div>
                </div>

                {/* Full Case Study Fields */}
                <div className="border-t border-line-subtle pt-5">
                  <h4 className="font-heading text-base font-semibold text-cyan-electric">
                    Full Case Study Fields
                  </h4>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[
                      { key: 'problemStatement' as const, label: 'Problem Statement' },
                      { key: 'objective' as const, label: 'Objective' },
                      { key: 'dataSource' as const, label: 'Dataset / Data Source' },
                      { key: 'methodology' as const, label: 'Methodology / Architecture' },
                      { key: 'challenges' as const, label: 'Challenges' },
                      { key: 'results' as const, label: 'Results / Evaluation' },
                      { key: 'keyLearnings' as const, label: 'Key Learnings' },
                      { key: 'futureImprovements' as const, label: 'Future Improvements' },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="admin-label">{field.label}</label>
                        <textarea
                          rows={3}
                          value={form.caseStudy[field.key]}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              caseStudy: {
                                ...prev.caseStudy,
                                [field.key]: e.target.value,
                              },
                            }))
                          }
                          className="admin-input text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-line-subtle pt-5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-line-subtle px-5 py-2.5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-electric px-6 py-2.5 text-sm font-semibold text-midnight hover:bg-cyan-electric/90"
                  >
                    {editingId ? 'Save Project Updates' : 'Create Project'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

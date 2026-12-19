import React, { useEffect, useState } from 'react';
import {
  Check,
  FileUp,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ApproachStage, CapabilityPillar, SiteContent } from '../../types/portfolio';
import { processResumeFile, uploadImageToFolder } from '../../utils/image';
import { useToast } from '../shared/Toast';

export const SiteContentTab: React.FC = () => {
  const { data, updateSiteContent, updateApproachStage } = usePortfolio();
  const { showToast } = useToast();

  const [form, setForm] = useState<SiteContent>(data.siteContent);
  const [stages, setStages] = useState<ApproachStage[]>(data.approachStages);
  const [tagsInput, setTagsInput] = useState(data.siteContent.heroIdentityTags.join(', '));
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    setForm(data.siteContent);
    setStages(data.approachStages);
    setTagsInput(data.siteContent.heroIdentityTags.join(', '));
  }, [data.siteContent, data.approachStages]);

  const setField = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const res = updateSiteContent({
      ...form,
      heroIdentityTags: cleanedTags,
    });
    if (!res.ok) {
      showToast(res.error ?? 'Failed to save site content.', 'error');
      return;
    }

    stages.forEach((st) => {
      updateApproachStage(st.id, {
        title: st.title,
        description: st.description,
      });
    });

    showToast('All site content and dialogue saved to live portfolio!', 'success');
  };

  const handlePortraitFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingPortrait(true);
    try {
      const uploaded = await uploadImageToFolder(file, {
        category: 'profile',
        name: 'portrait',
        maxWidth: 900,
        maxHeight: 1125,
        quality: 0.84,
      });
      setField('portraitUrl', uploaded.url);
      showToast(
        uploaded.savedToDisk
          ? `Portrait saved to ${uploaded.path} (${uploaded.originalSizeKB} KB → ${uploaded.finalSizeKB} KB). Click Save Changes to publish.`
          : `API server offline; portrait stored inline (${uploaded.finalSizeKB} KB). Click Save Changes to publish.`,
        uploaded.savedToDisk ? 'info' : 'error'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setUploadingPortrait(false);
    }
  };

  const handleResumeFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingResume(true);
    try {
      const processed = await processResumeFile(file);
      setForm((prev) => ({
        ...prev,
        resumeUrl: processed.dataUrl,
        resumeFileName: processed.fileName,
      }));
      showToast(`Resume "${processed.fileName}" attached. Click Save Changes.`, 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Resume upload failed.', 'error');
    } finally {
      setUploadingResume(false);
    }
  };

  const updateParagraph = (idx: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.aboutParagraphs];
      next[idx] = value;
      return { ...prev, aboutParagraphs: next };
    });
  };

  const addParagraph = () => {
    setForm((prev) => ({
      ...prev,
      aboutParagraphs: [...prev.aboutParagraphs, ''],
    }));
  };

  const removeParagraph = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      aboutParagraphs: prev.aboutParagraphs.filter((_, i) => i !== idx),
    }));
  };

  const updatePillar = (idx: number, patch: Partial<CapabilityPillar>) => {
    setForm((prev) => {
      const next = prev.aboutPillars.map((p, i) => (i === idx ? { ...p, ...patch } : p));
      return { ...prev, aboutPillars: next };
    });
  };

  return (
    <form onSubmit={handleSaveAll} className="space-y-6 pb-10">
      {/* Sticky Top Action Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold text-ink-primary">
            Site Content &amp; Dialogue Editor
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Edit every heading, label, bio paragraph, portrait photo, resume, link, and footer
            tagline across the live site.
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-electric px-5 py-3 text-sm font-semibold text-midnight transition-all hover:bg-cyan-electric/90 hover:shadow-glow-cyan"
        >
          <Save className="h-4 w-4" />
          Save Changes
        </button>
      </div>

      {/* 1. Navbar & Identity */}
      <section className="rounded-2xl border border-line-subtle bg-elevated/80 p-6">
        <h3 className="font-heading text-lg font-semibold text-ink-primary">
          1. Navbar &amp; Identity
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="admin-label">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Logo Initials</label>
            <input
              type="text"
              maxLength={4}
              value={form.initials}
              onChange={(e) => setField('initials', e.target.value.toUpperCase())}
              className="admin-input font-mono"
            />
          </div>
          <div>
            <label className="admin-label">Role Subtitle</label>
            <input
              type="text"
              value={form.roleSubtitle}
              onChange={(e) => setField('roleSubtitle', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Navbar CTA Button Label</label>
            <input
              type="text"
              value={form.navCtaLabel}
              onChange={(e) => setField('navCtaLabel', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Availability Badge Text</label>
            <input
              type="text"
              value={form.availabilityText}
              onChange={(e) => setField('availabilityText', e.target.value)}
              className="admin-input font-mono text-xs"
            />
          </div>
          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-line-subtle bg-midnight/70 px-4 py-2.5 text-sm text-ink-primary">
              <span>Show Availability Badge</span>
              <input
                type="checkbox"
                checked={form.showAvailability}
                onChange={(e) => setField('showAvailability', e.target.checked)}
                className="h-4 w-4 accent-[#48D6E8]"
              />
            </label>
          </div>
        </div>
      </section>

      {/* 2. Portrait Image Upload */}
      <section className="rounded-2xl border border-line-subtle bg-elevated/80 p-6">
        <h3 className="font-heading text-lg font-semibold text-ink-primary">
          2. Hero Portrait Photograph
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="relative aspect-[4/5] w-full max-w-[240px] overflow-hidden rounded-2xl border border-line-subtle bg-midnight">
              {form.portraitUrl ? (
                <img
                  src={form.portraitUrl}
                  alt="Portrait preview"
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                  <ImageIcon className="h-8 w-8 text-ink-muted" />
                  <p className="mt-2 font-mono text-[11px] text-ink-muted">No photo uploaded</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 md:col-span-8">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handlePortraitFile(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                dragActive
                  ? 'border-cyan-electric bg-cyan-electric/10'
                  : 'border-line-bright bg-midnight/60'
              }`}
            >
              <Upload className="mx-auto h-7 w-7 text-cyan-electric" />
              <p className="mt-2 text-sm font-medium text-ink-primary">
                Drag &amp; drop portrait image here, or choose a file
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Auto-compressed and saved to public/images/profile/
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <label className="cursor-pointer rounded-xl bg-cyan-electric px-4 py-2 text-xs font-semibold text-midnight transition-colors hover:bg-cyan-electric/90">
                  {uploadingPortrait ? 'Processing...' : 'Select Image File'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePortraitFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                {form.portraitUrl && (
                  <button
                    type="button"
                    onClick={() => setField('portraitUrl', '')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 px-4 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove Portrait
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="admin-label">Or Paste Portrait URL / Path</label>
              <input
                type="text"
                value={form.portraitUrl.startsWith('data:') ? '' : form.portraitUrl}
                onChange={(e) => setField('portraitUrl', e.target.value)}
                placeholder="https://... or /images/profile/..."
                className="admin-input"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="admin-label">Floating Card Title</label>
                <input
                  type="text"
                  value={form.portraitCaptionTitle}
                  onChange={(e) => setField('portraitCaptionTitle', e.target.value)}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Floating Card Subtitle</label>
                <input
                  type="text"
                  value={form.portraitCaptionSubtitle}
                  onChange={(e) => setField('portraitCaptionSubtitle', e.target.value)}
                  className="admin-input"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Hero Section Copy & Resume */}
      <section className="rounded-2xl border border-line-subtle bg-elevated/80 p-6">
        <h3 className="font-heading text-lg font-semibold text-ink-primary">
          3. Hero Section &amp; Resume
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="admin-label">Headline Start</label>
            <input
              type="text"
              value={form.heroHeadlineStart}
              onChange={(e) => setField('heroHeadlineStart', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Gradient Highlight Words</label>
            <input
              type="text"
              value={form.heroHeadlineHighlight}
              onChange={(e) => setField('heroHeadlineHighlight', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Headline End</label>
            <input
              type="text"
              value={form.heroHeadlineEnd}
              onChange={(e) => setField('heroHeadlineEnd', e.target.value)}
              className="admin-input"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="admin-label">Hero Subtext / Pitch</label>
          <textarea
            rows={3}
            value={form.heroSubtext}
            onChange={(e) => setField('heroSubtext', e.target.value)}
            className="admin-input"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="admin-label">Primary Button Label</label>
            <input
              type="text"
              value={form.heroPrimaryCta}
              onChange={(e) => setField('heroPrimaryCta', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Secondary Button Label</label>
            <input
              type="text"
              value={form.heroSecondaryCta}
              onChange={(e) => setField('heroSecondaryCta', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Resume Button Label</label>
            <input
              type="text"
              value={form.heroResumeLabel}
              onChange={(e) => setField('heroResumeLabel', e.target.value)}
              className="admin-input"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="admin-label">Technical Identity Tags (comma-separated)</label>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="RAG & LLM Pipelines, Document AI, Computer Vision"
            className="admin-input font-mono text-xs"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-7">
            <label className="admin-label">Resume URL (Google Drive, GitHub, PDF link)</label>
            <input
              type="url"
              value={form.resumeUrl.startsWith('data:') ? '' : form.resumeUrl}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  resumeUrl: e.target.value,
                  resumeFileName: e.target.value ? 'Resume' : '',
                }))
              }
              placeholder="Leave empty to hide Download Resume button"
              className="admin-input"
            />
          </div>
          <div className="flex items-end gap-2 md:col-span-5">
            <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-line-bright bg-deep px-4 py-2.5 text-xs font-semibold text-ink-primary hover:border-cyan-electric/60">
              <FileUp className="h-4 w-4 text-cyan-electric" />
              {uploadingResume
                ? 'Reading...'
                : form.resumeFileName
                ? `Attached: ${form.resumeFileName}`
                : 'Upload PDF (max 2.5 MB)'}
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf"
                onChange={(e) => handleResumeFile(e.target.files?.[0])}
                className="hidden"
              />
            </label>
            {form.resumeUrl && (
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({ ...prev, resumeUrl: '', resumeFileName: '' }))
                }
                className="rounded-lg border border-rose-500/40 px-3 py-2.5 text-rose-300 hover:bg-rose-500/15"
                title="Remove resume"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4. About Section & Pillars */}
      <section className="rounded-2xl border border-line-subtle bg-elevated/80 p-6">
        <h3 className="font-heading text-lg font-semibold text-ink-primary">
          4. About Section &amp; 3 Capability Pillars
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="admin-label">Section Label</label>
            <input
              type="text"
              value={form.aboutLabel}
              onChange={(e) => setField('aboutLabel', e.target.value)}
              className="admin-input font-mono text-xs"
            />
          </div>
          <div>
            <label className="admin-label">About Heading</label>
            <input
              type="text"
              value={form.aboutHeading}
              onChange={(e) => setField('aboutHeading', e.target.value)}
              className="admin-input"
            />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between">
            <label className="admin-label mb-0">Bio Paragraphs</label>
            <button
              type="button"
              onClick={addParagraph}
              className="inline-flex items-center gap-1 font-mono text-xs text-cyan-electric hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Add Paragraph
            </button>
          </div>
          {form.aboutParagraphs.map((para, idx) => (
            <div key={idx} className="flex gap-2">
              <textarea
                rows={3}
                value={para}
                onChange={(e) => updateParagraph(idx, e.target.value)}
                className="admin-input flex-1"
              />
              {form.aboutParagraphs.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeParagraph(idx)}
                  className="h-10 rounded-lg border border-line-subtle px-2.5 text-ink-muted hover:border-rose-500/50 hover:text-rose-400"
                  aria-label="Remove paragraph"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="admin-label">Snapshot Location</label>
            <input
              type="text"
              value={form.aboutLocation}
              onChange={(e) => setField('aboutLocation', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Snapshot Education</label>
            <input
              type="text"
              value={form.aboutEducation}
              onChange={(e) => setField('aboutEducation', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Snapshot Focus</label>
            <input
              type="text"
              value={form.aboutFocus}
              onChange={(e) => setField('aboutFocus', e.target.value)}
              className="admin-input"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {form.aboutPillars.map((pillar, idx) => (
            <div
              key={pillar.id}
              className="rounded-xl border border-line-subtle bg-midnight/60 p-4 space-y-3"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-violet-neural">
                Pillar {idx + 1}
              </p>
              <input
                type="text"
                value={pillar.title}
                onChange={(e) => updatePillar(idx, { title: e.target.value })}
                className="admin-input"
                placeholder="Pillar title"
              />
              <textarea
                rows={3}
                value={pillar.description}
                onChange={(e) => updatePillar(idx, { description: e.target.value })}
                className="admin-input text-xs"
                placeholder="Pillar description"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 5. Section Headings & Approach Stages */}
      <section className="rounded-2xl border border-line-subtle bg-elevated/80 p-6">
        <h3 className="font-heading text-lg font-semibold text-ink-primary">
          5. Section Headings &amp; Approach Timeline
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {[
            {
              group: 'Skills Section',
              labelKey: 'skillsLabel' as const,
              headKey: 'skillsHeading' as const,
              subKey: 'skillsSubtext' as const,
            },
            {
              group: 'Projects Section',
              labelKey: 'projectsLabel' as const,
              headKey: 'projectsHeading' as const,
              subKey: 'projectsSubtext' as const,
            },
            {
              group: 'Approach Section',
              labelKey: 'approachLabel' as const,
              headKey: 'approachHeading' as const,
              subKey: 'approachSubtext' as const,
            },
            {
              group: 'Journey Section',
              labelKey: 'journeyLabel' as const,
              headKey: 'journeyHeading' as const,
              subKey: 'journeySubtext' as const,
            },
            {
              group: 'Contact Section',
              labelKey: 'contactLabel' as const,
              headKey: 'contactHeading' as const,
              subKey: 'contactSubtext' as const,
            },
          ].map((sec) => (
            <div
              key={sec.group}
              className="space-y-3 rounded-xl border border-line-subtle bg-midnight/50 p-4"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cyan-electric">
                {sec.group}
              </p>
              <input
                type="text"
                value={form[sec.labelKey]}
                onChange={(e) => setField(sec.labelKey, e.target.value)}
                className="admin-input font-mono text-xs"
                placeholder="Section label"
              />
              <input
                type="text"
                value={form[sec.headKey]}
                onChange={(e) => setField(sec.headKey, e.target.value)}
                className="admin-input"
                placeholder="Heading"
              />
              <textarea
                rows={2}
                value={form[sec.subKey]}
                onChange={(e) => setField(sec.subKey, e.target.value)}
                className="admin-input text-xs"
                placeholder="Subtext"
              />
            </div>
          ))}
        </div>

        <div className="mt-6">
          <p className="admin-label">5-Stage Approach Pipeline</p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
            {stages.map((st, idx) => (
              <div
                key={st.id}
                className="space-y-2 rounded-xl border border-line-subtle bg-midnight/60 p-3.5"
              >
                <span className="font-mono text-[11px] font-semibold text-cyan-electric">
                  Stage {st.step}
                </span>
                <input
                  type="text"
                  value={st.title}
                  onChange={(e) =>
                    setStages((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s))
                    )
                  }
                  className="admin-input py-2 text-xs"
                />
                <textarea
                  rows={3}
                  value={st.description}
                  onChange={(e) =>
                    setStages((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, description: e.target.value } : s))
                    )
                  }
                  className="admin-input py-2 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Contact Info, Socials, Footer & Admin PIN */}
      <section className="rounded-2xl border border-line-subtle bg-elevated/80 p-6">
        <h3 className="font-heading text-lg font-semibold text-ink-primary">
          6. Contact Info, Social Links, Footer &amp; Security
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="admin-label">Public Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setField('location', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">GitHub URL</label>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setField('githubUrl', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setField('linkedinUrl', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Footer Tagline</label>
            <input
              type="text"
              value={form.footerTagline}
              onChange={(e) => setField('footerTagline', e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Admin Panel PIN (stored in config)</label>
            <input
              type="text"
              value={form.adminPin}
              onChange={(e) => setField('adminPin', e.target.value)}
              className="admin-input font-mono"
            />
          </div>
        </div>
      </section>

      {/* Bottom Save Bar */}
      <div className="flex items-center justify-end gap-3 rounded-2xl border border-line-subtle bg-deep/90 p-4">
        <span className="flex items-center gap-1.5 font-mono text-xs text-ink-muted">
          <Check className="h-3.5 w-3.5 text-lime-signal" />
          Changes take effect immediately across /
        </span>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-electric px-6 py-3 text-sm font-semibold text-midnight transition-all hover:bg-cyan-electric/90 hover:shadow-glow-cyan"
        >
          <Save className="h-4 w-4" />
          Save All Changes
        </button>
      </div>
    </form>
  );
};

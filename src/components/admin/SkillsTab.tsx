import React, { useState } from 'react';
import { Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SkillCategory } from '../../types/portfolio';
import { SkillCategoryIcon } from '../shared/IconMapper';
import { useToast } from '../shared/Toast';

const ICON_OPTIONS: SkillCategory['icon'][] = ['code', 'brain', 'database', 'server', 'wrench'];

export const SkillsTab: React.FC = () => {
  const {
    data,
    addSkillCategory,
    updateSkillCategory,
    deleteSkillCategory,
    addSkillToCategory,
    removeSkillFromCategory,
  } = usePortfolio();
  const { showToast } = useToast();

  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatIcon, setNewCatIcon] = useState<SkillCategory['icon']>('code');
  const [skillDrafts, setSkillDrafts] = useState<Record<string, string>>({});
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      showToast('Category name is required.', 'error');
      return;
    }
    addSkillCategory({
      name: newCatName.trim(),
      description: newCatDesc.trim(),
      icon: newCatIcon,
      skills: [],
    });
    setNewCatName('');
    setNewCatDesc('');
    showToast('Skill category added.', 'success');
  };

  const handleAddSkill = (catId: string) => {
    const val = (skillDrafts[catId] ?? '').trim();
    if (!val) return;
    addSkillToCategory(catId, val);
    setSkillDrafts((prev) => ({ ...prev, [catId]: '' }));
    showToast(`Added "${val}" to tech stack.`, 'success');
  };

  const startEdit = (cat: SkillCategory) => {
    setEditingCatId(cat.id);
    setEditName(cat.name);
    setEditDesc(cat.description);
  };

  const saveEdit = (catId: string) => {
    if (!editName.trim()) return;
    updateSkillCategory(catId, { name: editName.trim(), description: editDesc.trim() });
    setEditingCatId(null);
    showToast('Category updated.', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-ink-primary">Skills Manager</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Organize categorized tech stacks with clean tags. No arbitrary percentage bars.
        </p>
      </div>

      {/* Add Category Card */}
      <form
        onSubmit={handleAddCategory}
        className="rounded-2xl border border-line-subtle bg-elevated/80 p-5"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cyan-electric">
          Create New Skill Category
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Category Name (e.g. MLOps & Cloud)"
              className="admin-input"
            />
          </div>
          <div className="md:col-span-4">
            <input
              type="text"
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="Short description"
              className="admin-input"
            />
          </div>
          <div className="md:col-span-2">
            <select
              value={newCatIcon}
              onChange={(e) => setNewCatIcon(e.target.value as SkillCategory['icon'])}
              className="admin-input"
            >
              {ICON_OPTIONS.map((icon) => (
                <option key={icon} value={icon} className="bg-deep">
                  Icon: {icon}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="flex h-full w-full items-center justify-center gap-1.5 rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-midnight hover:bg-cyan-electric/90"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>
      </form>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {data.skillCategories.map((cat) => {
          const isEditing = editingCatId === cat.id;

          return (
            <div
              key={cat.id}
              className="flex flex-col rounded-2xl border border-line-subtle bg-elevated/80 p-5"
            >
              {/* Category Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-bright bg-deep text-cyan-electric">
                    <SkillCategoryIcon icon={cat.icon} className="h-5 w-5" />
                  </div>
                  {isEditing ? (
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="admin-input py-1.5 text-sm"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="admin-input py-1.5 text-xs"
                      />
                    </div>
                  ) : (
                    <div className="min-w-0">
                      <h3 className="font-heading text-lg font-semibold text-ink-primary">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-ink-secondary">{cat.description}</p>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => saveEdit(cat.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-lime-signal/50 bg-lime-signal/15 text-lime-signal"
                        title="Save category"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCatId(null)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-subtle text-ink-muted"
                        title="Cancel"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-subtle bg-deep text-ink-secondary hover:border-cyan-electric/60 hover:text-cyan-electric"
                        title="Rename category"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteSkillCategory(cat.id);
                          showToast(`Deleted "${cat.name}" category.`, 'info');
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-subtle bg-deep text-ink-secondary hover:border-rose-500/50 hover:text-rose-400"
                        title="Delete category"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Tags */}
              <div className="mt-4 flex flex-wrap gap-2">
                {cat.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line-subtle bg-midnight/80 px-2.5 py-1.5 font-mono text-xs text-ink-primary"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkillFromCategory(cat.id, skill)}
                      className="text-ink-muted transition-colors hover:text-rose-400"
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {cat.skills.length === 0 && (
                  <span className="text-xs italic text-ink-muted">No skill tags added yet.</span>
                )}
              </div>

              {/* Add Skill Tag Input */}
              <div className="mt-4 flex gap-2 border-t border-line-subtle/60 pt-4">
                <input
                  type="text"
                  value={skillDrafts[cat.id] ?? ''}
                  onChange={(e) =>
                    setSkillDrafts((prev) => ({ ...prev, [cat.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill(cat.id);
                    }
                  }}
                  placeholder="Add skill tag and press Enter..."
                  className="admin-input py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleAddSkill(cat.id)}
                  className="shrink-0 rounded-lg border border-cyan-electric/45 bg-cyan-electric/15 px-3.5 py-2 text-xs font-semibold text-cyan-electric transition-colors hover:bg-cyan-electric hover:text-midnight"
                >
                  Add Tag
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

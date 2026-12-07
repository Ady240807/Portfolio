import React, { useState, useEffect, useRef } from 'react';
import { ProjectItem } from '../data/portfolio';
import {
  X,
  ArrowRight,
  Layers,
  Cpu,
  Activity,
  Lightbulb,
  Upload,
  FileText,
  Plus,
  Trash2,
  Edit3,
  Check,
  RotateCcw,
  ExternalLink,
  Download,
  Image as ImageIcon,
  FileUp,
  Link as LinkIcon,
  Maximize2,
  ZoomIn,
} from 'lucide-react';
import {
  StoredProjectMedia,
  ProjectCustomDetails,
  getProjectMediaFromDB,
  saveProjectMediaToDB,
  removeProjectMediaFromDB,
  getProjectCustomDetails,
  saveProjectCustomDetails,
  resetProjectCustomDetails,
} from '../utils/storageDB';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onProjectUpdated?: () => void;
  isOwnerMode?: boolean;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onProjectUpdated,
  isOwnerMode = false,
}) => {
  if (!project) return null;

  const isGreen = project.theme === 'green';
  const badgeStyle = isGreen
    ? 'bg-[#10b981]/15 text-[#10b981] border-[#10b981]/30'
    : 'bg-[#ea580c]/15 text-[#ea580c] border-[#ea580c]/30';

  const headingAccent = isGreen ? 'text-[#10b981]' : 'text-[#ea580c]';
  const tagAccent = isGreen
    ? 'border-[#10b981]/30 bg-[#10b981]/10 text-[#34d399]'
    : 'border-[#ea580c]/30 bg-[#ea580c]/10 text-[#fb923c]';
  const buttonAccent = isGreen
    ? 'bg-[#10b981] hover:bg-[#059669] text-white'
    : 'bg-[#ea580c] hover:bg-[#c2410c] text-white';

  // State for project media and customization
  const [mediaList, setMediaList] = useState<StoredProjectMedia[]>([]);
  const [customDetails, setCustomDetails] = useState<ProjectCustomDetails | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Form states for editing project text
  const [editTitle, setEditTitle] = useState(project.title);
  const [editBrief, setEditBrief] = useState(project.brief);
  const [editSummary, setEditSummary] = useState(project.summary);
  const [editContext, setEditContext] = useState(project.context || '');
  const [editComponents, setEditComponents] = useState<string[]>(project.components || []);
  const [newComponentInput, setNewComponentInput] = useState('');
  const [editUseCases, setEditUseCases] = useState<string[]>(project.useCases || []);
  const [newUseCaseInput, setNewUseCaseInput] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  // Upload photo form state
  const [showAddPhotoModal, setShowAddPhotoModal] = useState(false);
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const photoFileInputRef = useRef<HTMLInputElement | null>(null);

  // Upload document form state
  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [docTab, setDocTab] = useState<'file' | 'link'>('file');
  const [docTitle, setDocTitle] = useState('');
  const [docCaption, setDocCaption] = useState('');
  const [docFileName, setDocFileName] = useState('');
  const [docFileSize, setDocFileSize] = useState('');
  const [docDataUrl, setDocDataUrl] = useState<string | null>(null);
  const [docExternalUrl, setDocExternalUrl] = useState('');
  const docFileInputRef = useRef<HTMLInputElement | null>(null);

  // Fullscreen photo lightbox
  const [fullscreenPhoto, setFullscreenPhoto] = useState<{ url: string; title: string; caption?: string } | null>(null);

  // Load project media & overrides on mount or project change
  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      const [media, overrides] = await Promise.all([
        getProjectMediaFromDB(project.id),
        getProjectCustomDetails(project.id),
      ]);
      if (isMounted) {
        setMediaList(media);
        if (overrides) {
          setCustomDetails(overrides);
          setEditTitle(overrides.title ?? project.title);
          setEditBrief(overrides.brief ?? project.brief);
          setEditSummary(overrides.summary ?? project.summary);
          setEditContext(overrides.context ?? (project.context || ''));
          setEditComponents(overrides.components ?? (project.components || []));
          setEditUseCases(overrides.useCases ?? (project.useCases || []));
        } else {
          setEditTitle(project.title);
          setEditBrief(project.brief);
          setEditSummary(project.summary);
          setEditContext(project.context || '');
          setEditComponents(project.components || []);
          setEditUseCases(project.useCases || []);
        }
      }
    };
    loadData();

    const handleMediaUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.projectId === project.id) {
        getProjectMediaFromDB(project.id).then((m) => {
          if (isMounted) setMediaList(m);
        });
      }
    };

    const handleDetailsUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.projectId === project.id) {
        getProjectCustomDetails(project.id).then((ov) => {
          if (isMounted) setCustomDetails(ov);
        });
      }
    };

    window.addEventListener('project-media-updated', handleMediaUpdate);
    window.addEventListener('project-details-updated', handleDetailsUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener('project-media-updated', handleMediaUpdate);
      window.removeEventListener('project-details-updated', handleDetailsUpdate);
    };
  }, [project.id]);

  const activeTitle = customDetails?.title ?? project.title;
  const activeSummary = customDetails?.summary ?? project.summary;
  const activeContext = customDetails?.context ?? project.context;
  const activeComponents = customDetails?.components ?? project.components;
  const activeUseCases = customDetails?.useCases ?? project.useCases;

  const uploadedPhotos = mediaList
    .filter((m) => m.type === 'photo')
    .filter((m) => {
      return !/block|circuit\s*diagram/i.test(m.title + ' ' + (m.caption || '')) && m.id !== 'aqi-build';
    });
  const uploadedDocs = mediaList.filter((m) => m.type === 'document');

  // Handle saving customized project details
  const handleSaveDetails = async () => {
    const updated: ProjectCustomDetails = {
      projectId: project.id,
      title: editTitle.trim() || project.title,
      brief: editBrief.trim() || project.brief,
      summary: editSummary.trim() || project.summary,
      context: editContext.trim(),
      components: editComponents,
      useCases: editUseCases,
    };
    await saveProjectCustomDetails(updated);
    setCustomDetails(updated);
    setIsEditing(false);
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 3000);
    onProjectUpdated?.();
  };

  const handleResetDetails = async () => {
    if (confirm('Reset project details to original content?')) {
      await resetProjectCustomDetails(project.id);
      setCustomDetails(null);
      setEditTitle(project.title);
      setEditBrief(project.brief);
      setEditSummary(project.summary);
      setEditContext(project.context || '');
      setEditComponents(project.components || []);
      setEditUseCases(project.useCases || []);
      setIsEditing(false);
      onProjectUpdated?.();
    }
  };

  // Add component chip
  const handleAddComponent = () => {
    if (newComponentInput.trim()) {
      setEditComponents([...editComponents, newComponentInput.trim()]);
      setNewComponentInput('');
    }
  };

  // Remove component chip
  const handleRemoveComponent = (idx: number) => {
    setEditComponents(editComponents.filter((_, i) => i !== idx));
  };

  // Add use case
  const handleAddUseCase = () => {
    if (newUseCaseInput.trim()) {
      setEditUseCases([...editUseCases, newUseCaseInput.trim()]);
      setNewUseCaseInput('');
    }
  };

  // Remove use case
  const handleRemoveUseCase = (idx: number) => {
    setEditUseCases(editUseCases.filter((_, i) => i !== idx));
  };

  // File pick for photo
  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!photoTitle) {
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
      setPhotoTitle(nameWithoutExt);
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Save new photo
  const handleSavePhoto = async () => {
    if (!photoDataUrl) return;
    const newMedia: StoredProjectMedia = {
      id: `photo_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      projectId: project.id,
      type: 'photo',
      title: photoTitle.trim() || 'Project Photo',
      caption: photoCaption.trim() || undefined,
      dataUrl: photoDataUrl,
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
    await saveProjectMediaToDB(newMedia);
    setShowAddPhotoModal(false);
    setPhotoTitle('');
    setPhotoCaption('');
    setPhotoDataUrl(null);
    onProjectUpdated?.();
  };

  // File pick for document
  const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocFileName(file.name);
    const sizeKb = Math.round(file.size / 1024);
    setDocFileSize(sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`);
    if (!docTitle) {
      setDocTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDocDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Save new document
  const handleSaveDocument = async () => {
    if (docTab === 'file' && !docDataUrl) return;
    if (docTab === 'link' && !docExternalUrl.trim()) return;

    const newMedia: StoredProjectMedia = {
      id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      projectId: project.id,
      type: 'document',
      title: docTitle.trim() || docFileName || 'Project Document',
      caption: docCaption.trim() || undefined,
      dataUrl: docTab === 'file' ? docDataUrl || undefined : undefined,
      externalUrl: docTab === 'link' ? docExternalUrl.trim() : undefined,
      fileName: docTab === 'file' ? docFileName : undefined,
      fileSize: docTab === 'file' ? docFileSize : 'Web Resource',
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
    await saveProjectMediaToDB(newMedia);
    setShowAddDocModal(false);
    setDocTitle('');
    setDocCaption('');
    setDocFileName('');
    setDocFileSize('');
    setDocDataUrl(null);
    setDocExternalUrl('');
    onProjectUpdated?.();
  };

  // Remove media item
  const handleDeleteMedia = async (id: string) => {
    if (confirm('Delete this item from project?')) {
      await removeProjectMediaFromDB(id, project.id);
      onProjectUpdated?.();
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto"
        onClick={onClose}
      >
        <div
          className="w-full max-w-4xl max-h-[92vh] bg-[#161920] border border-[#262b37] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#e5e7eb] my-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Header */}
          <div className="flex items-start justify-between p-5 sm:p-6 border-b border-[#262b37] bg-[#1c202a]">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border ${badgeStyle}`}
                >
                  {project.type}
                </span>
                {customDetails && isOwnerMode && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400">
                    Customized
                  </span>
                )}
                {uploadedPhotos.length > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
                    {uploadedPhotos.length} {uploadedPhotos.length === 1 ? 'Photo' : 'Photos'}
                  </span>
                )}
                {uploadedDocs.length > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/30">
                    {uploadedDocs.length} {uploadedDocs.length === 1 ? 'Document' : 'Documents'}
                  </span>
                )}
              </div>

              <h2 className="font-condensed text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white leading-tight">
                {activeTitle}
              </h2>
            </div>

            <div className="flex items-center gap-2 ml-3 shrink-0">
              {isOwnerMode && (
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    isEditing
                      ? 'bg-amber-500 text-black border-amber-400'
                      : 'bg-[#262b37] hover:bg-[#374151] text-white border-[#262b37]'
                  }`}
                  title="Edit project text, components, and use cases"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEditing ? 'Editing...' : 'Edit Details'}</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[#9ca3af] hover:text-white hover:bg-[#262b37] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Success Notification Banner */}
          {saveSuccessMsg && (
            <div className="bg-[#10b981]/15 border-b border-[#10b981]/30 px-6 py-2.5 text-xs text-[#10b981] flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium">
                <Check className="w-4 h-4" /> Project details updated successfully
              </span>
            </div>
          )}

          {/* Scrollable Body */}
          <div className="p-5 sm:p-8 overflow-y-auto space-y-8 max-h-[76vh]">
            
            {/* EDIT MODE PANEL */}
            {isEditing && isOwnerMode && (
              <div className="p-5 rounded-2xl bg-[#12141a] border-2 border-amber-500/40 space-y-5 shadow-xl animate-fade-in">
                <div className="flex items-center justify-between border-b border-[#262b37] pb-3">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-amber-400" />
                    <span className="font-condensed text-base font-bold uppercase text-white">
                      Edit Project Details
                    </span>
                  </div>
                  {customDetails && (
                    <button
                      onClick={handleResetDetails}
                      className="inline-flex items-center gap-1 text-[11px] text-[#9ca3af] hover:text-red-400 transition-colors cursor-pointer font-mono"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset to Original</span>
                    </button>
                  )}
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-mono uppercase text-[#9ca3af] mb-1">Project Title</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#9ca3af] mb-1">Brief Description (Card View)</label>
                    <textarea
                      rows={2}
                      value={editBrief}
                      onChange={(e) => setEditBrief(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#9ca3af] mb-1">Full Summary</label>
                    <textarea
                      rows={4}
                      value={editSummary}
                      onChange={(e) => setEditSummary(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono uppercase text-[#9ca3af] mb-1">Context</label>
                    <textarea
                      rows={2}
                      value={editContext}
                      onChange={(e) => setEditContext(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                    />
                  </div>

                  {/* Edit Components List */}
                  <div>
                    <label className="block font-mono uppercase text-[#9ca3af] mb-1">Components List</label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {editComponents.map((comp, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-[#1c202a] border border-[#262b37] text-white text-xs flex items-center gap-1.5"
                        >
                          <span>{comp}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveComponent(idx)}
                            className="text-[#9ca3af] hover:text-red-400 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add component name..."
                        value={newComponentInput}
                        onChange={(e) => setNewComponentInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddComponent();
                          }
                        }}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-[#1c202a] border border-[#262b37] text-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddComponent}
                        className="px-3 py-1.5 rounded-lg bg-[#262b37] hover:bg-[#374151] text-white text-xs font-semibold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Edit Use Cases */}
                  <div>
                    <label className="block font-mono uppercase text-[#9ca3af] mb-1">Use Cases</label>
                    <div className="space-y-1.5 mb-2">
                      {editUseCases.map((uc, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-lg bg-[#1c202a] border border-[#262b37] text-xs text-[#d1d5db]"
                        >
                          <span>{uc}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveUseCase(idx)}
                            className="text-[#9ca3af] hover:text-red-400 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add new use case..."
                        value={newUseCaseInput}
                        onChange={(e) => setNewUseCaseInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddUseCase();
                          }
                        }}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-[#1c202a] border border-[#262b37] text-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddUseCase}
                        className="px-3 py-1.5 rounded-lg bg-[#262b37] hover:bg-[#374151] text-white text-xs font-semibold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#262b37]">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-xl bg-[#1c202a] hover:bg-[#262b37] text-[#9ca3af] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDetails}
                    className="px-5 py-2 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shadow-md"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="space-y-2">
              <h3 className={`font-condensed text-lg uppercase tracking-wider font-bold ${headingAccent}`}>
                Summary
              </h3>
              <p className="text-sm sm:text-base text-[#d1d5db] leading-relaxed">
                {activeSummary}
              </p>
            </div>

            {/* Flow Graphic (For AQI Project) */}
            {project.flowGraphic && (
              <div className="space-y-3">
                <h3 className={`font-condensed text-lg uppercase tracking-wider font-bold ${headingAccent} flex items-center gap-2`}>
                  <Activity className="w-4 h-4" />
                  <span>System Flow Graphic</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  {project.flowGraphic.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#1c202a] border border-[#262b37] flex flex-col justify-between relative group hover:border-[#10b981]/50 transition-colors"
                    >
                      <div>
                        <span className="text-xs font-mono font-bold text-[#10b981]">
                          {step.step}
                        </span>
                        <h4 className="font-condensed text-lg font-bold uppercase text-white mt-1">
                          {step.label}
                        </h4>
                        <p className="text-xs text-[#9ca3af] mt-1 leading-snug">
                          {step.detail}
                        </p>
                      </div>
                      {idx < project.flowGraphic!.length - 1 && (
                        <div className="hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-[#10b981]">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Components Chips */}
            {activeComponents && activeComponents.length > 0 && (
              <div className="space-y-3">
                <h3 className={`font-condensed text-lg uppercase tracking-wider font-bold ${headingAccent} flex items-center gap-2`}>
                  <Cpu className="w-4 h-4" />
                  <span>Components</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {activeComponents.map((comp, idx) => (
                    <span
                      key={idx}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${tagAccent}`}
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Context & Use Cases */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeContext && (
                <div className="p-5 rounded-xl bg-[#1c202a] border border-[#262b37] space-y-2">
                  <h4 className={`font-condensed text-base uppercase tracking-wider font-bold ${headingAccent}`}>
                    Context
                  </h4>
                  <p className="text-xs sm:text-sm text-[#9ca3af] leading-relaxed">
                    {activeContext}
                  </p>
                </div>
              )}

              {activeUseCases && activeUseCases.length > 0 && (
                <div className="p-5 rounded-xl bg-[#1c202a] border border-[#262b37] space-y-2">
                  <h4 className={`font-condensed text-base uppercase tracking-wider font-bold ${headingAccent} flex items-center gap-1.5`}>
                    <Lightbulb className="w-4 h-4" />
                    <span>Use Cases</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#9ca3af]">
                    {activeUseCases.map((uc, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${isGreen ? 'bg-[#10b981]' : 'bg-[#ea580c]'}`}></span>
                        <span>{uc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* ================= PROJECT PHOTOS SECTION ================= */}
            {(uploadedPhotos.length > 0 || isOwnerMode) && (
              <div className="space-y-4 pt-2 border-t border-[#262b37]">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className={`font-condensed text-lg uppercase tracking-wider font-bold ${headingAccent} flex items-center gap-2`}>
                      <ImageIcon className="w-4 h-4" />
                      <span>Project Photos &amp; Visuals</span>
                    </h3>
                    <p className="text-xs text-[#9ca3af]">
                      {isOwnerMode
                        ? 'Upload photos of your build, schematics, or exhibition presentations as-is.'
                        : 'Photographs, build prototypes, and exhibition presentations.'}
                    </p>
                  </div>

                  {isOwnerMode && (
                    <button
                      onClick={() => setShowAddPhotoModal(true)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl ${buttonAccent} text-xs font-semibold uppercase tracking-wider transition-all shadow-md cursor-pointer`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Photo</span>
                    </button>
                  )}
                </div>

                {/* Uploaded User Photos */}
                {uploadedPhotos.length > 0 && (
                  <div className="space-y-3">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#9ca3af]">
                      Attached Photos ({uploadedPhotos.length}):
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {uploadedPhotos.map((photo) => (
                        <div
                          key={photo.id}
                          className="bg-[#12141a] border border-[#262b37] hover:border-[#ea580c]/50 rounded-xl overflow-hidden group flex flex-col justify-between transition-colors shadow-sm"
                        >
                          <div
                            className="relative aspect-[4/3] bg-black cursor-pointer overflow-hidden flex items-center justify-center"
                            onClick={() => setFullscreenPhoto({ url: photo.dataUrl || '', title: photo.title, caption: photo.caption })}
                          >
                            <img
                              src={photo.dataUrl}
                              alt={photo.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                              <span className="px-2.5 py-1 rounded bg-[#ea580c] text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 shadow">
                                <ZoomIn className="w-3.5 h-3.5" /> View Photo
                              </span>
                            </div>
                          </div>

                          <div className="p-3 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <h5 className="font-condensed text-sm font-bold uppercase text-white truncate">
                                {photo.title}
                              </h5>
                              {isOwnerMode && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteMedia(photo.id);
                                  }}
                                  className="text-[#9ca3af] hover:text-red-400 p-1 rounded transition-colors cursor-pointer"
                                  title="Delete photo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            {photo.caption && (
                              <p className="text-[11px] text-[#9ca3af] line-clamp-2">
                                {photo.caption}
                              </p>
                            )}
                            <span className="text-[10px] font-mono text-[#6b7280] block pt-1">
                              Added {photo.createdAt}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {uploadedPhotos.length === 0 && isOwnerMode && (
                  <div
                    onClick={() => setShowAddPhotoModal(true)}
                    className="p-8 rounded-xl bg-[#12141a] border border-dashed border-[#262b37] hover:border-[#ea580c]/50 text-center space-y-2 cursor-pointer transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#1c202a] text-[#ea580c] flex items-center justify-center mx-auto">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <h5 className="text-xs font-semibold text-white">No photos attached yet</h5>
                      <p className="text-[11px] text-[#9ca3af]">
                        Click &quot;Add Photo&quot; above to upload photos of this project as-is.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= PROJECT DOCUMENTS SECTION ================= */}
            <div className="space-y-4 pt-2 border-t border-[#262b37]">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className={`font-condensed text-lg uppercase tracking-wider font-bold ${headingAccent} flex items-center gap-2`}>
                    <FileText className="w-4 h-4" />
                    <span>Project Documents &amp; Papers</span>
                  </h3>
                  <p className="text-xs text-[#9ca3af]">
                    {isOwnerMode
                      ? 'Attach PDFs, research papers, circuit schematics, or links (Google Drive, GitHub).'
                      : 'Technical publications, schematics, and documentation.'}
                  </p>
                </div>

                {isOwnerMode && (
                  <button
                    onClick={() => setShowAddDocModal(true)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl ${buttonAccent} text-xs font-semibold uppercase tracking-wider transition-all shadow-md cursor-pointer`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Document</span>
                  </button>
                )}
              </div>

              {uploadedDocs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {uploadedDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-4 rounded-xl bg-[#12141a] border border-[#262b37] hover:border-[#ea580c]/50 transition-colors flex items-start justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 overflow-hidden">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                          {doc.externalUrl ? (
                            <LinkIcon className="w-5 h-5" />
                          ) : (
                            <FileText className="w-5 h-5" />
                          )}
                        </div>
                        <div className="overflow-hidden">
                          <h5 className="font-condensed text-sm font-bold uppercase text-white truncate group-hover:text-[#ea580c] transition-colors">
                            {doc.title}
                          </h5>
                          {doc.caption && (
                            <p className="text-xs text-[#9ca3af] line-clamp-1 mt-0.5">
                              {doc.caption}
                            </p>
                          )}
                          <div className="flex items-center gap-2 text-[10px] font-mono text-[#6b7280] mt-1">
                            <span>{doc.fileSize}</span>
                            <span>•</span>
                            <span>{doc.createdAt}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {doc.externalUrl ? (
                          <a
                            href={doc.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-[#1c202a] hover:bg-[#262b37] text-white text-xs transition-colors"
                            title="Open external link"
                          >
                            <ExternalLink className="w-4 h-4 text-[#ea580c]" />
                          </a>
                        ) : doc.dataUrl ? (
                          <a
                            href={doc.dataUrl}
                            download={doc.fileName || `${doc.title}.pdf`}
                            className="p-2 rounded-lg bg-[#1c202a] hover:bg-[#262b37] text-white text-xs transition-colors"
                            title="Download document"
                          >
                            <Download className="w-4 h-4 text-[#ea580c]" />
                          </a>
                        ) : null}

                        {isOwnerMode && (
                          <button
                            onClick={() => handleDeleteMedia(doc.id)}
                            className="p-2 rounded-lg hover:bg-red-500/15 text-[#9ca3af] hover:text-red-400 transition-colors cursor-pointer"
                            title="Delete document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                isOwnerMode ? (
                  <div className="p-6 rounded-xl bg-[#12141a] border border-dashed border-[#262b37] text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-[#1c202a] text-[#9ca3af] flex items-center justify-center mx-auto">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <h5 className="text-xs font-semibold text-white">No documents attached yet</h5>
                      <p className="text-[11px] text-[#9ca3af]">
                        Click &quot;Add Document&quot; above to upload project documentation, research papers, or external links.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-xl bg-[#12141a] border border-[#262b37] text-center space-y-1.5">
                    <div className="w-9 h-9 rounded-xl bg-[#1c202a] text-blue-400 flex items-center justify-center mx-auto">
                      <FileText className="w-4 h-4" />
                    </div>
                    <h5 className="text-xs font-semibold text-white">Project Records</h5>
                    <p className="text-[11px] text-[#9ca3af]">
                      Detailed research documentation, source code, and competition papers available upon academic inquiry.
                    </p>
                  </div>
                )
              )}
            </div>

          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:p-5 border-t border-[#262b37] bg-[#1c202a] flex items-center justify-between">
            <span className="text-xs font-mono text-[#9ca3af]">
              {uploadedPhotos.length} Photos • {uploadedDocs.length} Documents
            </span>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-[#262b37] hover:bg-[#374151] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* ================= ADD PHOTO SUB-MODAL ================= */}
      {showAddPhotoModal && isOwnerMode && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowAddPhotoModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[#161920] border border-[#262b37] rounded-2xl p-6 space-y-5 text-[#e5e7eb] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#262b37] pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#ea580c]" />
                <h4 className="font-condensed text-xl font-bold uppercase text-white">
                  Add Photo to {project.title}
                </h4>
              </div>
              <button
                onClick={() => setShowAddPhotoModal(false)}
                className="text-[#9ca3af] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="file"
              ref={photoFileInputRef}
              accept="image/*"
              onChange={handlePhotoFileChange}
              className="hidden"
            />

            <div className="space-y-4 text-xs">
              {photoDataUrl ? (
                <div className="space-y-2">
                  <div className="relative aspect-[16/9] bg-black rounded-xl overflow-hidden border border-[#262b37] flex items-center justify-center">
                    <img
                      src={photoDataUrl}
                      alt="Preview"
                      className="w-full h-full object-contain"
                    />
                    <button
                      onClick={() => setPhotoDataUrl(null)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-red-500 transition-colors"
                      title="Clear photo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => photoFileInputRef.current?.click()}
                    className="w-full py-2 rounded-lg bg-[#1c202a] hover:bg-[#262b37] text-xs text-[#d1d5db] font-medium transition-colors"
                  >
                    Change Selected Photo
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => photoFileInputRef.current?.click()}
                  className="p-8 rounded-xl border-2 border-dashed border-[#ea580c]/50 hover:border-[#ea580c] bg-[#12141a] text-center cursor-pointer transition-colors space-y-2"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#ea580c]/15 text-[#ea580c] flex items-center justify-center mx-auto">
                    <FileUp className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-white block">Click to select photo</span>
                    <span className="text-xs text-[#9ca3af]">PNG, JPG, WebP supported</span>
                  </div>
                </div>
              )}

              <div>
                <label className="block font-mono uppercase text-[#9ca3af] mb-1">Photo Title</label>
                <input
                  type="text"
                  placeholder="e.g. Assembled Breadboard & DC Pump"
                  value={photoTitle}
                  onChange={(e) => setPhotoTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#9ca3af] mb-1">Caption / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Showing relay connection, MQ-135 sensor wiring and 5V regulator"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#262b37]">
              <button
                type="button"
                onClick={() => setShowAddPhotoModal(false)}
                className="px-4 py-2 rounded-xl bg-[#1c202a] text-[#9ca3af] hover:text-white text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!photoDataUrl}
                onClick={handleSavePhoto}
                className="px-5 py-2 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shadow-md"
              >
                Save Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ADD DOCUMENT SUB-MODAL ================= */}
      {showAddDocModal && isOwnerMode && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowAddDocModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[#161920] border border-[#262b37] rounded-2xl p-6 space-y-5 text-[#e5e7eb] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#262b37] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                <h4 className="font-condensed text-xl font-bold uppercase text-white">
                  Add Document or Research Paper
                </h4>
              </div>
              <button
                onClick={() => setShowAddDocModal(false)}
                className="text-[#9ca3af] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab switcher: File upload vs External Link */}
            <div className="flex rounded-xl bg-[#12141a] p-1 border border-[#262b37]">
              <button
                onClick={() => setDocTab('file')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                  docTab === 'file' ? 'bg-[#ea580c] text-white' : 'text-[#9ca3af] hover:text-white'
                }`}
              >
                <Upload className="w-3.5 h-3.5" /> Upload File (PDF/Doc)
              </button>
              <button
                onClick={() => setDocTab('link')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                  docTab === 'link' ? 'bg-[#ea580c] text-white' : 'text-[#9ca3af] hover:text-white'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" /> External URL / Link
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {docTab === 'file' ? (
                <>
                  <input
                    type="file"
                    ref={docFileInputRef}
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.csv"
                    onChange={handleDocFileChange}
                    className="hidden"
                  />

                  {docFileName ? (
                    <div className="p-4 rounded-xl bg-[#12141a] border border-[#262b37] flex items-center justify-between">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <FileText className="w-6 h-6 text-blue-400 shrink-0" />
                        <div className="overflow-hidden">
                          <span className="text-white font-medium block truncate">{docFileName}</span>
                          <span className="text-[11px] text-[#9ca3af] font-mono">{docFileSize}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDocFileName('');
                          setDocDataUrl(null);
                        }}
                        className="p-1 rounded text-[#9ca3af] hover:text-red-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => docFileInputRef.current?.click()}
                      className="p-8 rounded-xl border-2 border-dashed border-blue-500/50 hover:border-blue-400 bg-[#12141a] text-center cursor-pointer transition-colors space-y-2"
                    >
                      <div className="w-12 h-12 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center mx-auto">
                        <FileUp className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-white block">Click to select document</span>
                        <span className="text-xs text-[#9ca3af]">PDF, Word (.docx), PowerPoint, TXT</span>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div>
                  <label className="block font-mono uppercase text-[#9ca3af] mb-1">
                    Document or Resource URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/... or https://github.com/..."
                    value={docExternalUrl}
                    onChange={(e) => setDocExternalUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                  />
                </div>
              )}

              <div>
                <label className="block font-mono uppercase text-[#9ca3af] mb-1">Document Title</label>
                <input
                  type="text"
                  placeholder="e.g. Space Adaptation Syndrome - Experimental Research Paper"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#9ca3af] mb-1">Notes / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Complete methodology presented at A.K. Saha Memorial Contest"
                  value={docCaption}
                  onChange={(e) => setDocCaption(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#262b37]">
              <button
                type="button"
                onClick={() => setShowAddDocModal(false)}
                className="px-4 py-2 rounded-xl bg-[#1c202a] text-[#9ca3af] hover:text-white text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={docTab === 'file' ? !docDataUrl : !docExternalUrl.trim()}
                onClick={handleSaveDocument}
                className="px-5 py-2 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shadow-md"
              >
                Save Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= FULLSCREEN PHOTO LIGHTBOX ================= */}
      {fullscreenPhoto && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-md animate-fade-in"
          onClick={() => setFullscreenPhoto(null)}
        >
          <div
            className="max-w-5xl max-h-[92vh] flex flex-col items-center justify-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-white px-2">
              <div>
                <h4 className="font-condensed text-lg font-bold uppercase">{fullscreenPhoto.title}</h4>
                {fullscreenPhoto.caption && (
                  <p className="text-xs text-[#9ca3af]">{fullscreenPhoto.caption}</p>
                )}
              </div>
              <button
                onClick={() => setFullscreenPhoto(null)}
                className="p-2 rounded-xl bg-[#1c202a] hover:bg-[#262b37] text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#262b37] bg-black shadow-2xl max-h-[80vh] flex items-center justify-center">
              <img
                src={fullscreenPhoto.url}
                alt={fullscreenPhoto.title}
                className="max-h-[80vh] max-w-full object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

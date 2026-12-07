import React, { useState, useEffect } from 'react';
import {
  PERSONAL_INFO,
  SKILLS_LIST,
  EXPERIENCE_SECTIONS,
  PROJECTS_LIST,
  AWARDS_LIST,
  ProjectItem,
  AwardItem,
} from './data/portfolio';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { CertificateModal } from './components/CertificateModal';
import { getCertificatePhoto, saveCertificatePhoto } from './utils/certificatePhotoStore';
import {
  StoredProjectMedia,
  ProjectCustomDetails,
  getProjectMediaFromDB,
  getProjectCustomDetails,
} from './utils/storageDB';
import {
  ArrowDown,
  ArrowUpRight,
  Mail,
  Linkedin,
  Copy,
  Check,
  Send,
  Calendar,
  ExternalLink,
  Award,
  Layers,
  Sparkles,
  ChevronRight,
  Activity,
  Wind,
  Sprout,
  Compass,
  Upload,
  Plus,
  FileText,
  Image as ImageIcon,
  Trash2,
  X,
  Lock,
  Key,
  Cpu,
  ShieldCheck,
} from 'lucide-react';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedAward, setSelectedAward] = useState<AwardItem | null>(null);

  // Awards Tag Filter
  const [awardTagFilter, setAwardTagFilter] = useState<'All' | 'Research and Innovation' | 'Leadership and Character' | 'Debate'>('All');

  // Contact Form State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [emailCopied, setEmailCopied] = useState(false);
  const [emailDrafted, setEmailDrafted] = useState(false);

  const getMailSubject = () => {
    return formName ? `Portfolio Inquiry from ${formName}` : 'Portfolio Inquiry for Adyaan Singh';
  };

  const getMailBody = () => {
    const lines = [];
    if (formMessage.trim()) {
      lines.push(formMessage.trim());
    } else {
      lines.push('Hi Adyaan,\n\nI came across your portfolio and wanted to reach out regarding...');
    }
    lines.push('');
    lines.push('---');
    if (formName.trim()) lines.push(`Name: ${formName.trim()}`);
    if (formEmail.trim()) lines.push(`Email: ${formEmail.trim()}`);
    return lines.join('\n');
  };

  const mailtoUrl = `mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(getMailSubject())}&body=${encodeURIComponent(getMailBody())}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PERSONAL_INFO.email)}&su=${encodeURIComponent(getMailSubject())}&body=${encodeURIComponent(getMailBody())}`;

  const triggerDirectMail = (url: string) => {
    setEmailDrafted(true);
    const tempLink = document.createElement('a');
    tempLink.href = url;
    tempLink.target = url.startsWith('http') ? '_blank' : '_top';
    tempLink.rel = 'noopener noreferrer';
    document.body.appendChild(tempLink);
    tempLink.click();
    tempLink.remove();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerDirectMail(mailtoUrl);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(PERSONAL_INFO.email);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2400);
  };

  // Intersection Observer to highlight active section in navbar
  useEffect(() => {
    const sectionIds = ['home', 'about', 'skills', 'experience', 'projects', 'awards', 'contact'];
    const handleScroll = () => {
      const scrollY = window.scrollY + 180;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollY) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Owner mode state (defaults to false for all external visitors)
  const [isOwnerMode, setIsOwnerMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('adyaan_portfolio_owner_mode') === 'true';
    } catch {
      return false;
    }
  });
  const [showOwnerLoginModal, setShowOwnerLoginModal] = useState<boolean>(false);
  const [ownerPasscodeInput, setOwnerPasscodeInput] = useState<string>('');
  const [ownerPasscodeError, setOwnerPasscodeError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('owner') === 'true' || params.get('admin') === 'true' || params.get('edit') === 'true') {
        setShowOwnerLoginModal(true);
      }
    } catch {}

    const handleKeyDown = (e: KeyboardEvent) => {
      // Secret owner shortcut: Ctrl+Shift+O or Cmd+Shift+O
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'O' || e.key === 'o')) {
        e.preventDefault();
        setShowOwnerLoginModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleUnlockOwnerMode = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = ownerPasscodeInput.trim().toLowerCase();
    if (clean === 'adyaan2026' || clean === 'adyaan' || clean === 'singhadyaan') {
      setIsOwnerMode(true);
      try {
        sessionStorage.setItem('adyaan_portfolio_owner_mode', 'true');
      } catch {}
      setShowOwnerLoginModal(false);
      setOwnerPasscodeInput('');
      setOwnerPasscodeError(null);
    } else {
      setOwnerPasscodeError('Incorrect passcode. Please try again.');
    }
  };

  const handleExitOwnerMode = () => {
    setIsOwnerMode(false);
    try {
      sessionStorage.removeItem('adyaan_portfolio_owner_mode');
    } catch {}
  };

  const [, setCertUpdateTick] = useState(0);
  const batchFileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Dynamic Project Media (Photos & Documents) & Details overrides
  const [projectMediaMap, setProjectMediaMap] = useState<Record<string, StoredProjectMedia[]>>({});
  const [projectDetailsMap, setProjectDetailsMap] = useState<Record<string, ProjectCustomDetails>>({});

  const loadProjectsData = async () => {
    const mediaMap: Record<string, StoredProjectMedia[]> = {};
    const detailsMap: Record<string, ProjectCustomDetails> = {};
    await Promise.all(
      PROJECTS_LIST.map(async (p) => {
        const [media, details] = await Promise.all([
          getProjectMediaFromDB(p.id),
          getProjectCustomDetails(p.id),
        ]);
        mediaMap[p.id] = media;
        if (details) detailsMap[p.id] = details;
      })
    );
    setProjectMediaMap(mediaMap);
    setProjectDetailsMap(detailsMap);
  };

  useEffect(() => {
    loadProjectsData();

    const handleProjMediaUpdate = () => loadProjectsData();
    const handleProjDetailsUpdate = () => loadProjectsData();
    window.addEventListener('project-media-updated', handleProjMediaUpdate);
    window.addEventListener('project-details-updated', handleProjDetailsUpdate);
    return () => {
      window.removeEventListener('project-media-updated', handleProjMediaUpdate);
      window.removeEventListener('project-details-updated', handleProjDetailsUpdate);
    };
  }, []);

  // Custom Awards added by user on their own
  const [customAwards, setCustomAwards] = useState<AwardItem[]>([]);
  const [showAddCustomAwardModal, setShowAddCustomAwardModal] = useState(false);
  const [newAwardTitle, setNewAwardTitle] = useState('');
  const [newAwardTag, setNewAwardTag] = useState<'Research and Innovation' | 'Leadership and Character' | 'Debate'>('Research and Innovation');
  const [newAwardIssuingBody, setNewAwardIssuingBody] = useState('');
  const [newAwardDate, setNewAwardDate] = useState('');
  const [newAwardDetail, setNewAwardDetail] = useState('');
  const [newAwardPhotoDataUrl, setNewAwardPhotoDataUrl] = useState<string | null>(null);
  const newAwardFileInputRef = React.useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('adyaan_portfolio_custom_awards');
      if (stored) setCustomAwards(JSON.parse(stored));
    } catch (e) {
      console.error('Failed to load custom awards:', e);
    }
  }, []);

  const handleSaveCustomAward = () => {
    if (!newAwardTitle.trim()) return;
    const certKey = `custom_${Date.now()}`;
    const newAward: AwardItem = {
      id: `award_${Date.now()}`,
      title: newAwardTitle.trim(),
      tag: newAwardTag,
      thumbnailPlaceholder: newAwardTitle.trim(),
      detail: newAwardDetail.trim() || 'Certificate of recognition',
      certificates: [
        {
          key: certKey as any,
          label: newAwardTitle.trim(),
          sublabel: newAwardIssuingBody.trim() || 'Certificate',
          date: newAwardDate.trim() || '2024',
          issuingBody: newAwardIssuingBody.trim() || 'Official Institution',
        },
      ],
    };

    if (newAwardPhotoDataUrl) {
      saveCertificatePhoto(certKey, newAwardPhotoDataUrl);
    }

    const updated = [...customAwards, newAward];
    setCustomAwards(updated);
    try {
      localStorage.setItem('adyaan_portfolio_custom_awards', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save custom award:', e);
    }

    setShowAddCustomAwardModal(false);
    setNewAwardTitle('');
    setNewAwardIssuingBody('');
    setNewAwardDate('');
    setNewAwardDetail('');
    setNewAwardPhotoDataUrl(null);
  };

  const handleDeleteCustomAward = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this certificate entry?')) {
      const updated = customAwards.filter((a) => a.id !== id);
      setCustomAwards(updated);
      localStorage.setItem('adyaan_portfolio_custom_awards', JSON.stringify(updated));
    }
  };

  useEffect(() => {
    const handleUpdate = () => setCertUpdateTick((t) => t + 1);
    window.addEventListener('certificate-photos-updated', handleUpdate);
    return () => window.removeEventListener('certificate-photos-updated', handleUpdate);
  }, []);

  const handleBatchPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const certKeys: string[] = [
      'principal-2024',
      'vandana-2024',
      'saha-2024',
      'ajwani-2024',
      'hackathon-2024',
      'debate-turncoat-2023',
      'inspire-state-2024',
      'bedi-2023',
      'debate-asian-2023',
      'inspire-dst-2023',
    ];

    Array.from(files).forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const targetKey = certKeys[index % certKeys.length];
          saveCertificatePhoto(targetKey, reader.result);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const allAwards = [...AWARDS_LIST, ...customAwards];
  const filteredAwards = allAwards.filter((award) => {
    if (awardTagFilter === 'All') return true;
    return award.tag === awardTagFilter;
  });

  return (
    <div className="min-h-screen bg-[#0f1115] text-[#e5e7eb] font-sans selection:bg-[#ea580c] selection:text-white flex flex-col">
      {/* Owner Mode Status Banner */}
      {isOwnerMode && (
        <div className="sticky top-0 z-50 bg-gradient-to-r from-amber-600 via-[#ea580c] to-amber-700 text-white text-xs font-semibold py-2.5 px-4 shadow-xl flex items-center justify-between gap-3 border-b border-amber-400/40">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-200" />
            <span>
              <strong>Owner Edit Mode Active</strong> — Project customization, certificate uploads, and document attachment tools are enabled.
            </span>
          </div>
          <button
            onClick={handleExitOwnerMode}
            className="px-3 py-1 rounded-lg bg-black/50 hover:bg-black/75 text-white text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer shrink-0 border border-white/20"
          >
            Exit / Lock Owner Mode
          </button>
        </div>
      )}

      {/* Sticky Top Navbar with "Currently" strip */}
      <Navbar activeSection={activeSection} />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24 sm:space-y-32 py-10 sm:py-16">
        
        {/* 1. HOME (Hero Section) */}
        <section
          id="home"
          className="pt-8 sm:pt-16 pb-4 scroll-mt-28 flex flex-col justify-center items-start max-w-3xl space-y-6"
        >
          {/* Main Text & Actions */}
          <div className="space-y-3 text-left">
            <span className="text-xs uppercase tracking-widest font-mono text-[#ea580c] font-semibold">
              Portfolio
            </span>
            <h1 className="font-condensed text-5xl sm:text-7xl lg:text-8xl font-bold uppercase tracking-tight text-white leading-[0.95]">
              {PERSONAL_INFO.name}
            </h1>
          </div>

          <p className="text-lg sm:text-2xl text-[#d1d5db] font-normal leading-relaxed">
            {PERSONAL_INFO.tagline}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#projects')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] text-white text-sm font-semibold uppercase tracking-wider transition-all shadow-md shadow-[#ea580c]/20 flex items-center gap-2 group cursor-pointer"
            >
              <span>View my work</span>
              <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
            </a>

            <a
              href={`mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent('Portfolio Inquiry - Adyaan Singh')}`}
              target="_top"
              className="px-6 py-3 rounded-xl bg-[#161920] hover:bg-[#1e222c] text-white border border-[#262b37] text-sm font-semibold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer group"
            >
              <span>Get in touch</span>
              <Mail className="w-4 h-4 text-[#ea580c] group-hover:scale-110 transition-transform" />
            </a>
          </div>
        </section>

        {/* 2. ABOUT */}
        <section id="about" className="scroll-mt-28 space-y-8">
          <div className="space-y-2 border-b border-[#262b37] pb-4">
            <span className="text-xs uppercase tracking-widest font-mono text-[#ea580c] font-semibold">
              01 / Profile
            </span>
            <h2 className="font-condensed text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
              About
            </h2>
          </div>

          <div className="bg-[#161920] border border-[#262b37] rounded-2xl p-6 sm:p-10 space-y-8 shadow-sm">
            <p className="text-base sm:text-lg text-[#d1d5db] leading-relaxed">
              {PERSONAL_INFO.aboutParagraph}
            </p>

            {/* Skill Chips Row */}
            <div className="space-y-3 pt-2 border-t border-[#262b37]">
              <span className="text-xs uppercase tracking-wider font-mono text-[#9ca3af] block">
                Focus Areas &amp; Capabilities:
              </span>
              <div className="flex flex-wrap gap-2 sm:gap-2.5">
                {PERSONAL_INFO.skillChips.map((chip, idx) => (
                  <span
                    key={idx}
                    className="px-3.5 py-1.5 rounded-lg bg-[#1c202a] text-[#f3f4f6] border border-[#262b37] text-xs sm:text-sm font-medium hover:border-[#ea580c]/50 transition-colors"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. SKILLS */}
        <section id="skills" className="scroll-mt-28 space-y-8">
          <div className="space-y-2 border-b border-[#262b37] pb-4">
            <span className="text-xs uppercase tracking-widest font-mono text-[#ea580c] font-semibold">
              02 / Capabilities
            </span>
            <h2 className="font-condensed text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
              Skills
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {SKILLS_LIST.map((skill) => (
              <div
                key={skill.id}
                className="bg-[#161920] border border-[#262b37] rounded-2xl p-6 flex flex-col justify-between hover:border-[#ea580c]/50 hover:bg-[#1c202a] transition-all group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-condensed text-xl sm:text-2xl font-bold uppercase text-white group-hover:text-[#ea580c] transition-colors">
                      {skill.name}
                    </h3>
                    <Sparkles className="w-4 h-4 text-[#ea580c] shrink-0 opacity-80" />
                  </div>
                  <div className="pt-2 border-t border-[#262b37]">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-[#ea580c] font-semibold block mb-1">
                      Evidence
                    </span>
                    <p className="text-xs sm:text-sm text-[#9ca3af] leading-relaxed">
                      {skill.evidence}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. EXPERIENCE (Vertical Timeline) */}
        <section id="experience" className="scroll-mt-28 space-y-8">
          <div className="space-y-2 border-b border-[#262b37] pb-4">
            <span className="text-xs uppercase tracking-widest font-mono text-[#ea580c] font-semibold">
              03 / Leadership &amp; History
            </span>
            <h2 className="font-condensed text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
              Experience
            </h2>
          </div>

          <div className="space-y-8 relative pl-6 sm:pl-8 before:absolute before:left-2 sm:before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#262b37]">
            {EXPERIENCE_SECTIONS.map((exp, idx) => (
              <div key={idx} className="relative group">
                {/* Timeline node */}
                <div className="absolute -left-[1.85rem] sm:-left-[2.35rem] top-1.5 w-3.5 h-3.5 rounded-full bg-[#ea580c] ring-4 ring-[#0f1115]"></div>

                <div className="bg-[#161920] border border-[#262b37] rounded-2xl p-6 sm:p-8 space-y-4 hover:border-[#ea580c]/40 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-[#262b37] pb-3">
                    <h3 className="font-condensed text-2xl font-bold uppercase text-white">
                      {exp.institution}
                    </h3>
                    <span className="text-xs font-mono text-[#9ca3af]">
                      {exp.location}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {exp.roles.map((role, rIdx) => (
                      <div
                        key={rIdx}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-1.5 px-3 rounded-lg bg-[#1c202a] border border-[#262b37]/60"
                      >
                        <span className="text-sm font-semibold text-[#f3f4f6] flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#ea580c]"></span>
                          {role.title}
                        </span>
                        {role.period && (
                          <span className="text-xs text-[#9ca3af] font-mono flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#ea580c]" />
                            {role.period}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. PROJECTS */}
        <section id="projects" className="scroll-mt-28 space-y-8">
          <div className="space-y-2 border-b border-[#262b37] pb-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-xs uppercase tracking-widest font-mono text-[#ea580c] font-semibold">
                  04 / Works &amp; Inquiry
                </span>
                <h2 className="font-condensed text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
                  Projects
                </h2>
              </div>
              <p className="text-xs text-[#9ca3af]">
                {isOwnerMode
                  ? 'Click any project card to view full details, edit content, and upload photos & documents'
                  : 'Explore technical architecture, system components, research inquiry, and documentation'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROJECTS_LIST.map((project) => {
              const isGreen = project.theme === 'green';
              const cardBorder = isGreen ? 'hover:border-[#10b981]/50' : 'hover:border-[#ea580c]/50';
              const badgeBg = isGreen
                ? 'bg-[#10b981]/15 text-[#10b981] border-[#10b981]/30'
                : 'bg-[#ea580c]/15 text-[#ea580c] border-[#ea580c]/30';
              const actionText = isGreen
                ? 'text-[#10b981] group-hover:text-[#34d399]'
                : 'text-[#ea580c] group-hover:text-[#fb923c]';

              const customDetails = projectDetailsMap[project.id];
              const projectTitle = customDetails?.title || project.title;
              const projectBrief = customDetails?.brief || project.brief;

              const mediaList = projectMediaMap[project.id] || [];
              const uploadedPhotos = mediaList
                .filter((m) => m.type === 'photo')
                .filter((m) => {
                  return !/block|circuit\s*diagram/i.test(m.title + ' ' + (m.caption || '')) && m.id !== 'aqi-build';
                });
              const uploadedDocs = mediaList.filter((m) => m.type === 'document');

              return (
                <div
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className={`bg-[#161920] border border-[#262b37] rounded-2xl p-6 flex flex-col justify-between hover:bg-[#1c202a] transition-all cursor-pointer group shadow-sm ${cardBorder}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${badgeBg}`}>
                          {project.type}
                        </span>
                        {customDetails && isOwnerMode && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400">
                            Edited
                          </span>
                        )}
                      </div>
                      {isGreen ? (
                        <Sprout className="w-4 h-4 text-[#10b981]" />
                      ) : (
                        <Compass className="w-4 h-4 text-[#ea580c]" />
                      )}
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-condensed text-xl font-bold uppercase text-white group-hover:text-white transition-colors leading-snug">
                        {projectTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#9ca3af] leading-relaxed line-clamp-4">
                        {projectBrief}
                      </p>
                    </div>

                    {/* Image slot: display user-uploaded photo if available, or clean view */}
                    <div className="pt-2">
                      {uploadedPhotos.length > 0 && uploadedPhotos[0].dataUrl ? (
                        <div className="relative rounded-xl overflow-hidden border border-[#262b37] bg-black aspect-[16/9] flex items-center justify-center group-hover:border-[#ea580c]/50 transition-colors shadow-inner">
                          <img
                            src={uploadedPhotos[0].dataUrl}
                            alt={uploadedPhotos[0].title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/80 border border-white/10 text-[10px] font-mono text-emerald-400 font-semibold flex items-center gap-1 backdrop-blur-sm">
                            <ImageIcon className="w-3 h-3" />
                            <span>{uploadedPhotos.length} {uploadedPhotos.length === 1 ? 'Photo' : 'Photos'}</span>
                          </div>
                          {uploadedDocs.length > 0 && (
                            <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/80 border border-white/10 text-[10px] font-mono text-blue-400 font-semibold flex items-center gap-1 backdrop-blur-sm">
                              <FileText className="w-3 h-3" />
                              <span>{uploadedDocs.length} {uploadedDocs.length === 1 ? 'Doc' : 'Docs'}</span>
                            </div>
                          )}
                        </div>
                      ) : isOwnerMode ? (
                        <div className="py-4 px-3.5 rounded-xl bg-[#12141a] border border-dashed border-[#262b37] group-hover:border-[#ea580c]/40 transition-colors flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs text-[#9ca3af]">
                            <div className="w-7 h-7 rounded-lg bg-[#1c202a] text-[#ea580c] flex items-center justify-center shrink-0">
                              <ImageIcon className="w-3.5 h-3.5" />
                            </div>
                            <span className="font-medium text-white/90">Add photos &amp; documents</span>
                          </div>
                          {uploadedDocs.length > 0 ? (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/30">
                              {uploadedDocs.length} Doc
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#1c202a] text-[#9ca3af] border border-[#262b37]">
                              Upload As-Is
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="py-3 px-3.5 rounded-xl bg-[#12141a] border border-[#262b37] flex items-center justify-between gap-2 shadow-inner">
                          <div className="flex items-center gap-2 text-xs text-[#9ca3af]">
                            <div className="w-7 h-7 rounded-lg bg-[#1c202a] text-[#ea580c] flex items-center justify-center shrink-0">
                              {isGreen ? (
                                <Sprout className="w-3.5 h-3.5 text-[#10b981]" />
                              ) : (
                                <Cpu className="w-3.5 h-3.5 text-[#ea580c]" />
                              )}
                            </div>
                            <span className="font-medium text-white/90">System Architecture &amp; Hardware</span>
                          </div>
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#1c202a] text-[#9ca3af] border border-[#262b37]">
                            Specs &amp; Flow
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#262b37] flex items-center justify-between">
                    <div className="text-[11px] font-mono text-[#9ca3af]">
                      {uploadedPhotos.length > 0 || uploadedDocs.length > 0 ? (
                        <span className="text-emerald-400 font-medium flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          <span>{uploadedPhotos.length} Photos • {uploadedDocs.length} Docs</span>
                        </span>
                      ) : isOwnerMode ? (
                        <span className="flex items-center gap-1 text-[#9ca3af]">
                          <Plus className="w-3 h-3 text-[#ea580c]" />
                          <span>Attach media</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[#9ca3af]">
                          <Layers className="w-3 h-3 text-[#9ca3af]" />
                          <span>Documented System</span>
                        </span>
                      )}
                    </div>
                    <span className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-1 ${actionText}`}>
                      <span>{isOwnerMode ? 'View & Edit' : 'View Details'}</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. AWARDS AND CERTIFICATES */}
        <section id="awards" className="scroll-mt-28 space-y-8">
          <div className="space-y-2 border-b border-[#262b37] pb-4">
            <span className="text-xs uppercase tracking-widest font-mono text-[#ea580c] font-semibold">
              05 / Recognition
            </span>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-condensed text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
                  Awards &amp; Certificates
                </h2>
                <p className="text-xs text-[#9ca3af] mt-1">
                  {isOwnerMode
                    ? 'Click any certificate to view original photo, upload files or edit details'
                    : 'Verified academic honors, national science competitions, and institutional leadership credentials'}
                </p>
              </div>

              {isOwnerMode && (
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    type="file"
                    ref={batchFileInputRef}
                    multiple
                    accept="image/*"
                    onChange={handleBatchPhotoUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => batchFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1c202a] hover:bg-[#262b37] text-white border border-[#262b37] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                    title="Upload original photo files of your certificates as-is"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#ea580c]" />
                    <span>Upload Photos As-Is</span>
                  </button>
                  <button
                    onClick={() => setShowAddCustomAwardModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shadow-md"
                    title="Add another certificate or award on your own"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Certificate</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Tag Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                'All',
                'Research and Innovation',
                'Leadership and Character',
                'Debate',
              ] as const
            ).map((tag) => (
              <button
                key={tag}
                onClick={() => setAwardTagFilter(tag)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  awardTagFilter === tag
                    ? 'bg-[#ea580c] text-white shadow-sm'
                    : 'bg-[#161920] text-[#9ca3af] hover:text-white border border-[#262b37]'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredAwards.map((award) => {
              const primaryCert = award.certificates?.[0];
              const certCount = award.certificates?.length || 0;
              const certPhoto = primaryCert ? getCertificatePhoto(primaryCert.key) : null;
              const isCustom = award.id.startsWith('award_');

              return (
                <div
                  key={award.id}
                  onClick={() => setSelectedAward(award)}
                  className="bg-[#161920] border border-[#262b37] rounded-2xl p-4 flex flex-col justify-between hover:border-[#ea580c]/50 hover:bg-[#1c202a] transition-all cursor-pointer group shadow-sm hover:shadow-lg hover:shadow-black/40 relative"
                >
                  <div className="space-y-3">
                    <div className="relative rounded-xl overflow-hidden border border-[#262b37] bg-[#0d0f13] shadow-inner aspect-[4/3] flex items-center justify-center p-1.5">
                      {certPhoto ? (
                        <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-lg bg-black">
                          <img
                            src={certPhoto}
                            alt={award.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ) : isOwnerMode ? (
                        <div className="w-full h-full flex flex-col items-center justify-center text-center p-3 rounded-lg bg-[#14171e] border border-dashed border-[#262b37] group-hover:border-[#ea580c]/50 transition-colors">
                          <div className="w-9 h-9 rounded-xl bg-[#ea580c]/10 text-[#ea580c] flex items-center justify-center mb-1.5">
                            <Upload className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-semibold text-white">Add Certificate Photo</span>
                          <span className="text-[10px] text-[#9ca3af] mt-0.5">Click to upload photo as-is</span>
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-center p-3 rounded-lg bg-gradient-to-b from-[#181c25] to-[#101217] border border-[#262b37] group-hover:border-[#ea580c]/50 transition-colors">
                          <div className="w-9 h-9 rounded-xl bg-[#ea580c]/10 text-[#ea580c] flex items-center justify-center mb-1.5 border border-[#ea580c]/25">
                            <Award className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-semibold text-white line-clamp-1">{award.tag}</span>
                          <span className="text-[10px] text-[#9ca3af] mt-0.5 font-mono">{primaryCert?.date || 'Verified Honor'}</span>
                        </div>
                      )}

                      {/* Hover action overlay */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px] flex items-center justify-center p-2">
                        <span className="px-3 py-1.5 rounded-lg bg-[#ea580c] text-white font-condensed font-bold uppercase text-xs tracking-wider shadow-md flex items-center gap-1.5">
                          <span>{certPhoto ? 'View Certificate' : isOwnerMode ? 'Upload Photo' : 'View Credential'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      {/* Multi-certificate pill */}
                      {certCount > 1 && (
                        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-[#0f1115]/90 border border-[#ea580c]/40 text-[10px] font-mono text-[#ea580c] font-semibold backdrop-blur-sm shadow">
                          {certCount} Certificates
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#ea580c] px-2 py-0.5 rounded bg-[#ea580c]/10 border border-[#ea580c]/20 inline-block">
                          {award.tag}
                        </span>
                        {isCustom && isOwnerMode && (
                          <button
                            onClick={(e) => handleDeleteCustomAward(award.id, e)}
                            className="p-1 text-[#9ca3af] hover:text-red-400 transition-colors cursor-pointer"
                            title="Delete custom certificate"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <h3 className="font-condensed text-base font-bold uppercase text-white leading-snug group-hover:text-[#ea580c] transition-colors">
                        {award.title}
                      </h3>
                      {primaryCert && (
                        <p className="text-[11px] font-mono text-[#9ca3af] mt-1 line-clamp-1">
                          {primaryCert.date} • {primaryCert.issuingBody}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-[#262b37] flex items-center justify-between text-xs text-[#9ca3af]">
                    {certPhoto ? (
                      <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                        <Check className="w-3.5 h-3.5" />
                        Verified Photo
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#9ca3af] font-mono">
                        {isOwnerMode ? 'No photo yet' : 'Verified Distinction'}
                      </span>
                    )}
                    <span className="text-[#ea580c] flex items-center gap-0.5 font-semibold text-[11px] uppercase tracking-wider group-hover:translate-x-0.5 transition-transform">
                      <span>{certPhoto ? 'View' : isOwnerMode ? 'Add Photo' : 'Inspect'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. CONTACT */}
        <section id="contact" className="scroll-mt-28 space-y-8">
          <div className="space-y-2 border-b border-[#262b37] pb-4">
            <span className="text-xs uppercase tracking-widest font-mono text-[#ea580c] font-semibold">
              06 / Get In Touch
            </span>
            <h2 className="font-condensed text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
              Contact
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Prompt & Direct Channels (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <h3 className="font-condensed text-3xl font-bold uppercase text-white">
                  Want to work together or just say hi? Reach out.
                </h3>
                <p className="text-sm text-[#9ca3af] leading-relaxed">
                  I'm open to conversations about project collaborations, research, sponsorships, and student leadership opportunities.
                </p>
              </div>

              {/* Direct Info Cards */}
              <div className="space-y-3">
                {/* Email card */}
                <div className="p-4 rounded-xl bg-[#161920] border border-[#262b37] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#ea580c]/15 text-[#ea580c] flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-[#9ca3af] block">
                        Email
                      </span>
                      <a
                        href={`mailto:${PERSONAL_INFO.email}?subject=Hello%20Adyaan`}
                        target="_top"
                        className="text-xs sm:text-sm font-mono text-white hover:text-[#ea580c] truncate block"
                      >
                        {PERSONAL_INFO.email}
                      </a>
                    </div>
                  </div>
                  <button
                    onClick={handleCopyEmail}
                    className="p-2 rounded-lg bg-[#1c202a] hover:bg-[#262b37] text-[#9ca3af] hover:text-white transition-colors cursor-pointer shrink-0"
                    title="Copy Email"
                  >
                    {emailCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                {/* LinkedIn Card */}
                <div className="p-4 rounded-xl bg-[#161920] border border-[#262b37] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#0077b5]/15 text-[#0077b5] flex items-center justify-center shrink-0 font-bold text-sm">
                      in
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-[#9ca3af] block">
                        LinkedIn
                      </span>
                      <a
                        href={PERSONAL_INFO.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs sm:text-sm font-mono text-white hover:text-[#ea580c] truncate block"
                      >
                        {PERSONAL_INFO.linkedinDisplay}
                      </a>
                    </div>
                  </div>
                  <a
                    href={PERSONAL_INFO.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-[#1c202a] hover:bg-[#262b37] text-[#9ca3af] hover:text-white transition-colors shrink-0"
                    title="Open LinkedIn Profile"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Contact Form (7 cols) */}
            <div className="lg:col-span-7 bg-[#161920] border border-[#262b37] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-condensed text-xl font-bold uppercase text-white">
                    Send a Message via Email
                  </h4>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#ea580c]/15 text-[#ea580c] font-semibold">
                    Direct Mail
                  </span>
                </div>
                <p className="text-xs text-[#9ca3af]">
                  Type your note below or click below to compose directly in your email client.
                </p>
              </div>

              {emailDrafted && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2.5">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1">
                    <p className="font-semibold">Email draft opened in your mail app!</p>
                    <p className="text-[#9ca3af]">
                      Recipient is set to <span className="font-mono text-white">{PERSONAL_INFO.email}</span>. You can review and click send from your mail app.
                    </p>
                    <div className="pt-1 flex flex-wrap gap-2 text-[11px]">
                      <a
                        href={mailtoUrl}
                        target="_top"
                        className="underline hover:text-emerald-300 font-medium"
                      >
                        Re-open Mail App
                      </a>
                      <span>•</span>
                      <a
                        href={gmailUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-emerald-300 font-medium"
                      >
                        Open in Gmail
                      </a>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="name" className="block text-xs font-semibold text-[#9ca3af]">
                      Your Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. Alex Sharma"
                      className="w-full bg-[#1c202a] border border-[#262b37] focus:border-[#ea580c] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors placeholder-[#6b7280]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="email" className="block text-xs font-semibold text-[#9ca3af]">
                      Your Email (for replies)
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="e.g. alex@example.com"
                      className="w-full bg-[#1c202a] border border-[#262b37] focus:border-[#ea580c] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-colors placeholder-[#6b7280]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="message" className="block text-xs font-semibold text-[#9ca3af]">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="w-full bg-[#1c202a] border border-[#262b37] focus:border-[#ea580c] rounded-xl p-4 text-sm text-white focus:outline-none transition-colors placeholder-[#6b7280] resize-none"
                  ></textarea>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md cursor-pointer group"
                  >
                    <span>Send directly from Mail</span>
                    <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <a
                    href={gmailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setEmailDrafted(true)}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1c202a] hover:bg-[#262b37] text-white border border-[#262b37] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span>Open in Gmail</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#ea580c]" />
                  </a>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-[#0a0c0e] border-t border-[#262b37] py-10 mt-16 text-xs text-[#9ca3af]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <p className="font-condensed text-base font-bold uppercase text-white">
              {PERSONAL_INFO.name}
            </p>
            <p>© {new Date().getFullYear()} Adyaan Singh. All rights reserved.</p>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                if (isOwnerMode) {
                  handleExitOwnerMode();
                } else {
                  setShowOwnerLoginModal(true);
                }
              }}
              className="text-[#6b7280] hover:text-[#ea580c] transition-colors flex items-center gap-1.5 font-mono text-[11px] cursor-pointer"
              title="Site Owner Access"
            >
              <Lock className="w-3 h-3 text-[#ea580c]" />
              <span>{isOwnerMode ? 'Lock Site' : 'Owner Access'}</span>
            </button>
            <a
              href={PERSONAL_INFO.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#9ca3af] hover:text-[#ea580c] transition-colors flex items-center gap-1 font-medium"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
            <a
              href={`mailto:${PERSONAL_INFO.email}`}
              className="text-[#9ca3af] hover:text-[#ea580c] transition-colors flex items-center gap-1 font-medium"
            >
              <span>Email</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onProjectUpdated={loadProjectsData}
          isOwnerMode={isOwnerMode}
        />
      )}

      {selectedAward && (
        <CertificateModal
          award={selectedAward}
          onClose={() => setSelectedAward(null)}
          isOwnerMode={isOwnerMode}
        />
      )}

      {/* Add Custom Certificate Modal (Only in Owner Mode) */}
      {showAddCustomAwardModal && isOwnerMode && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowAddCustomAwardModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[#161920] border border-[#262b37] rounded-2xl p-6 space-y-5 text-[#e5e7eb] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#262b37] pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#ea580c]" />
                <h4 className="font-condensed text-xl font-bold uppercase text-white">
                  Add Certificate on Your Own
                </h4>
              </div>
              <button
                onClick={() => setShowAddCustomAwardModal(false)}
                className="text-[#9ca3af] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="file"
              ref={newAwardFileInputRef}
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      setNewAwardPhotoDataUrl(reader.result);
                    }
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="hidden"
            />

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-mono uppercase text-[#9ca3af] mb-1">
                  Certificate / Award Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. First Prize in Science Exhibition"
                  value={newAwardTitle}
                  onChange={(e) => setNewAwardTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono uppercase text-[#9ca3af] mb-1">
                    Tag / Category
                  </label>
                  <select
                    value={newAwardTag}
                    onChange={(e) => setNewAwardTag(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                  >
                    <option value="Research and Innovation">Research and Innovation</option>
                    <option value="Leadership and Character">Leadership and Character</option>
                    <option value="Debate">Debate</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono uppercase text-[#9ca3af] mb-1">
                    Date / Year
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Aug 2024"
                    value={newAwardDate}
                    onChange={(e) => setNewAwardDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono uppercase text-[#9ca3af] mb-1">
                  Issuing Body / Organization
                </label>
                <input
                  type="text"
                  placeholder="e.g. Springdales School, Dhaula Kuan"
                  value={newAwardIssuingBody}
                  onChange={(e) => setNewAwardIssuingBody(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase text-[#9ca3af] mb-1">
                  Detail / Context
                </label>
                <input
                  type="text"
                  placeholder="Brief note on what this was awarded for..."
                  value={newAwardDetail}
                  onChange={(e) => setNewAwardDetail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c202a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c]"
                />
              </div>

              {/* Certificate photo upload */}
              <div>
                <label className="block font-mono uppercase text-[#9ca3af] mb-1">
                  Certificate Photo (As-Is)
                </label>
                {newAwardPhotoDataUrl ? (
                  <div className="relative aspect-[16/9] bg-black rounded-xl overflow-hidden border border-[#262b37]">
                    <img
                      src={newAwardPhotoDataUrl}
                      alt="Certificate preview"
                      className="w-full h-full object-contain"
                    />
                    <button
                      onClick={() => setNewAwardPhotoDataUrl(null)}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-black/80 text-white hover:bg-red-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => newAwardFileInputRef.current?.click()}
                    className="w-full p-4 rounded-xl border border-dashed border-[#262b37] hover:border-[#ea580c] bg-[#12141a] text-center flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-[#ea580c]" />
                    <span className="text-xs text-[#d1d5db]">Choose Certificate Photo</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#262b37]">
              <button
                type="button"
                onClick={() => setShowAddCustomAwardModal(false)}
                className="px-4 py-2 rounded-xl bg-[#1c202a] text-[#9ca3af] hover:text-white text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!newAwardTitle.trim()}
                onClick={handleSaveCustomAward}
                className="px-5 py-2 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shadow-md"
              >
                Save Certificate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Owner Access Login Modal */}
      {showOwnerLoginModal && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
          onClick={() => setShowOwnerLoginModal(false)}
        >
          <div
            className="w-full max-w-md bg-[#161920] border border-[#262b37] rounded-2xl p-6 space-y-5 text-[#e5e7eb] shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#262b37] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#ea580c]/15 text-[#ea580c] flex items-center justify-center border border-[#ea580c]/30">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-condensed text-lg font-bold uppercase text-white">
                    Owner Access
                  </h4>
                  <p className="text-[11px] text-[#9ca3af]">Enter passcode to unlock editing and upload tools</p>
                </div>
              </div>
              <button
                onClick={() => setShowOwnerLoginModal(false)}
                className="text-[#9ca3af] hover:text-white p-1 rounded-lg hover:bg-[#262b37] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUnlockOwnerMode} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-mono uppercase text-[#9ca3af]">
                  Passcode
                </label>
                <div className="relative">
                  <input
                    type="password"
                    autoFocus
                    placeholder="Enter owner passcode"
                    value={ownerPasscodeInput}
                    onChange={(e) => {
                      setOwnerPasscodeInput(e.target.value);
                      setOwnerPasscodeError(null);
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#12141a] border border-[#262b37] text-white focus:outline-none focus:border-[#ea580c] text-sm tracking-wider"
                  />
                </div>
                {ownerPasscodeError ? (
                  <p className="text-xs text-red-400 font-mono mt-1">{ownerPasscodeError}</p>
                ) : (
                  <p className="text-[11px] text-[#6b7280] font-mono mt-1">
                    Passcode for portfolio owner: <code className="text-[#ea580c]">adyaan2026</code>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#262b37]">
                <button
                  type="button"
                  onClick={() => setShowOwnerLoginModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#1c202a] text-[#9ca3af] hover:text-white text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Unlock Editor</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { AwardItem } from '../data/portfolio';
import {
  X,
  Award,
  CheckCircle,
  Printer,
  Upload,
  Trash2,
  Image as ImageIcon,
  FileText,
  Download,
  ZoomIn,
} from 'lucide-react';
import {
  getCertificatePhoto,
  saveCertificatePhoto,
  removeCertificatePhoto,
} from '../utils/certificatePhotoStore';

interface CertificateModalProps {
  award: AwardItem | null;
  onClose: () => void;
  isOwnerMode?: boolean;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({ award, onClose, isOwnerMode = false }) => {
  const [activeCertIndex, setActiveCertIndex] = useState(0);
  const [currentPhoto, setCurrentPhoto] = useState<string | null>(null);
  const [fullscreenZoom, setFullscreenZoom] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const certificates = award?.certificates || [];
  const currentCert = certificates[activeCertIndex] || certificates[0];
  const certKey = currentCert?.key || award?.id || '';

  useEffect(() => {
    if (certKey) {
      setCurrentPhoto(getCertificatePhoto(certKey));
    }
  }, [certKey, activeCertIndex]);

  useEffect(() => {
    const handleStorageUpdate = () => {
      if (certKey) {
        setCurrentPhoto(getCertificatePhoto(certKey));
      }
    };
    window.addEventListener('certificate-photos-updated', handleStorageUpdate);
    return () => window.removeEventListener('certificate-photos-updated', handleStorageUpdate);
  }, [certKey]);

  if (!award) return null;

  const handlePrint = () => {
    window.print();
  };

  const processFile = (file: File) => {
    if (!certKey) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        saveCertificatePhoto(certKey, reader.result);
        setCurrentPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  const handleRemovePhoto = () => {
    if (certKey && confirm('Remove this certificate photo?')) {
      removeCertificatePhoto(certKey);
      setCurrentPhoto(null);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto"
        onClick={onClose}
      >
        <div
          className="w-full max-w-3xl my-auto bg-[#161920] border border-[#262b37] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#e5e7eb]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between p-4 sm:p-6 border-b border-[#262b37] bg-[#1c202a]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ea580c]/15 text-[#ea580c] flex items-center justify-center border border-[#ea580c]/30 shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#ea580c] px-2 py-0.5 rounded bg-[#ea580c]/10 border border-[#ea580c]/20">
                    {award.tag}
                  </span>
                  {currentPhoto && (
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30 flex items-center gap-1 font-semibold">
                      <CheckCircle className="w-3 h-3" />
                      Original Photo Attached
                    </span>
                  )}
                </div>
                <h3 className="font-condensed text-xl sm:text-2xl font-bold uppercase tracking-wide text-white mt-1 leading-snug">
                  {award.title}
                </h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[#9ca3af] hover:text-white hover:bg-[#262b37] transition-colors ml-3 cursor-pointer shrink-0"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Certificate selector tabs if multiple certificates attached */}
          {certificates.length > 1 && (
            <div className="px-4 sm:px-6 pt-3 pb-0 bg-[#161920] border-b border-[#262b37] flex items-center gap-2 overflow-x-auto">
              <span className="text-xs text-[#9ca3af] uppercase font-mono shrink-0 mr-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-[#ea580c]" />
                Certificates ({certificates.length}):
              </span>
              {certificates.map((cert, idx) => (
                <button
                  key={cert.key}
                  onClick={() => setActiveCertIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    activeCertIndex === idx
                      ? 'bg-[#ea580c] text-white shadow-md'
                      : 'bg-[#1c202a] text-[#9ca3af] hover:text-white border border-[#262b37]'
                  }`}
                >
                  {cert.label}
                </button>
              ))}
            </div>
          )}

          {/* Certificate Photo Display Content Area */}
          <div className="p-4 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {currentPhoto ? (
              /* Uploaded original photo as-is without any modifications */
              <div className="space-y-4">
                <div
                  className="relative rounded-2xl overflow-hidden border border-[#262b37] bg-black shadow-2xl flex items-center justify-center p-2 sm:p-4 group cursor-zoom-in"
                  onClick={() => setFullscreenZoom(true)}
                  title="Click to view full screen as-is"
                >
                  <img
                    src={currentPhoto}
                    alt={currentCert?.label || award.title}
                    className="w-full max-h-[60vh] object-contain rounded-xl shadow-lg"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-4 py-2 rounded-xl bg-[#ea580c] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg">
                      <ZoomIn className="w-4 h-4" />
                      <span>Zoom Full Photo As-Is</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#1c202a] border border-[#262b37]">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-xs text-[#9ca3af]">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      <span className="text-white font-medium">{currentCert?.label || award.title}</span>
                    </div>
                    {currentCert?.issuingBody && (
                      <p className="text-[11px] font-mono text-[#6b7280]">
                        {currentCert.date} • {currentCert.issuingBody}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={currentPhoto}
                      download={`${currentCert?.label || 'certificate'}.png`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#262b37] hover:bg-[#374151] text-white text-xs font-medium transition-colors cursor-pointer"
                      title="Download original photo"
                    >
                      <Download className="w-3.5 h-3.5 text-[#ea580c]" />
                      <span>Download</span>
                    </a>
                    {isOwnerMode && (
                      <>
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#262b37] hover:bg-[#374151] text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#ea580c]" />
                          <span>Replace</span>
                        </button>
                        <button
                          onClick={handleRemovePhoto}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : isOwnerMode ? (
              /* Owner Mode: upload prompt */
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`p-10 sm:p-14 rounded-2xl bg-[#1c202a] border-2 border-dashed text-center space-y-4 transition-colors ${
                  isDragging
                    ? 'border-[#ea580c] bg-[#ea580c]/10'
                    : 'border-[#ea580c]/50 hover:border-[#ea580c]'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-[#ea580c]/15 text-[#ea580c] flex items-center justify-center mx-auto border border-[#ea580c]/30 shadow-inner">
                  <ImageIcon className="w-8 h-8" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h4 className="font-condensed text-2xl font-bold uppercase text-white">
                    Add Certificate Photo
                  </h4>
                  <p className="text-xs text-[#9ca3af] leading-relaxed">
                    Upload your certificate photo from your computer or phone. It will be displayed here as-is without any modifications.
                  </p>
                  {currentCert && (
                    <p className="text-xs font-mono text-[#ea580c] pt-1">
                      Target: {currentCert.label}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-md cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Choose Certificate Photo</span>
                  </button>
                </div>
                <span className="text-[11px] font-mono text-[#6b7280] block">
                  or drag and drop your photo directly here
                </span>
              </div>
            ) : (
              /* Visitor Mode: Formal Academic Credential Plaque (Read-only, no upload UI) */
              <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-[#1c202a] to-[#12141a] border border-[#262b37] relative overflow-hidden text-center space-y-5 shadow-xl">
                <div className="w-16 h-16 rounded-2xl bg-[#ea580c]/10 text-[#ea580c] flex items-center justify-center mx-auto border border-[#ea580c]/30 shadow-inner">
                  <Award className="w-8 h-8" />
                </div>

                <div className="space-y-2 max-w-lg mx-auto">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#ea580c] px-2.5 py-1 rounded bg-[#ea580c]/10 border border-[#ea580c]/20 inline-block font-mono">
                    {award.tag} • Verified Academic Record
                  </span>
                  <h4 className="font-condensed text-2xl sm:text-3xl font-bold uppercase text-white tracking-wide leading-snug">
                    {currentCert?.label || award.title}
                  </h4>
                  <p className="text-xs text-[#9ca3af]">
                    Conferred to <span className="text-white font-semibold">Adyaan Singh</span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto pt-2 text-left">
                  <div className="p-3 rounded-xl bg-[#0d0f13] border border-[#262b37]">
                    <span className="text-[10px] font-mono uppercase text-[#6b7280] block">Issuing Authority</span>
                    <span className="text-xs font-medium text-white line-clamp-2 mt-0.5">
                      {currentCert?.issuingBody || 'Academic & Research Competition Board'}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0d0f13] border border-[#262b37]">
                    <span className="text-[10px] font-mono uppercase text-[#6b7280] block">Conferral Period</span>
                    <span className="text-xs font-medium text-white line-clamp-1 mt-0.5">
                      {currentCert?.date || 'Academic Session'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 text-xs font-mono text-emerald-400 flex items-center justify-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  <span>Archived in Official Springdales Institutional Record</span>
                </div>
              </div>
            )}

            {/* Award context detail */}
            <div className="p-3.5 rounded-xl bg-[#0f1115] border border-[#262b37] text-xs text-[#9ca3af] leading-relaxed flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-[#ea580c] shrink-0 mt-0.5" />
              <p>{award.detail}</p>
            </div>
          </div>

          {/* Footer actions */}
          <div className="p-4 sm:p-5 border-t border-[#262b37] bg-[#1c202a] flex items-center justify-between gap-3">
            <div className="text-[11px] text-[#9ca3af]">
              <span>Adyaan Singh • Awards &amp; Certificates</span>
            </div>

            <div className="flex items-center gap-2">
              {currentPhoto && (
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#262b37] hover:bg-[#374151] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FULLSCREEN ZOOM LIGHTBOX */}
      {fullscreenZoom && currentPhoto && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-md animate-fade-in"
          onClick={() => setFullscreenZoom(false)}
        >
          <div
            className="max-w-6xl max-h-[95vh] flex flex-col items-center justify-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-white px-2">
              <div>
                <h4 className="font-condensed text-lg font-bold uppercase">
                  {currentCert?.label || award.title}
                </h4>
                <p className="text-xs text-[#9ca3af]">Original Certificate Photo • Unmodified</p>
              </div>
              <button
                onClick={() => setFullscreenZoom(false)}
                className="p-2 rounded-xl bg-[#1c202a] hover:bg-[#262b37] text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#262b37] bg-black shadow-2xl max-h-[82vh] flex items-center justify-center">
              <img
                src={currentPhoto}
                alt="Full size certificate"
                className="max-h-[82vh] max-w-full object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

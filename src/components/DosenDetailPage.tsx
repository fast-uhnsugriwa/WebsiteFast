import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Mail,
  GraduationCap,
  Gamepad2,
  BookOpen,
  Award,
  ExternalLink,
  ChevronRight,
  ArrowLeft,
  Building2,
  Sparkles,
  CheckCircle2,
  UserCheck,
  FileText,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { DosenProfile, AutoPublication } from '../types';
import { fetchAutoPublicationsForDosen } from '../services/publicationService';

interface DosenDetailPageProps {
  dosen: DosenProfile;
  onNavigateHome: () => void;
  onNavigateDosenList: () => void;
  onNavigateResearchGroup: (url: string) => void;
}

export const DosenDetailPage: React.FC<DosenDetailPageProps> = ({
  dosen,
  onNavigateHome,
  onNavigateDosenList,
  onNavigateResearchGroup
}) => {
  const [autoPublications, setAutoPublications] = useState<AutoPublication[]>(
    () => dosen.manualPublications || []
  );
  const [isLoadingPubs, setIsLoadingPubs] = useState<boolean>(false);
  const [activePubTab, setActivePubTab] = useState<'first' | 'coauthor'>('first');
  const [visiblePubCount, setVisiblePubCount] = useState<number>(5);

  const shouldFetchAutoPubs = dosen.role === 'dosen' && !dosen.disableAutoPublications;

  useEffect(() => {
    document.title = `${dosen.name} — Fakultas Sains dan Teknologi UHN I Gusti Bagus Sugriwa`;
  }, [dosen.name]);

  useEffect(() => {
    const manualList = dosen.manualPublications || [];
    const mergeManualAndAuto = (fetched: AutoPublication[]): AutoPublication[] => {
      const normalize = (t: string) =>
        t
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      const seen = new Set<string>();
      const merged: AutoPublication[] = [];
      for (const item of [...fetched, ...manualList]) {
        const key = normalize(item.title);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        merged.push(item);
      }
      return merged.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    };

    if (!shouldFetchAutoPubs) {
      setAutoPublications(manualList);
      setIsLoadingPubs(false);
      return;
    }

    let isMounted = true;
    setAutoPublications(manualList);
    setIsLoadingPubs(true);
    setVisiblePubCount(5);
    fetchAutoPublicationsForDosen(dosen.slug, dosen.shortName)
      .then((pubs) => {
        if (isMounted) {
          const combined = mergeManualAndAuto(pubs);
          setAutoPublications(combined);
          const hasFirst = combined.some((p) => p.authorRole === 'first');
          setActivePubTab(hasFirst ? 'first' : 'coauthor');
          setIsLoadingPubs(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setAutoPublications(manualList);
          setIsLoadingPubs(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [dosen.slug, dosen.shortName, dosen.manualPublications, shouldFetchAutoPubs]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, handler: () => void) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    handler();
  };

  return (
    <div id="halaman-profil-dosen" className="relative min-h-screen bg-[#FDFCFA]/80 text-stone-800 z-10">
      {/* Official Institutional Breadcrumb Bar */}
      <div className="bg-white/90 backdrop-blur-md border-b border-stone-200/80 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, onNavigateHome)}
              className="hover:text-orange-600 font-medium transition-colors"
            >
              Beranda
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <a
              href="/dosen"
              onClick={(e) => handleLinkClick(e, onNavigateDosenList)}
              className="hover:text-orange-600 font-medium transition-colors"
            >
              Dosen & Tenaga Pendidik
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <span className="text-stone-900 font-bold">{dosen.name}</span>
          </nav>

          <a
            href="/dosen"
            onClick={(e) => handleLinkClick(e, onNavigateDosenList)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-stone-700 hover:text-orange-600 hover:bg-orange-50/80 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Direktori Dosen</span>
          </a>
        </div>
      </div>

      {/* Main 2-Column Faculty Profile Layout (30% Sticky Identity Left, 70% Academic Details Right) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT COLUMN (~30% / 4 cols on desktop, sticky) */}
          <motion.aside
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:col-span-4 lg:sticky lg:top-28 space-y-5"
          >
            <div className="rounded-3xl bg-white/90 backdrop-blur-md border border-stone-200/90 shadow-lg shadow-stone-900/5 overflow-hidden">
              {/* Accent Top Bar (#FFA500 warm orange) */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#FFA500] via-orange-500 to-amber-500" />

              <div className="p-6 space-y-5">
                {/* Formal Portrait */}
                <div className="relative aspect-[4/5] w-full max-w-[280px] mx-auto rounded-2xl overflow-hidden bg-gradient-to-b from-stone-100 to-amber-50/40 border border-stone-200/80 shadow-sm">
                  <img
                    src={dosen.foto}
                    alt={`Foto resmi ${dosen.name}`}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                {/* Name, Academic Rank (Bilingual), & Affiliation */}
                <div className="text-center lg:text-left space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-[#FFA500]/40 text-amber-900 text-[11px] font-bold tracking-wide">
                    <UserCheck className="w-3.5 h-3.5 text-orange-600" />
                    <span>{dosen.role === 'dosen' ? 'Dosen Tetap Fakultas' : 'Tenaga Kependidikan'}</span>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight leading-snug">
                    {dosen.name}
                  </h1>

                  <div className="space-y-1">
                    <p className="text-sm font-bold text-orange-700 leading-snug">
                      {dosen.jabatan}
                    </p>
                    {dosen.jabatanEn && (
                      <p className="text-xs font-semibold text-stone-600 italic leading-snug">
                        ({dosen.jabatanEn})
                      </p>
                    )}
                  </div>

                  {dosen.researchGroup && (
                    <a
                      href={dosen.researchGroup.url}
                      onClick={(e) =>
                        handleLinkClick(e, () => onNavigateResearchGroup(dosen.researchGroup!.url))
                      }
                      className="mt-2 p-3 rounded-xl bg-amber-50/80 hover:bg-amber-100/80 border border-[#FFA500]/50 text-left flex items-center justify-between gap-2 transition-colors group"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-orange-700">
                          {dosen.researchGroup.role}
                        </div>
                        <div className="text-xs font-bold text-stone-900 group-hover:text-orange-700 transition-colors leading-snug mt-0.5">
                          {dosen.researchGroup.name}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-orange-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  )}

                  <div className="pt-2 border-t border-stone-100 flex items-start gap-2 text-left text-xs text-stone-600 leading-relaxed">
                    <Building2 className="w-4 h-4 text-[#FFA500] shrink-0 mt-0.5" />
                    <span>{dosen.unitKerja}</span>
                  </div>
                </div>

                {/* Institutional Email (Explicit & Unobfuscated) */}
                {dosen.email && (
                  <div className="pt-3 border-t border-stone-100 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      Email Institusi Resmi
                    </div>
                    <a
                      href={`mailto:${dosen.email}`}
                      className="w-full inline-flex items-center justify-center lg:justify-start gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-600 hover:to-amber-600 text-orange-800 hover:text-white border border-[#FFA500]/50 hover:border-orange-600 font-semibold text-xs sm:text-sm transition-all shadow-2xs group break-all"
                    >
                      <Mail className="w-4 h-4 text-orange-600 group-hover:text-white shrink-0 transition-colors" />
                      <span className="select-all">{dosen.email}</span>
                    </a>
                  </div>
                )}

                {/* Official Academic IDs (NIP / NUPTK / Prodi) */}
                <div className="pt-3 border-t border-stone-100 space-y-2 text-xs">
                  {dosen.prodi && (
                    <div className="flex items-center justify-between gap-2 bg-stone-50 px-3 py-2 rounded-lg border border-stone-200/60">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Unit / Prodi</span>
                      <span className="font-semibold text-stone-800 text-right">{dosen.prodi}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 bg-stone-50 px-3 py-2 rounded-lg border border-stone-200/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">NIP</span>
                    <span className="font-mono font-semibold text-stone-700 select-all">{dosen.nip}</span>
                  </div>
                  {dosen.nuptk && (
                    <div className="flex items-center justify-between gap-2 bg-stone-50 px-3 py-2 rounded-lg border border-stone-200/60">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">NUPTK</span>
                      <span className="font-mono font-semibold text-stone-700 select-all">{dosen.nuptk}</span>
                    </div>
                  )}
                </div>

                {/* Researcher Profiles (Google Scholar, SINTA, ORCID) */}
                {dosen.academicLinks && dosen.academicLinks.length > 0 && (
                  <div className="pt-3 border-t border-stone-100 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      Profil Peneliti / Academic Profiles
                    </div>
                    <div className="flex flex-col gap-2">
                      {dosen.academicLinks.map((link) => (
                        <a
                          key={link.label}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50/80 border border-stone-200 hover:border-[#FFA500] text-stone-800 hover:text-orange-700 text-xs font-semibold transition-all shadow-2xs group"
                        >
                          <span className="truncate">{link.label}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-stone-400 group-hover:text-orange-600 shrink-0 transition-colors" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.aside>

          {/* RIGHT COLUMN (~70% / 8 cols on desktop — All content open & visible without tabs/accordions) */}
          <motion.div
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:col-span-8 space-y-6"
          >
            {/* 1. Research Profile & Research Interests */}
            <section
              aria-labelledby="heading-research-profile"
              className="rounded-3xl bg-white/90 backdrop-blur-md border border-stone-200/90 shadow-md shadow-stone-900/5 p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-[#FFA500]/40 text-orange-600 flex items-center justify-center shrink-0">
                  <Gamepad2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                    Research Profile
                  </div>
                  <h2 id="heading-research-profile" className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
                    Ringkasan Riset & Fokus Keilmuan
                  </h2>
                </div>
              </div>

              <p className="text-sm sm:text-base text-stone-700 leading-relaxed border-l-4 border-[#FFA500] pl-4 py-1 bg-amber-50/30 rounded-r-xl">
                {dosen.researchSummary}
              </p>

              {/* Academic Discipline Metadata */}
              {dosen.pohonIlmu !== '-' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-stone-50/90 border border-stone-200/70">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      Bidang Keilmuan / Field
                    </div>
                    <div className="font-bold text-stone-900 mt-0.5">{dosen.pohonIlmu}</div>
                  </div>
                  {dosen.rantingIlmu !== '-' && (
                    <div className="p-3.5 rounded-xl bg-stone-50/90 border border-stone-200/70">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        Spesialisasi / Specialization
                      </div>
                      <div className="font-bold text-stone-900 mt-0.5">{dosen.rantingIlmu}</div>
                    </div>
                  )}
                </div>
              )}

              {/* Research Interests Badges */}
              {dosen.researchInterests.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-stone-100">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500">
                    <Sparkles className="w-3.5 h-3.5 text-[#FFA500]" />
                    <span>Fokus Keilmuan (Research Interests)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dosen.researchInterests.map((interest) => (
                      <span
                        key={interest}
                        className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-amber-50/90 border border-[#FFA500]/45 text-amber-950 text-xs font-bold shadow-2xs"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 2. Selected Research Projects & Publications */}
            {dosen.projectsAndPublications && dosen.projectsAndPublications.length > 0 && (
              <section
                aria-labelledby="heading-projects-publications"
                className="rounded-3xl bg-white/90 backdrop-blur-md border border-stone-200/90 shadow-md shadow-stone-900/5 p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 text-orange-600 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      Selected Research Projects & Publications
                    </div>
                    <h2 id="heading-projects-publications" className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
                      Proyek Riset & Publikasi Pilihan
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {dosen.projectsAndPublications.map((item, idx) => (
                    <article
                      key={item.title}
                      className="p-4 sm:p-5 rounded-2xl bg-stone-50/70 hover:bg-amber-50/40 border border-stone-200/80 hover:border-[#FFA500]/50 transition-colors flex items-start gap-4"
                    >
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FFA500] to-orange-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                        {idx + 1}
                      </div>
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm sm:text-base font-extrabold text-stone-900 leading-snug">
                            {item.title}
                          </h3>
                          {item.tag && (
                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100/90 text-amber-900 border border-amber-200">
                              {item.tag}
                            </span>
                          )}
                          {item.year && (
                            <span className="text-[10px] font-semibold text-stone-500">
                              • {item.year}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* 2B. Automatic Live Journal Publications (for all other faculty lecturers via OpenAlex) */}
            {shouldFetchAutoPubs && (
              <section
                aria-labelledby="heading-auto-publications"
                className="rounded-3xl bg-white/90 backdrop-blur-md border border-stone-200/90 shadow-md shadow-stone-900/5 p-6 sm:p-8 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 text-orange-600 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
                        <span>Publikasi Jurnal Terindeks</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold">
                          <RefreshCw className="w-2.5 h-2.5" />
                          Sinkronisasi Otomatis
                        </span>
                      </div>
                      <h2 id="heading-auto-publications" className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
                        Daftar Publikasi Ilmiah {autoPublications.length > 0 ? `(${autoPublications.length})` : ''}
                      </h2>
                    </div>
                  </div>
                </div>

                {isLoadingPubs ? (
                  <div className="py-10 flex flex-col items-center justify-center text-stone-500 gap-2.5">
                    <Loader2 className="w-7 h-7 text-orange-600 animate-spin" />
                    <span className="text-xs font-medium">
                      Menyinkronkan publikasi jurnal terbaru dari indeks akademik...
                    </span>
                  </div>
                ) : autoPublications.length > 0 ? (
                  (() => {
                    const firstAuthorPubs = autoPublications.filter((p) => p.authorRole === 'first');
                    const coAuthorPubs = autoPublications.filter((p) => p.authorRole !== 'first');

                    const formatAuthorRoleBadge = (pub: AutoPublication) => {
                      if (pub.authorOrder === 1 || pub.authorRole === 'first') return 'Penulis Pertama';
                      if (pub.authorOrder === 2) return 'Penulis Kedua';
                      return `Penulis Ke-${pub.authorOrder}`;
                    };

                    const renderPubCard = (pub: AutoPublication, idx: number, isFirstGroup: boolean) => (
                      <article
                        key={pub.id}
                        className="p-4 sm:p-5 rounded-2xl bg-stone-50/75 hover:bg-amber-50/40 border border-stone-200/80 hover:border-[#FFA500]/50 transition-colors flex items-start gap-3.5"
                      >
                        <div
                          className={`w-7 h-7 rounded-lg text-white font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                            isFirstGroup
                              ? 'bg-gradient-to-br from-[#FFA500] to-orange-600'
                              : 'bg-stone-700'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {pub.year && (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-stone-900 text-white">
                                {pub.year}
                              </span>
                            )}
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                                isFirstGroup
                                  ? 'bg-orange-100 text-orange-900 border-orange-300/80'
                                  : 'bg-sky-50 text-sky-800 border-sky-200'
                              }`}
                            >
                              {formatAuthorRoleBadge(pub)}
                            </span>
                            {pub.badges.map((badge) => (
                              <span
                                key={badge}
                                className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200"
                              >
                                {badge}
                              </span>
                            ))}
                            {pub.citedByCount > 0 && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-orange-50 text-orange-800 border border-orange-200/70">
                                {pub.citedByCount} Sitasi
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm sm:text-base font-bold text-stone-900 leading-snug">
                            <a
                              href={pub.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-orange-700 transition-colors"
                            >
                              {pub.title}
                            </a>
                          </h3>

                          <p className="text-xs font-semibold text-orange-700/90">
                            {pub.journal}
                          </p>

                          {pub.authors.length > 0 && (
                            <p className="text-[11px] text-stone-500 leading-relaxed">
                              Penulis:{' '}
                              {pub.authors.map((authorName, aIdx) => (
                                <React.Fragment key={`${pub.id}-author-${aIdx}`}>
                                  {aIdx > 0 ? ', ' : ''}
                                  <span
                                    className={
                                      aIdx + 1 === pub.authorOrder
                                        ? 'font-bold text-stone-800'
                                        : undefined
                                    }
                                  >
                                    {authorName}
                                  </span>
                                </React.Fragment>
                              ))}
                            </p>
                          )}

                          <div className="pt-1">
                            <a
                              href={pub.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-800 hover:underline"
                            >
                              <span>{pub.doi ? 'Buka Artikel / DOI' : 'Lihat Publikasi'}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </article>
                    );

                    const activeList = activePubTab === 'first' ? firstAuthorPubs : coAuthorPubs;
                    const displayedList = activeList.slice(0, visiblePubCount);

                    return (
                      <div className="space-y-4">
                        {/* Tab Switcher: Penulis Pertama vs Penulis Kedua & Anggota */}
                        <div
                          role="tablist"
                          aria-label="Kategori Posisi Penulis"
                          className="inline-flex flex-wrap p-1 rounded-xl bg-stone-100 border border-stone-200/80 gap-1 w-full sm:w-auto"
                        >
                          <button
                            type="button"
                            role="tab"
                            aria-selected={activePubTab === 'first'}
                            onClick={() => {
                              setActivePubTab('first');
                              setVisiblePubCount(5);
                            }}
                            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              activePubTab === 'first'
                                ? 'bg-gradient-to-r from-[#FFA500] to-orange-600 text-white shadow-sm'
                                : 'text-stone-600 hover:text-stone-900 hover:bg-white/70'
                            }`}
                          >
                            <span>Penulis Pertama</span>
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                activePubTab === 'first'
                                  ? 'bg-white/25 text-white'
                                  : 'bg-stone-200/80 text-stone-700'
                              }`}
                            >
                              {firstAuthorPubs.length}
                            </span>
                          </button>

                          <button
                            type="button"
                            role="tab"
                            aria-selected={activePubTab === 'coauthor'}
                            onClick={() => {
                              setActivePubTab('coauthor');
                              setVisiblePubCount(5);
                            }}
                            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              activePubTab === 'coauthor'
                                ? 'bg-stone-900 text-white shadow-sm'
                                : 'text-stone-600 hover:text-stone-900 hover:bg-white/70'
                            }`}
                          >
                            <span>Penulis Kedua &amp; Anggota</span>
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                activePubTab === 'coauthor'
                                  ? 'bg-white/20 text-white'
                                  : 'bg-stone-200/80 text-stone-700'
                              }`}
                            >
                              {coAuthorPubs.length}
                            </span>
                          </button>
                        </div>

                        {/* Active Tab Publications List */}
                        {displayedList.length > 0 ? (
                          <div className="space-y-3.5">
                            <div className="grid grid-cols-1 gap-3.5">
                              {displayedList.map((pub, idx) =>
                                renderPubCard(pub, idx, activePubTab === 'first')
                              )}
                            </div>

                            {activeList.length > visiblePubCount && (
                              <div className="pt-1 flex items-center justify-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => setVisiblePubCount((prev) => prev + 5)}
                                  className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-orange-600 text-orange-800 hover:text-white border border-[#FFA500]/50 hover:border-orange-600 text-xs font-bold transition-all cursor-pointer"
                                >
                                  Muat Lebih Banyak (+{Math.min(5, activeList.length - visiblePubCount)})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setVisiblePubCount(activeList.length)}
                                  className="text-xs font-semibold text-stone-500 hover:text-orange-600 py-2 px-2 transition-colors cursor-pointer"
                                >
                                  Tampilkan Semua ({activeList.length})
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs text-stone-500 text-center">
                            Belum ada publikasi terindeks pada kategori{' '}
                            <strong>
                              {activePubTab === 'first' ? 'Penulis Pertama' : 'Penulis Kedua & Anggota'}
                            </strong>
                            .
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs sm:text-sm text-stone-600 leading-relaxed">
                    Publikasi jurnal terindeks DOI/OpenAlex terbaru untuk <strong>{dosen.shortName}</strong> akan muncul secara otomatis di bagian ini setelah artikel terindeks.
                  </div>
                )}
              </section>
            )}

            {/* 3. Courses Taught & Education History (2-col grid on sm+) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {dosen.courses && dosen.courses.length > 0 && (
                <section
                  aria-labelledby="heading-courses"
                  className="rounded-3xl bg-white/90 backdrop-blur-md border border-stone-200/90 shadow-md shadow-stone-900/5 p-6 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 border border-[#FFA500]/40 text-orange-600 flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                        Teaching Portfolio
                      </div>
                      <h2 id="heading-courses" className="text-lg font-extrabold text-stone-900 tracking-tight">
                        Mata Kuliah Diampu
                      </h2>
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {dosen.courses.map((course, idx) => (
                      <li
                        key={course}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs sm:text-sm font-semibold ${
                          idx === 0
                            ? 'bg-amber-50/70 border-[#FFA500]/50 text-stone-900'
                            : 'bg-stone-50/70 border-stone-200/70 text-stone-700'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
                        <span>{course}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {dosen.education && dosen.education.length > 0 && (
                <section
                  aria-labelledby="heading-education"
                  className="rounded-3xl bg-white/90 backdrop-blur-md border border-stone-200/90 shadow-md shadow-stone-900/5 p-6 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 border border-[#FFA500]/40 text-orange-600 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                        Academic Background
                      </div>
                      <h2 id="heading-education" className="text-lg font-extrabold text-stone-900 tracking-tight">
                        Riwayat Pendidikan
                      </h2>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {dosen.education.map((edu) => (
                      <div
                        key={`${edu.degree}-${edu.year}`}
                        className="p-3.5 rounded-xl bg-stone-50/80 border border-stone-200/70 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-orange-700">
                            {edu.degree} — {edu.major}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                            {edu.year}
                          </span>
                        </div>
                        <div className="text-xs text-stone-600 font-medium">
                          {edu.institution}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Institutional Directory Verification Footer Banner */}
            <div className="rounded-2xl bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 text-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-stone-800">
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#FFA500]">
                  Direktori Resmi Fakultas Sains dan Teknologi
                </div>
                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                  Halaman profil ini merupakan bagian dari direktori resmi sivitas akademika Universitas Hindu Negeri I Gusti Bagus Sugriwa Denpasar.
                </p>
              </div>
              <a
                href="/dosen"
                onClick={(e) => handleLinkClick(e, onNavigateDosenList)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFA500] to-orange-600 hover:brightness-110 text-white font-bold text-xs shrink-0 transition-all shadow-md"
              >
                <span>Semua Dosen FAST</span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

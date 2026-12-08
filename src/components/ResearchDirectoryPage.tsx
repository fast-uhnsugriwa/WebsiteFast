import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Gamepad2,
  FlaskConical,
  Users,
  Mail,
  ArrowRight,
  Sparkles,
  Search
} from 'lucide-react';
import { RESEARCH_GROUPS } from '../data/researchGroups';
import { getDosenBySlug } from '../data/dosen';

interface ResearchDirectoryPageProps {
  onNavigateHome: () => void;
  onSelectResearchGroup: (slug: string) => void;
  onSelectDosen: (slug: string) => void;
}

export const ResearchDirectoryPage: React.FC<ResearchDirectoryPageProps> = ({
  onNavigateHome,
  onSelectResearchGroup,
  onSelectDosen
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProdi, setSelectedProdi] = useState<string>('Semua');

  useEffect(() => {
    document.title =
      'Kelompok Riset & Inovasi — Fakultas Sains dan Teknologi UHN I Gusti Bagus Sugriwa';
  }, []);

  const handleSpaClick = (e: React.MouseEvent<HTMLAnchorElement>, action: () => void) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    action();
  };

  const prodiOptions = ['Semua', 'S1 Informatika', 'S1 Desain Komunikasi Visual', 'S1 Sains Informasi'];

  const filteredGroups = RESEARCH_GROUPS.filter((group) => {
    const q = searchTerm.toLowerCase().trim();
    const lead = getDosenBySlug(group.leadSlug);
    const matchesSearch =
      !q ||
      group.name.toLowerCase().includes(q) ||
      group.nameId.toLowerCase().includes(q) ||
      group.summary.toLowerCase().includes(q) ||
      group.focusAreas.some((f) => f.toLowerCase().includes(q)) ||
      (lead && lead.name.toLowerCase().includes(q));
    const matchesProdi = selectedProdi === 'Semua' || group.prodi === selectedProdi;
    return matchesSearch && matchesProdi;
  });

  return (
    <div id="halaman-direktori-riset" className="relative min-h-screen bg-[#FDFCFA]/80 text-stone-800 pb-20 z-10">
      {/* Official Breadcrumb Bar */}
      <div className="bg-white/90 backdrop-blur-md border-b border-stone-200/80 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-stone-500">
            <a
              href="/"
              onClick={(e) => handleSpaClick(e, onNavigateHome)}
              className="hover:text-orange-600 font-medium transition-colors"
            >
              Beranda
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
            <span className="text-stone-900 font-bold">Riset &amp; Kelompok Riset</span>
          </nav>

          <a
            href="/"
            onClick={(e) => handleSpaClick(e, onNavigateHome)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-orange-600 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </a>
        </div>
      </div>

      {/* Header Section */}
      <section className="bg-gradient-to-b from-white via-amber-50/25 to-[#FDFCFA] border-b border-stone-200/80 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-[#FFA500]/50 text-amber-900 text-xs font-bold uppercase tracking-wider shadow-2xs">
                <FlaskConical className="w-4 h-4 text-orange-600" />
                <span>Riset &amp; Inovasi FAST</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-stone-900 tracking-tight">
                Kelompok Riset Dosen FAST
              </h1>
              <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
                Direktori kelompok riset dan laboratorium penelitian resmi Fakultas Sains dan Teknologi Universitas Hindu Negeri I Gusti Bagus Sugriwa Denpasar.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-stone-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari kelompok riset, topik, ketua..."
                className="block w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200/90 bg-white/90 focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all text-sm placeholder-stone-400 shadow-xs"
              />
            </div>
          </div>

          {/* Prodi Filter Pills */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {prodiOptions.map((prodi) => (
              <button
                key={prodi}
                type="button"
                onClick={() => setSelectedProdi(prodi)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  selectedProdi === prodi
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-orange-300 hover:text-orange-700'
                }`}
              >
                {prodi}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Research Groups Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {filteredGroups.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredGroups.map((group) => {
              const lead = getDosenBySlug(group.leadSlug);
              const groupHref = `/riset/${group.slug}`;
              return (
                <article
                  key={group.slug}
                  className="flex flex-col justify-between rounded-3xl bg-white/95 backdrop-blur-md border border-stone-200/90 hover:border-[#FFA500]/70 shadow-md hover:shadow-xl hover:shadow-orange-900/5 transition-all overflow-hidden"
                >
                  <div>
                    <div className="h-1.5 w-full bg-gradient-to-r from-[#FFA500] via-orange-500 to-amber-500" />
                    <div className="p-6 sm:p-7 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-[#FFA500]/45 text-amber-900 text-[11px] font-bold">
                          <Gamepad2 className="w-3.5 h-3.5 text-orange-600" />
                          <span>{group.prodi}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500">
                          <Users className="w-3.5 h-3.5 text-orange-500" />
                          <span>{group.collaboratorSlugs.length + 1} Peneliti</span>
                        </span>
                      </div>

                      <div>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight leading-snug">
                          <a
                            href={groupHref}
                            onClick={(e) => handleSpaClick(e, () => onSelectResearchGroup(group.slug))}
                            className="hover:text-orange-700 transition-colors"
                          >
                            {group.name}
                          </a>
                        </h2>
                        <p className="text-xs font-semibold text-orange-700 mt-1">
                          {group.nameId}
                        </p>
                      </div>

                      <p className="text-sm text-stone-600 leading-relaxed">
                        {group.summary}
                      </p>

                      {/* Focus Areas */}
                      <div className="flex flex-wrap gap-1.5">
                        {group.focusAreas.map((area) => (
                          <span
                            key={area}
                            className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 text-[11px] font-semibold"
                          >
                            {area}
                          </span>
                        ))}
                      </div>

                      {/* Principal Investigator Row */}
                      {lead && (
                        <div className="pt-4 border-t border-stone-100 flex items-center gap-3.5">
                          <a
                            href={`/dosen/${lead.slug}`}
                            onClick={(e) => handleSpaClick(e, () => onSelectDosen(lead.slug))}
                            className="w-12 h-12 rounded-xl overflow-hidden border border-stone-200 shrink-0 block"
                          >
                            <img
                              src={lead.foto}
                              alt={lead.name}
                              className="w-full h-full object-cover object-top"
                            />
                          </a>
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-orange-700">
                              {group.leadRoleTitle}
                            </div>
                            <a
                              href={`/dosen/${lead.slug}`}
                              onClick={(e) => handleSpaClick(e, () => onSelectDosen(lead.slug))}
                              className="text-sm font-bold text-stone-900 hover:text-orange-700 transition-colors block truncate"
                            >
                              {lead.name}
                            </a>
                            {lead.email && (
                              <a
                                href={`mailto:${lead.email}`}
                                className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-orange-600 mt-0.5"
                              >
                                <Mail className="w-3 h-3 shrink-0" />
                                <span className="truncate">{lead.email}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="px-6 sm:px-7 py-4 bg-stone-50/80 border-t border-stone-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-stone-500">
                      {group.projects.length} Proyek &amp; Luaran Riset
                    </span>
                    <a
                      href={groupHref}
                      onClick={(e) => handleSpaClick(e, () => onSelectResearchGroup(group.slug))}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FFA500] via-orange-500 to-orange-600 hover:brightness-105 text-white font-bold text-xs shadow-sm transition-all"
                    >
                      <span>Buka Halaman Kelompok Riset</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}

            {/* Extensible Directory Notice Card */}
            <div className="rounded-3xl border-2 border-dashed border-stone-200 bg-white/50 p-7 flex flex-col justify-center items-start space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-[#FFA500]/40 text-orange-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-stone-900">
                Kelompok Riset Dosen Lainnya
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Direktori ini disiapkan untuk menampung seluruh kelompok riset dosen Fakultas Sains dan Teknologi lintas Program Studi Informatika, Desain Komunikasi Visual, dan Sains Informasi. Kelompok riset baru akan ditambahkan secara berkala sesuai peta jalan penelitian fakultas.
              </p>
              <a
                href="mailto:fast@uhnsugriwa.ac.id"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-800 hover:underline pt-1"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Daftarkan Kelompok Riset via Unit Riset FAST</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="py-16 text-center rounded-3xl bg-white/80 border border-stone-200/80">
            <p className="text-stone-700 font-bold">Belum ada kelompok riset pada filter ini.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedProdi('Semua');
              }}
              className="mt-3 px-4 py-2 rounded-xl bg-orange-50 text-orange-700 hover:bg-orange-100 text-xs font-bold cursor-pointer"
            >
              Tampilkan Semua Kelompok Riset
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

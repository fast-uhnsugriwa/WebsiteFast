import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  GraduationCap,
  Award,
  BookOpen,
  Mail,
  Briefcase,
  ArrowRight
} from 'lucide-react';
import { DOSEN_PROFILES } from '../data/dosen';

interface DosenProfilePageProps {
  onBackToHome: () => void;
  onSelectDosen: (slug: string) => void;
}

export const DosenProfilePage: React.FC<DosenProfilePageProps> = ({
  onBackToHome,
  onSelectDosen
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'dosen' | 'pegawai'>('all');

  useEffect(() => {
    document.title = 'Direktori Dosen & Tenaga Pendidik — Fakultas Sains dan Teknologi UHN I Gusti Bagus Sugriwa';
  }, []);

  const handleSpaClick = (e: React.MouseEvent<HTMLAnchorElement>, action: () => void) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    action();
  };

  const filteredDosen = DOSEN_PROFILES.filter((dosen) => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      dosen.name.toLowerCase().includes(q) ||
      dosen.jabatan.toLowerCase().includes(q) ||
      (dosen.jabatanEn && dosen.jabatanEn.toLowerCase().includes(q)) ||
      dosen.rumpunIlmu.toLowerCase().includes(q) ||
      dosen.pohonIlmu.toLowerCase().includes(q) ||
      dosen.rantingIlmu.toLowerCase().includes(q) ||
      (dosen.email && dosen.email.toLowerCase().includes(q)) ||
      dosen.nip.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) ||
      (dosen.nuptk && dosen.nuptk.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''))) ||
      dosen.golongan.toLowerCase().includes(q);

    const matchesType =
      filterType === 'all' ||
      (filterType === 'dosen' && dosen.role === 'dosen') ||
      (filterType === 'pegawai' && dosen.role === 'pegawai');

    return matchesSearch && matchesType;
  });

  return (
    <div className="relative min-h-screen pb-20 z-10">
      {/* Official Breadcrumb Bar */}
      <div className="bg-white/90 backdrop-blur-md border-b border-stone-200/80 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-stone-500">
            <a
              href="/"
              onClick={(e) => handleSpaClick(e, onBackToHome)}
              className="hover:text-orange-600 font-medium transition-colors"
            >
              Beranda
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
            <span className="text-stone-900 font-bold">Dosen & Tenaga Pendidik</span>
          </nav>

          <a
            href="/"
            onClick={(e) => handleSpaClick(e, onBackToHome)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-orange-600 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Header & Filters */}
        <motion.div
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-[#FFA500]/50 text-amber-900 text-xs font-bold uppercase tracking-wider mb-4">
                <GraduationCap className="w-4 h-4 text-orange-600" />
                <span>Direktori Akademik FAST</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-stone-900 tracking-tight">
                Dosen & Tenaga Pendidik
              </h1>
              <p className="mt-3 text-stone-600 max-w-2xl text-base sm:text-lg leading-relaxed">
                Direktori resmi dosen tetap dan tenaga kependidikan Fakultas Sains dan Teknologi Universitas Hindu Negeri I Gusti Bagus Sugriwa Denpasar.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto md:items-center">
              {/* Filter Buttons */}
              <div className="flex p-1 bg-white/80 backdrop-blur-md rounded-xl border border-stone-200/80 shadow-xs w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setFilterType('all')}
                  className={`flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                    filterType === 'all'
                      ? 'bg-orange-100 text-orange-800'
                      : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  Semua ({DOSEN_PROFILES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('dosen')}
                  className={`flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                    filterType === 'dosen'
                      ? 'bg-orange-100 text-orange-800'
                      : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  Dosen
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType('pegawai')}
                  className={`flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                    filterType === 'pegawai'
                      ? 'bg-orange-100 text-orange-800'
                      : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  Pegawai
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-72">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-stone-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200/80 bg-white/80 backdrop-blur-md focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all text-sm placeholder-stone-400 shadow-xs"
                  placeholder="Cari nama, jabatan, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Dosen Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">
          {filteredDosen.map((dosen) => {
            const isLecturer = dosen.role === 'dosen';
            const profileHref = `/dosen/${dosen.slug}`;
            const photoContent = (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/90 via-stone-900/20 to-transparent z-10" />

                <img
                  src={dosen.foto}
                  alt={dosen.name}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 ease-out"
                  loading="lazy"
                />

                {/* Name & Title Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
                  <h2 className="text-base font-extrabold text-white leading-snug drop-shadow-md">
                    {dosen.name}
                  </h2>
                  <p className="text-amber-300 text-xs font-semibold mt-1 leading-tight line-clamp-2">
                    {dosen.jabatan}
                  </p>
                </div>
              </>
            );

            return (
              <article
                key={dosen.slug}
                className="group flex flex-col bg-white/85 backdrop-blur-md rounded-2xl border border-stone-200/90 overflow-hidden hover:border-[#FFA500]/70 hover:shadow-xl hover:shadow-orange-900/5 hover:-translate-y-1 transition-all duration-300"
              >
                {/* Photo Area (Clickable only for lecturers with individual profiles) */}
                {isLecturer ? (
                  <a
                    href={profileHref}
                    onClick={(e) => handleSpaClick(e, () => onSelectDosen(dosen.slug))}
                    className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100 flex-shrink-0 block"
                  >
                    {photoContent}
                  </a>
                ) : (
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100 flex-shrink-0">
                    {photoContent}
                  </div>
                )}

                {/* Card Details Area */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3 bg-white/70">
                  {isLecturer ? (
                    <div className="space-y-2.5">
                      {dosen.pohonIlmu !== '-' && (
                        <div className="flex items-start gap-2">
                          <BookOpen className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                              Bidang Keilmuan
                            </p>
                            <p className="text-xs font-semibold text-stone-700 leading-snug mt-0.5">
                              {dosen.pohonIlmu}
                            </p>
                          </div>
                        </div>
                      )}

                      {dosen.rantingIlmu !== '-' && (
                        <div className="flex items-start gap-2">
                          <Award className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                              Spesialisasi
                            </p>
                            <p className="text-xs font-medium text-stone-600 leading-snug mt-0.5 line-clamp-2">
                              {dosen.rantingIlmu}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-2">
                        <Briefcase className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                            Jabatan / Posisi
                          </p>
                          <p className="text-xs font-medium text-stone-700 leading-snug mt-0.5">
                            {dosen.jabatan}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] bg-stone-100/80 px-2.5 py-1.5 rounded-md border border-stone-200/60">
                        <span className="text-stone-400 font-bold uppercase tracking-wider text-[9px]">NIP</span>
                        <span className="font-mono text-stone-700 font-semibold">{dosen.nip}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] bg-stone-100/80 px-2.5 py-1.5 rounded-md border border-stone-200/60">
                        <span className="text-stone-400 font-bold uppercase tracking-wider text-[9px]">Golongan</span>
                        <span className="font-semibold text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded text-[10px] border border-amber-200/60">
                          {dosen.golongan}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Email & View Profile CTA (View Profile only for lecturers) */}
                  <div className="mt-auto pt-3 border-t border-stone-100 space-y-2">
                    {dosen.email && (
                      <a
                        href={`mailto:${dosen.email}`}
                        title={`Kirim email ke ${dosen.email}`}
                        className="w-full min-w-0 px-3 py-2 flex items-center justify-center gap-1.5 rounded-lg bg-stone-50 hover:bg-amber-50 text-stone-700 hover:text-orange-700 border border-stone-200/80 hover:border-[#FFA500]/60 transition-all text-xs font-semibold overflow-hidden"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0 text-orange-600" />
                        <span className="min-w-0 truncate select-all">{dosen.email}</span>
                      </a>
                    )}

                    {isLecturer && (
                      <a
                        href={profileHref}
                        onClick={(e) => handleSpaClick(e, () => onSelectDosen(dosen.slug))}
                        className="w-full px-3.5 py-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFA500] via-orange-500 to-orange-600 hover:brightness-105 text-white font-bold text-xs tracking-wide shadow-sm shadow-orange-600/20 transition-all active:scale-[0.98]"
                      >
                        <span>Lihat Profil</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}

          {filteredDosen.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-stone-100 mb-4">
                <Search className="w-8 h-8 text-stone-400" />
              </div>
              <h3 className="text-lg font-bold text-stone-900">Tidak ada dosen ditemukan</h3>
              <p className="text-stone-500 text-sm mt-1">
                Coba gunakan kata kunci pencarian yang lain.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

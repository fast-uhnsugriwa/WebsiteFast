import React, { useEffect } from 'react';
import {
  ChevronRight,
  ArrowLeft,
  Gamepad2,
  Mail,
  Building2,
  Sparkles,
  Award,
  Users,
  ExternalLink,
  BookOpen,
  UserCheck
} from 'lucide-react';
import { getDosenBySlug } from '../data/dosen';
import { ResearchGroup } from '../data/researchGroups';

interface ResearchGroupPageProps {
  group: ResearchGroup;
  onNavigateHome: () => void;
  onNavigateResearchList: () => void;
  onSelectDosen: (slug: string) => void;
}

export const ResearchGroupPage: React.FC<ResearchGroupPageProps> = ({
  group,
  onNavigateHome,
  onNavigateResearchList,
  onSelectDosen
}) => {
  const lead = getDosenBySlug(group.leadSlug);
  const collaborators = group.collaboratorSlugs
    .map((slug) => getDosenBySlug(slug))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  useEffect(() => {
    document.title = `${group.name} — Fakultas Sains dan Teknologi UHN I Gusti Bagus Sugriwa`;
  }, [group.name]);

  const handleSpaClick = (e: React.MouseEvent<HTMLAnchorElement>, action: () => void) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    action();
  };

  return (
    <div id={`halaman-riset-${group.slug}`} className="relative min-h-screen bg-[#FDFCFA]/80 text-stone-800 z-10">
      {/* Breadcrumb Bar */}
      <div className="bg-white/90 backdrop-blur-md border-b border-stone-200/80 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
            <a
              href="/"
              onClick={(e) => handleSpaClick(e, onNavigateHome)}
              className="hover:text-orange-600 font-medium transition-colors"
            >
              Beranda
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <a
              href="/riset"
              onClick={(e) => handleSpaClick(e, onNavigateResearchList)}
              className="hover:text-orange-600 font-medium transition-colors"
            >
              Riset &amp; Kelompok Riset
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <span className="text-stone-900 font-bold">{group.name}</span>
          </nav>

          <a
            href="/riset"
            onClick={(e) => handleSpaClick(e, onNavigateResearchList)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-stone-700 hover:text-orange-600 hover:bg-orange-50/80 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Semua Kelompok Riset</span>
          </a>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-white via-amber-50/25 to-[#FDFCFA] border-b border-stone-200/80 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-[#FFA500]/50 text-amber-900 text-xs font-bold uppercase tracking-wider shadow-2xs">
              <Gamepad2 className="w-4 h-4 text-orange-600" />
              <span>Official Faculty Research Group • {group.prodi}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-stone-900 tracking-tight leading-tight">
              {group.name}
            </h1>

            <p className="text-sm sm:text-base font-bold text-orange-700">
              {group.nameId} — {group.departmentLabel}
            </p>

            <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-3xl">
              {group.summary}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {group.focusAreas.map((tag) => (
                <span
                  key={tag}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-[#FFA500]/45 text-amber-950 text-xs font-bold shadow-2xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Principal Investigator / Research Group Lead Spotlight Card */}
        {lead && (
          <section
            aria-labelledby="heading-pi"
            className="rounded-3xl bg-white/95 backdrop-blur-md border border-stone-200/90 shadow-lg shadow-stone-900/5 overflow-hidden"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#FFA500] via-orange-500 to-amber-500" />
            <div className="p-6 sm:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 lg:gap-8">
              <a
                href={`/dosen/${lead.slug}`}
                onClick={(e) => handleSpaClick(e, () => onSelectDosen(lead.slug))}
                className="w-40 sm:w-44 aspect-[4/5] rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0 shadow-sm block group"
              >
                <img
                  src={lead.foto}
                  alt={lead.name}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
              </a>

              <div className="flex-1 text-center md:text-left space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-[#FFA500]/50 text-orange-800 text-xs font-extrabold uppercase tracking-wider">
                  <UserCheck className="w-3.5 h-3.5 text-orange-600" />
                  <span>{group.leadRoleTitle}</span>
                </div>

                <h2 id="heading-pi" className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                  <a
                    href={`/dosen/${lead.slug}`}
                    onClick={(e) => handleSpaClick(e, () => onSelectDosen(lead.slug))}
                    className="hover:text-orange-700 transition-colors"
                  >
                    {lead.name}
                  </a>
                </h2>

                <p className="text-sm sm:text-base font-bold text-orange-700">
                  {lead.jabatan}
                  {lead.jabatanEn ? ` (${lead.jabatanEn})` : ''}
                </p>

                <div className="flex items-center justify-center md:justify-start gap-2 text-xs sm:text-sm text-stone-600">
                  <Building2 className="w-4 h-4 text-[#FFA500] shrink-0" />
                  <span>{lead.unitKerja}</span>
                </div>

                <p className="text-sm text-stone-600 leading-relaxed max-w-3xl">
                  {lead.researchSummary}
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
                  {lead.email && (
                    <a
                      href={`mailto:${lead.email}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-orange-600 text-orange-800 hover:text-white border border-[#FFA500]/50 hover:border-orange-600 font-semibold text-xs sm:text-sm transition-all"
                    >
                      <Mail className="w-4 h-4 shrink-0" />
                      <span className="select-all">{lead.email}</span>
                    </a>
                  )}

                  <a
                    href={`/dosen/${lead.slug}`}
                    onClick={(e) => handleSpaClick(e, () => onSelectDosen(lead.slug))}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFA500] via-orange-500 to-orange-600 hover:brightness-105 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-600/20 transition-all"
                  >
                    <span>Lihat Profil Lengkap Peneliti</span>
                    <ChevronRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Active Research Projects & Flagship Works */}
        {group.projects.length > 0 && (
          <section aria-labelledby="heading-group-projects" className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-[#FFA500]/40 text-orange-600 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  Active Research Initiatives
                </div>
                <h2 id="heading-group-projects" className="text-2xl font-extrabold text-stone-900 tracking-tight">
                  Program &amp; Proyek Riset Unggulan
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {group.projects.map((project) => (
                <article
                  key={project.title}
                  className="p-6 rounded-2xl bg-white/90 border border-stone-200/90 shadow-sm space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                      {project.tag}
                    </span>
                    <span className="text-xs font-semibold text-stone-400">{project.year}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-stone-900">{project.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{project.description}</p>
                  {project.url && (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-800 hover:underline pt-1"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{project.urlLabel || 'Lihat Publikasi'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Collaborating Faculty Members */}
        {collaborators.length > 0 && (
          <section aria-labelledby="heading-collaborators" className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-[#FFA500]/40 text-orange-600 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  Faculty Collaborators
                </div>
                <h2 id="heading-collaborators" className="text-2xl font-extrabold text-stone-900 tracking-tight">
                  Kolaborator Riset Fakultas Sains dan Teknologi
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {collaborators.map((member) => (
                <a
                  key={member.slug}
                  href={`/dosen/${member.slug}`}
                  onClick={(e) => handleSpaClick(e, () => onSelectDosen(member.slug))}
                  className="p-4 rounded-2xl bg-white/90 hover:bg-amber-50/40 border border-stone-200/90 hover:border-[#FFA500]/60 shadow-xs transition-all flex items-center gap-3.5 group"
                >
                  <img
                    src={member.foto}
                    alt={member.name}
                    className="w-12 h-12 rounded-xl object-cover object-top border border-stone-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-stone-900 group-hover:text-orange-700 truncate">
                      {member.name}
                    </div>
                    <div className="text-[11px] text-stone-500 truncate mt-0.5">
                      {member.pohonIlmu}
                    </div>
                    {member.email && (
                      <div className="text-[10px] text-orange-700 font-medium truncate mt-0.5">
                        {member.email}
                      </div>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Footer Institutional Callout */}
        {lead && (
          <div className="rounded-2xl bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 text-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-stone-800">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#FFA500]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Kolaborasi Riset &amp; Pengabdian</span>
              </div>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Untuk kerja sama penelitian bersama kelompok riset ini, hubungi Principal Investigator melalui{' '}
                {lead.email && (
                  <a href={`mailto:${lead.email}`} className="text-amber-400 font-semibold hover:underline">
                    {lead.email}
                  </a>
                )}
                .
              </p>
            </div>
            <a
              href={`/dosen/${lead.slug}`}
              onClick={(e) => handleSpaClick(e, () => onSelectDosen(lead.slug))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFA500] to-orange-600 hover:brightness-110 text-white font-bold text-xs shrink-0 transition-all shadow-md"
            >
              <span>Profil Principal Investigator</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

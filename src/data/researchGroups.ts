export interface ResearchGroupProject {
  title: string;
  description: string;
  tag: string;
  year: string;
  url?: string;
  urlLabel?: string;
}

export interface ResearchGroup {
  slug: string;
  name: string;
  nameId: string;
  prodi: 'S1 Informatika' | 'S1 Desain Komunikasi Visual' | 'S1 Sains Informasi' | 'Lintas Prodi';
  departmentLabel: string;
  leadSlug: string;
  leadRoleTitle: string;
  collaboratorSlugs: string[];
  summary: string;
  focusAreas: string[];
  projects: ResearchGroupProject[];
}

export const RESEARCH_GROUPS: ResearchGroup[] = [
  {
    slug: 'game-technology',
    name: 'Game Technology and Digital Cultural Heritage Research Group',
    nameId: 'Kelompok Riset Teknologi Permainan dan Pelestarian Budaya Digital',
    prodi: 'S1 Informatika',
    departmentLabel:
      'Department of Informatics, Fakultas Sains dan Teknologi, Universitas Hindu Negeri I Gusti Bagus Sugriwa Denpasar',
    leadSlug: 'anom-mahartha',
    leadRoleTitle: 'Head / Principal Investigator & Research Group Lead',
    collaboratorSlugs: ['adi-saskara', 'agus-krisna', 'gita-saraswati', 'surya-cipta'],
    summary:
      'Kelompok Riset Teknologi Permainan dan Pelestarian Budaya Digital berfokus pada perancangan gim edukasi (serious games), gim puzzle pelestarian aksara Bali, gamifikasi media pembelajaran interaktif, serta digitalisasi cerita rakyat Nusantara.',
    focusAreas: [
      'Game Technology & Serious Games',
      'Digital Cultural Heritage & Balinese Folklore',
      'Educational Puzzle Games',
      'Gamification & Interactive Learning Media'
    ],
    projects: [
      {
        title: 'Meaksara Bali',
        description:
          'Gim edukasi aksara Bali berbentuk puzzle untuk mendukung pembelajaran literasi aksara tradisional secara interaktif dan menyenangkan.',
        tag: 'Educational Puzzle Game',
        year: '2025–2026'
      },
      {
        title: 'Media Pembelajaran Gamifikasi',
        description:
          'Rancang bangun media pembelajaran interaktif berbasis kuis berlevel untuk meningkatkan keterlibatan belajar mahasiswa secara terukur.',
        tag: 'Penelitian Dasar Unggulan DIPA 2026',
        year: '2026'
      },
      {
        title: 'The Dogleg Survival (Siap Selem)',
        description:
          'Gim 3D pelestarian cerita rakyat Bali yang mengadaptasi narasi lokal Siap Selem ke dalam media permainan digital interaktif.',
        tag: '3D Folklore Game',
        year: 'Unity 3D'
      },
      {
        title: 'Pathfinding NPC pada Lingkungan 3D Statis (Unity)',
        description:
          'Studi komparatif performa algoritma A*, Dijkstra, dan sistem NavMesh bawaan Unity untuk navigasi karakter gim 3D.',
        tag: 'Jurnal KESATRIA (SINTA 4)',
        year: '2025',
        url: 'https://tunasbangsa.ac.id/pkm/index.php/kesatria/article/view/610',
        urlLabel: 'Baca Artikel di Jurnal KESATRIA'
      }
    ]
  }
];

export function getResearchGroupBySlug(slug: string): ResearchGroup | undefined {
  const normalized = slug.toLowerCase().replace(/^\/+|\/+$/g, '');
  return RESEARCH_GROUPS.find((g) => g.slug === normalized);
}

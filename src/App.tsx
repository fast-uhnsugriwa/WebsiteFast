import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'motion/react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { FacultyProfile } from './components/FacultyProfile';
import { ProgramStudies } from './components/ProgramStudies';
import { InstagramSection } from './components/InstagramSection';
import { SainsInformasiPage } from './components/SainsInformasiPage';
import { DosenProfilePage } from './components/DosenProfilePage';
import { DosenDetailPage } from './components/DosenDetailPage';
import { ResearchDirectoryPage } from './components/ResearchDirectoryPage';
import { ResearchGroupPage } from './components/ResearchGroupPage';
import { AcademicModal } from './components/AcademicModal';
import { Footer } from './components/Footer';
import { CinematicLightBackground } from './components/CinematicLightBackground';
import { GeometricConstellationCanvas } from './components/GeometricConstellationCanvas';
import { NavDropdownItem, DosenProfile } from './types';
import { getDosenBySlug } from './data/dosen';
import { getResearchGroupBySlug, ResearchGroup } from './data/researchGroups';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

type RouteState =
  | { page: 'home' }
  | { page: 'sains-informasi' }
  | { page: 'dosen' }
  | { page: 'dosen-detail'; dosen: DosenProfile }
  | { page: 'research-list' }
  | { page: 'research-detail'; group: ResearchGroup };

const DEFAULT_TITLE = 'Fakultas Sains dan Teknologi UHN I Gusti Bagus Sugriwa';

function resolveRouteFromLocation(): RouteState {
  if (typeof window === 'undefined') return { page: 'home' };

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash.toLowerCase();

  // Primary History API pathname routes
  if (pathname === '/dosen') {
    return { page: 'dosen' };
  }

  if (pathname.startsWith('/dosen/')) {
    const slug = decodeURIComponent(pathname.slice('/dosen/'.length));
    const found = getDosenBySlug(slug);
    if (found && found.role === 'dosen') {
      return { page: 'dosen-detail', dosen: found };
    }
    return { page: 'dosen' };
  }

  if (pathname === '/sains-informasi' || pathname === '/prodi-sains-informasi') {
    return { page: 'sains-informasi' };
  }

  if (pathname === '/riset') {
    return { page: 'research-list' };
  }

  if (pathname.startsWith('/riset/')) {
    const slug = decodeURIComponent(pathname.slice('/riset/'.length));
    const found = getResearchGroupBySlug(slug);
    if (found) {
      return { page: 'research-detail', group: found };
    }
    return { page: 'research-list' };
  }

  // Backward compatibility for legacy hash URLs
  if (hash === '#sains-informasi' || hash === '#prodi-sains-informasi') {
    return { page: 'sains-informasi' };
  }

  if (hash === '#dosen' || hash === '#profil-dosen') {
    return { page: 'dosen' };
  }

  return { page: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => resolveRouteFromLocation());
  const [selectedDetailItem, setSelectedDetailItem] = useState<NavDropdownItem | null>(null);

  const navigateTo = useCallback((path: string) => {
    setSelectedDetailItem(null);
    if (typeof window !== 'undefined') {
      const normalizedCurrent = (window.location.pathname.replace(/\/+$/, '') || '/') + window.location.hash;
      if (normalizedCurrent !== path) {
        window.history.pushState({}, '', path);
      }
      setRoute(resolveRouteFromLocation());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Sync with browser Back/Forward (popstate) and legacy hash changes
  useEffect(() => {
    const syncRoute = () => {
      setSelectedDetailItem(null);
      const next = resolveRouteFromLocation();
      setRoute(next);
      if (next.page === 'home') {
        document.title = DEFAULT_TITLE;
      } else if (next.page === 'sains-informasi') {
        document.title = `S1 Sains Informasi — ${DEFAULT_TITLE}`;
      }
    };

    // Normalize legacy #dosen hash to clean /dosen URL
    const hash = window.location.hash.toLowerCase();
    if (window.location.pathname === '/' && (hash === '#dosen' || hash === '#profil-dosen')) {
      window.history.replaceState({}, '', '/dosen');
    }

    syncRoute();

    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleNavigateHome = useCallback(() => {
    document.title = DEFAULT_TITLE;
    navigateTo('/');
  }, [navigateTo]);

  const handleNavigateSainsInformasi = useCallback(() => {
    navigateTo('/sains-informasi');
  }, [navigateTo]);

  const handleNavigateDosen = useCallback(() => {
    navigateTo('/dosen');
  }, [navigateTo]);

  const handleSelectDosen = useCallback(
    (slug: string) => {
      navigateTo(`/dosen/${slug}`);
    },
    [navigateTo]
  );

  const handleNavigateResearchList = useCallback(() => {
    navigateTo('/riset');
  }, [navigateTo]);

  const handleSelectResearchGroup = useCallback(
    (slug: string) => {
      navigateTo(`/riset/${slug}`);
    },
    [navigateTo]
  );

  const handleNavigateResearchGroup = useCallback(
    (url: string) => {
      navigateTo(url);
    },
    [navigateTo]
  );

  const handleExplorePrograms = () => {
    const scrollToTarget = () => {
      const el = document.getElementById('program-studi');
      if (el) {
        const headerOffset = 90;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        // Trigger custom highlight event for the program studies section
        window.dispatchEvent(new CustomEvent('highlight-program-studi'));
      }
    };

    if (route.page !== 'home') {
      document.title = DEFAULT_TITLE;
      window.history.pushState({}, '', '/');
      setRoute({ page: 'home' });
      setTimeout(scrollToTarget, 150);
    } else {
      scrollToTarget();
    }
  };

  const handleSelectNavItem = (item: NavDropdownItem) => {
    if (item.id === 'profil-dosen') {
      handleNavigateDosen();
      return;
    }
    if (item.id === 'kelompok-riset' || item.id === 'riset-game-technology') {
      handleNavigateResearchList();
      return;
    }
    setSelectedDetailItem(item);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFCFA]/60 font-sans text-stone-800 selection:bg-amber-500 selection:text-white relative">
      {/* Fullscreen Generative Geometric Constellation Canvas Background */}
      <GeometricConstellationCanvas />

      {/* Primary Institutional Header */}
      <Header
        currentPage={route.page}
        onNavigateHome={handleNavigateHome}
        onNavigateDosen={handleNavigateDosen}
        onNavigateSainsInformasi={handleNavigateSainsInformasi}
        onSelectNavItem={handleSelectNavItem}
      />

      {/* Main View Area */}
      <main className="flex-1 relative overflow-hidden">
        {/* Cinematic ambient lights scoped to main content only */}
        <CinematicLightBackground variant="ambient" />
        {route.page === 'home' ? (
          <>
            <Hero
              onExplorePrograms={handleExplorePrograms}
              onNavigateSainsInformasi={handleNavigateSainsInformasi}
            />
            <FacultyProfile />
            <ProgramStudies
              onNavigateSainsInformasi={handleNavigateSainsInformasi}
            />
            <InstagramSection />
          </>
        ) : route.page === 'dosen' ? (
          <DosenProfilePage
            onBackToHome={handleNavigateHome}
            onSelectDosen={handleSelectDosen}
          />
        ) : route.page === 'dosen-detail' ? (
          <DosenDetailPage
            dosen={route.dosen}
            onNavigateHome={handleNavigateHome}
            onNavigateDosenList={handleNavigateDosen}
            onNavigateResearchGroup={handleNavigateResearchGroup}
          />
        ) : route.page === 'research-list' ? (
          <ResearchDirectoryPage
            onNavigateHome={handleNavigateHome}
            onSelectResearchGroup={handleSelectResearchGroup}
            onSelectDosen={handleSelectDosen}
          />
        ) : route.page === 'research-detail' ? (
          <ResearchGroupPage
            group={route.group}
            onNavigateHome={handleNavigateHome}
            onNavigateResearchList={handleNavigateResearchList}
            onSelectDosen={handleSelectDosen}
          />
        ) : (
          <SainsInformasiPage onBackToHome={handleNavigateHome} />
        )}
      </main>

      {/* Academic Service / Information Modal */}
      <AnimatePresence>
        {selectedDetailItem && (
          <AcademicModal
            item={selectedDetailItem}
            onClose={() => setSelectedDetailItem(null)}
          />
        )}
      </AnimatePresence>

      {/* Institutional Footer */}
      <Footer
        onSelectNavItem={handleSelectNavItem}
        onNavigateHome={handleNavigateHome}
        onNavigateDosen={handleNavigateDosen}
        onNavigateResearch={handleNavigateResearchList}
        onNavigateSainsInformasi={handleNavigateSainsInformasi}
      />

      {/* Vercel Web Analytics & Speed Insights */}
      <Analytics />
      <SpeedInsights />
    </div>
  );
}

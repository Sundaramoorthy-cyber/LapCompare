import { useEffect, useMemo, useState } from 'react';
import { laptops as rawLaptops } from './data/laptops.js';
import { DEFAULT_PROFILE_ID, PROFILES } from './data/profiles.js';
import { buildVerdict, scoreLaptop } from './utils/scoring.js';
import { filterAndSortLaptops, INITIAL_FILTERS } from './utils/filters.js';
import {
  loadRecentComparisons,
  loadSavedTheme,
  loadWishlist,
  saveRecentComparisons,
  saveTheme,
  saveWishlist,
} from './utils/storage.js';
import { decodeShareHash, encodeShareHash } from './utils/urlHash.js';

import { Header } from './components/Header.jsx';
import { ProfilePicker } from './components/ProfilePicker.jsx';
import { VerdictCard } from './components/VerdictCard.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { LaptopCatalog } from './components/LaptopCatalog.jsx';
import { HeadToHeadForm } from './components/HeadToHeadForm.jsx';
import { LinkLookup } from './components/LinkLookup.jsx';
import { CompareTray } from './components/CompareTray.jsx';
import { ComparisonView } from './components/ComparisonView.jsx';
import { SavedPanel } from './components/SavedPanel.jsx';
import { ChatAssistant } from './components/ChatAssistant.jsx';
import { Footer } from './components/Footer.jsx';

function getInitialTheme() {
  const saved = loadSavedTheme();
  if (saved) return saved;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function App() {
  const validLaptopIds = useMemo(() => rawLaptops.map((l) => l.id), []);
  const validProfileIds = useMemo(() => PROFILES.map((p) => p.id), []);
  const brands = useMemo(
    () => Array.from(new Set(rawLaptops.map((l) => l.brand))).sort(),
    []
  );

  const initialHash = useMemo(
    () => decodeShareHash(window.location.hash, validLaptopIds, validProfileIds),
    [validLaptopIds, validProfileIds]
  );

  const [theme, setTheme] = useState(getInitialTheme);
  const [activeProfileId, setActiveProfileId] = useState(
    initialHash.profileId || DEFAULT_PROFILE_ID
  );
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customWeights, setCustomWeights] = useState(() => ({
    ...PROFILES.find((p) => p.id === (initialHash.profileId || DEFAULT_PROFILE_ID)).weights,
  }));

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [compareIds, setCompareIds] = useState(initialHash.compareIds);
  const [showComparison, setShowComparison] = useState(initialHash.compareIds.length >= 2);
  const [wishlistIds, setWishlistIds] = useState(loadWishlist);
  const [recentEntries, setRecentEntries] = useState(loadRecentComparisons);
  const [savedOpen, setSavedOpen] = useState(false);

  // Sync theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Keep URL hash updated with active profile & compared laptops
  useEffect(() => {
    const nextHash = encodeShareHash(activeProfileId, compareIds);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [activeProfileId, compareIds]);

  const activeProfile = useMemo(
    () => PROFILES.find((p) => p.id === activeProfileId) || PROFILES[0],
    [activeProfileId]
  );

  const activeWeights = isCustomMode ? customWeights : activeProfile.weights;
  const activeProfileLabel = isCustomMode ? 'custom' : activeProfile.label;

  const scoredLaptops = useMemo(() => {
    return rawLaptops.map((laptop) => {
      const { matchScore, valueScore, normalized } = scoreLaptop(laptop, activeWeights);
      return {
        ...laptop,
        matchScore,
        valueScore,
        normalized,
        weightsUsed: activeWeights,
      };
    });
  }, [activeWeights]);

  const filteredLaptops = useMemo(
    () => filterAndSortLaptops(scoredLaptops, filters),
    [scoredLaptops, filters]
  );

  const bestMatchForVerdict = useMemo(() => {
    return [...filteredLaptops].sort(
      (a, b) => b.matchScore - a.matchScore || a.price - b.price
    );
  }, [filteredLaptops]);

  const verdict = useMemo(
    () => buildVerdict(bestMatchForVerdict, activeProfileLabel),
    [bestMatchForVerdict, activeProfileLabel]
  );

  const comparedLaptops = useMemo(
    () =>
      compareIds
        .map((id) => scoredLaptops.find((l) => l.id === id))
        .filter(Boolean),
    [compareIds, scoredLaptops]
  );

  const wishlistLaptops = useMemo(
    () =>
      wishlistIds
        .map((id) => scoredLaptops.find((l) => l.id === id))
        .filter(Boolean),
    [wishlistIds, scoredLaptops]
  );

  function handleToggleTheme() {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      saveTheme(next);
      return next;
    });
  }

  function handleSelectProfile(profileId) {
    setIsCustomMode(false);
    setActiveProfileId(profileId);
    const chosen = PROFILES.find((p) => p.id === profileId);
    if (chosen) setCustomWeights({ ...chosen.weights });
  }

  function handleChangeCustomWeight(key, value) {
    setIsCustomMode(true);
    setCustomWeights((prev) => ({ ...prev, [key]: value }));
  }

  function handleChangeFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
  }

  function recordRecentComparison(ids) {
    if (ids.length < 2) return;
    setRecentEntries((prev) => {
      const key = ids.join(',');
      const filtered = prev.filter((item) => item.ids.join(',') !== key);
      const next = [
        {
          ids,
          profileLabel: activeProfileLabel,
          timestamp: Date.now(),
        },
        ...filtered,
      ].slice(0, 5);
      saveRecentComparisons(next);
      return next;
    });
  }

  function handleToggleCompare(id) {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((item) => item !== id);
        if (next.length < 2) setShowComparison(false);
        return next;
      }
      if (prev.length >= 3) return prev;
      const next = [...prev, id];
      if (next.length >= 2) recordRecentComparison(next);
      return next;
    });
  }

  function handleComparePair(pairIds) {
    setCompareIds(pairIds);
    setShowComparison(true);
    recordRecentComparison(pairIds);
    window.setTimeout(() => {
      document.getElementById('comparison-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }

  function handleOpenComparison() {
    if (compareIds.length < 2) return;
    setShowComparison(true);
    recordRecentComparison(compareIds);
    window.setTimeout(() => {
      document.getElementById('comparison-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }

  function handleToggleWishlist(id) {
    setWishlistIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [id, ...prev];
      saveWishlist(next);
      return next;
    });
  }

  async function handleCopyShareLink() {
    const shareUrl = `${window.location.origin}${window.location.pathname}${encodeShareHash(
      activeProfileId,
      compareIds
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback: URL hash is already updated in the address bar
    }
  }

  return (
    <div id="top" className="app-shell">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        wishlistCount={wishlistIds.length}
        onOpenSaved={() => setSavedOpen(true)}
      />

      <main className="container main-content">
        <ProfilePicker
          activeProfileId={activeProfileId}
          onSelectProfile={handleSelectProfile}
          isCustomMode={isCustomMode}
          onToggleCustomMode={() => setIsCustomMode((prev) => !prev)}
          customWeights={customWeights}
          onChangeCustomWeight={handleChangeCustomWeight}
        />

        <VerdictCard
          verdict={verdict}
          onCompareWinner={handleToggleCompare}
          isWinnerInCompare={verdict ? compareIds.includes(verdict.winner.id) : false}
        />

        <div className="workspace-grid">
          <FilterBar
            filters={filters}
            brands={brands}
            onChangeFilter={handleChangeFilter}
            onResetFilters={handleResetFilters}
            resultCount={filteredLaptops.length}
            totalCount={rawLaptops.length}
          />

          <LaptopCatalog
            laptops={filteredLaptops}
            compareIds={compareIds}
            wishlistIds={wishlistIds}
            onToggleCompare={handleToggleCompare}
            onToggleWishlist={handleToggleWishlist}
            onResetFilters={handleResetFilters}
          />
        </div>

        <HeadToHeadForm laptops={scoredLaptops} onComparePair={handleComparePair} />

        <LinkLookup
          laptops={scoredLaptops}
          compareIds={compareIds}
          wishlistIds={wishlistIds}
          onToggleCompare={handleToggleCompare}
          onToggleWishlist={handleToggleWishlist}
        />

        {(showComparison || comparedLaptops.length >= 2) && (
          <ComparisonView
            laptops={comparedLaptops}
            onRemove={handleToggleCompare}
            onClose={() => setShowComparison(false)}
          />
        )}
      </main>

      <Footer />

      <CompareTray
        selectedLaptops={comparedLaptops}
        onRemove={handleToggleCompare}
        onClear={() => {
          setCompareIds([]);
          setShowComparison(false);
        }}
        onOpenComparison={handleOpenComparison}
        onCopyShareLink={handleCopyShareLink}
      />

      <SavedPanel
        isOpen={savedOpen}
        onClose={() => setSavedOpen(false)}
        wishlistLaptops={wishlistLaptops}
        recentEntries={recentEntries}
        allLaptops={scoredLaptops}
        onToggleWishlist={handleToggleWishlist}
        onAddCompare={handleToggleCompare}
        onLoadRecent={handleComparePair}
      />

      <ChatAssistant
        laptops={scoredLaptops}
        activeProfile={activeProfile}
        compareIds={compareIds}
        onToggleCompare={handleToggleCompare}
        hasTray={comparedLaptops.length > 0}
      />
    </div>
  );
}

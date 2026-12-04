import { useState } from 'react';
import {
  type NormalizedExchange,
  type WrappedStats,
  computeWrappedStats,
  decodeStatsFromUrlParam,
} from './lib/aiParser';
import { getGeminiSoloDemoStats, getMultiAiDemoStats } from './lib/demoData';
import { LandingScreen } from './components/LandingScreen';
import { StoryDeck } from './components/StoryDeck';

interface InitialState {
  view: 'landing' | 'story';
  stats: WrappedStats | null;
  initialSlide: number;
  isSharedView: boolean;
}

function resolveInitialState(): InitialState {
  if (typeof window === 'undefined') {
    return { view: 'landing', stats: null, initialSlide: 0, isSharedView: false };
  }
  const params = new URLSearchParams(window.location.search);
  const sharedParam = params.get('d');
  if (sharedParam) {
    const decoded = decodeStatsFromUrlParam(sharedParam);
    if (decoded && typeof decoded.totalPrompts === 'number') {
      return {
        view: 'story',
        stats: decoded,
        initialSlide: 5,
        isSharedView: true,
      };
    }
  }
  if (params.get('autostart') === '1') {
    return {
      view: 'story',
      stats: getMultiAiDemoStats('@alexbuilds'),
      initialSlide: 0,
      isSharedView: false,
    };
  }
  return { view: 'landing', stats: null, initialSlide: 0, isSharedView: false };
}

export default function App() {
  const initial = resolveInitialState();
  const [view, setView] = useState<'landing' | 'story'>(initial.view);
  const [stats, setStats] = useState<WrappedStats | null>(initial.stats);
  const [initialSlide, setInitialSlide] = useState<number>(initial.initialSlide);
  const [isSharedView, setIsSharedView] = useState<boolean>(initial.isSharedView);
  const [handle, setHandle] = useState<string>('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const clearUrlQuery = () => {
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleGenerateFromExchanges = (exchanges: NormalizedExchange[]) => {
    const computed = computeWrappedStats(exchanges, handle.trim() || '@ai-builder', 2026);
    clearUrlQuery();
    setStats(computed);
    setInitialSlide(0);
    setIsSharedView(false);
    setView('story');
  };

  const handleGenerateFromStats = (computed: WrappedStats) => {
    clearUrlQuery();
    setStats(computed);
    setInitialSlide(0);
    setIsSharedView(false);
    setView('story');
  };

  const handleLaunchMultiDemo = () => {
    clearUrlQuery();
    setStats(getMultiAiDemoStats(handle.trim() || '@alexbuilds'));
    setInitialSlide(0);
    setIsSharedView(false);
    setView('story');
  };

  const handleLaunchSoloDemo = () => {
    clearUrlQuery();
    setStats(getGeminiSoloDemoStats(handle.trim() || '@mayaresearch'));
    setInitialSlide(0);
    setIsSharedView(false);
    setView('story');
  };

  const handleExitToLanding = () => {
    clearUrlQuery();
    setIsSharedView(false);
    setView('landing');
  };

  if (view === 'story' && stats) {
    return (
      <StoryDeck
        stats={stats}
        avatarUrl={avatarUrl}
        initialSlide={initialSlide}
        isSharedView={isSharedView}
        onExit={handleExitToLanding}
        onSwitchMultiDemo={handleLaunchMultiDemo}
        onSwitchSoloDemo={handleLaunchSoloDemo}
      />
    );
  }

  return (
    <LandingScreen
      handle={handle}
      onHandleChange={setHandle}
      avatarUrl={avatarUrl}
      onAvatarChange={setAvatarUrl}
      onGenerateFromExchanges={handleGenerateFromExchanges}
      onGenerateFromStats={handleGenerateFromStats}
      onLaunchMultiDemo={handleLaunchMultiDemo}
      onLaunchSoloDemo={handleLaunchSoloDemo}
    />
  );
}

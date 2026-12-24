/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Code2, Globe2, Palette, Smartphone } from 'lucide-react';
import { auth, signInWithGoogle, signOutParent } from './firebase';
import {
  buildBlueprintPayload,
  deleteCloudUserProgress,
  loadCloudUserProgress,
  mergeLocalAndCloudProgress,
  saveCloudUserProgress,
} from './utils/cloudSync';
import { CHALLENGES, MADAR_PALETTE } from './data/madarData';
import {
  CategoryId,
  ChildProfile,
  GameChallenge,
  MadarProgress,
  ScreenId,
  WorldId,
} from './types/madar';
import {
  createInitialProgress,
  getChallengeById,
  getChallengesByCategory,
  loadProgressFromStorage,
  recordGameCompletion,
  saveProgressToStorage,
} from './utils/gameLogic';
import {
  playCategorySelect,
  playGalaxyChime,
  playMissionLaunch,
  playSoundOn,
  playStageSelect,
  playTap,
  playWorldEnter,
  playWorldExit,
} from './utils/sound';
import { SetupScreen, WelcomeScreen } from './components/screens/OnboardingScreens';
import { GalaxySplashScreen } from './components/screens/GalaxySplashScreen';
import { OfflineIndicator } from './components/OfflineIndicator';

const FlutterCodePanel = lazy(() =>
  import('./components/FlutterCodePanel').then((m) => ({ default: m.FlutterCodePanel }))
);
const HomeWorldsScreen = lazy(() =>
  import('./components/screens/HomeAndWorldScreens').then((m) => ({ default: m.HomeWorldsScreen }))
);
const WorldHubScreen = lazy(() =>
  import('./components/screens/HomeAndWorldScreens').then((m) => ({ default: m.WorldHubScreen }))
);
const CategoriesScreen = lazy(() =>
  import('./components/screens/HomeAndWorldScreens').then((m) => ({ default: m.CategoriesScreen }))
);
const StageMapScreen = lazy(() =>
  import('./components/screens/StageMapScreen').then((m) => ({ default: m.StageMapScreen }))
);
const GamePlayScreen = lazy(() =>
  import('./components/screens/GamePlayScreen').then((m) => ({ default: m.GamePlayScreen }))
);
const RewardsScreen = lazy(() =>
  import('./components/screens/RewardsAndProfileScreens').then((m) => ({ default: m.RewardsScreen }))
);
const ProfileScreen = lazy(() =>
  import('./components/screens/RewardsAndProfileScreens').then((m) => ({ default: m.ProfileScreen }))
);

const DEFAULT_FLUTTER_FILE_PATH = 'lib/main.dart';
const FLUTTER_FILES_COUNT = 9;

const QUICK_JUMP_ITEMS: Array<{ id: ScreenId; label: string; gameId?: string; cat?: CategoryId }> = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'setup', label: 'Child Setup' },
  { id: 'home', label: 'Planets Map' },
  { id: 'world', label: 'Planet Hub' },
  { id: 'categories', label: 'Categories' },
  { id: 'stages', label: 'Stage Map' },
  { id: 'game', label: 'Trace ج', gameId: 'letter-jeem-trace', cat: 'letters' },
  { id: 'game', label: 'Trace 100', gameId: 'number-100-trace', cat: 'numbers' },
  { id: 'game', label: 'Math 2+3', gameId: 'number-add-2-3', cat: 'addition' },
  { id: 'game', label: 'Shadow Puzzle', gameId: 'animal-lion-shadow', cat: 'animals' },
  { id: 'game', label: 'Memory Match', gameId: 'memory-stage-1', cat: 'memory' },
  { id: 'game', label: 'Color Match', gameId: 'color-stage-1', cat: 'colors' },
  { id: 'rewards', label: 'Rewards' },
  { id: 'profile', label: 'Profile' },
];

const ScreenSuspenseFallback: React.FC = () => (
  <div className="flex flex-1 items-center justify-center bg-[#0D0A6E]">
    <div
      className="w-10 h-10 rounded-full border-4 border-white/25 border-t-[#EE56CB] animate-spin"
      aria-label="Loading"
    />
  </div>
);

const PanelSuspenseFallback: React.FC = () => (
  <div className="flex h-full items-center justify-center bg-white rounded-2xl border border-slate-200">
    <div
      className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-[#0D0A6E] animate-spin"
      aria-label="Loading"
    />
  </div>
);

export default function App() {
  const initialProgressRef = useRef<MadarProgress | null>(null);
  if (initialProgressRef.current === null) {
    initialProgressRef.current = loadProgressFromStorage();
  }

  const [progress, setProgress] = useState<MadarProgress>(() => initialProgressRef.current!);

  const [screen, setScreen] = useState<ScreenId>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'home';
    }
    return initialProgressRef.current?.profile?.parentEmail ? 'home' : 'welcome';
  });

  const [activeWorld, setActiveWorld] = useState<WorldId>('games');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('letters');
  const [activeGameId, setActiveGameId] = useState<string>('letter-jeem-trace');
  const [inspectorTab, setInspectorTab] = useState<'overview' | 'flutter'>('overview');
  const [activeFlutterFile, setActiveFlutterFile] = useState<string>(DEFAULT_FLUTTER_FILE_PATH);
  const [splashKey, setSplashKey] = useState<number>(0);
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('splash') === '1') return true;
      if (params.get('autostart') === '1') return false;
    }
    return true;
  });

  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authUser, setAuthUser] = useState<{
    uid: string;
    email: string | null;
    displayName: string | null;
  } | null>(null);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const hasCloudDocRef = useRef(false);
  const lastSyncedHashRef = useRef<string>('');
  const authModeRef = useRef<'login' | 'signup'>('login');
  const progressRef = useRef(progress);
  progressRef.current = progress;
  authModeRef.current = authMode;

  useEffect(() => {
    saveProgressToStorage(progress);
  }, [progress]);

  // Auth Readiness Gate + One-Time Cloud Merge on Sign-In
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAuthUser(null);
        hasCloudDocRef.current = false;
        lastSyncedHashRef.current = '';
        setAuthReady(true);
        return;
      }

      const nextUser = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      };
      setAuthUser(nextUser);
      setAuthReady(true);

      try {
        setIsSyncingCloud(true);
        const cloudDoc = await loadCloudUserProgress(user.uid);
        hasCloudDocRef.current = Boolean(cloudDoc);
        const merged = mergeLocalAndCloudProgress(
          progressRef.current,
          cloudDoc,
          user.email,
          user.displayName
        );
        const mergedHash = JSON.stringify(buildBlueprintPayload(user.uid, merged));
        const cloudHash = cloudDoc
          ? JSON.stringify({
              ownerId: user.uid,
              childName: cloudDoc.childName ?? '',
              childAge: cloudDoc.childAge ?? 5,
              childAvatar: cloudDoc.childAvatar ?? 'boy',
              totalStars: cloudDoc.totalStars ?? 0,
              streakDays: cloudDoc.streakDays ?? 1,
              completedGameIds: cloudDoc.completedGameIds ?? [],
              categoryCompleted: cloudDoc.categoryCompleted ?? merged.categoryCompleted,
              soundEnabled: cloudDoc.soundEnabled ?? true,
              language: cloudDoc.language ?? 'ar',
            })
          : '';

        setProgress(merged);
        if (!cloudDoc || mergedHash !== cloudHash) {
          await saveCloudUserProgress(user.uid, merged, hasCloudDocRef.current);
          hasCloudDocRef.current = true;
        }
        lastSyncedHashRef.current = mergedHash;
      } catch (err) {
        console.error('Cloud sync merge failed:', err);
      } finally {
        setIsSyncingCloud(false);
      }
    });
    return unsubscribe;
  }, []);

  // Debounced Cloud Write (skips no-ops and waits >= 1200ms to protect Firestore quota)
  useEffect(() => {
    if (!authReady || !authUser || !progress.profile) return;
    const payloadHash = JSON.stringify(buildBlueprintPayload(authUser.uid, progress));
    if (payloadHash === lastSyncedHashRef.current) return;

    const timer = window.setTimeout(async () => {
      try {
        setIsSyncingCloud(true);
        await saveCloudUserProgress(authUser.uid, progress, hasCloudDocRef.current);
        hasCloudDocRef.current = true;
        lastSyncedHashRef.current = payloadHash;
      } catch (err) {
        console.error('Cloud progress sync failed:', err);
      } finally {
        setIsSyncingCloud(false);
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [authReady, authUser, progress]);

  const categoryChallenges = useMemo(
    () => getChallengesByCategory(activeCategory),
    [activeCategory]
  );

  const activeChallenge: GameChallenge = useMemo(() => {
    return (
      getChallengeById(activeGameId) ??
      categoryChallenges[0] ??
      CHALLENGES[0]
    );
  }, [activeGameId, categoryChallenges]);

  const activeChallengeIndex = useMemo(
    () => Math.max(0, categoryChallenges.findIndex((c) => c.id === activeChallenge.id)),
    [categoryChallenges, activeChallenge.id]
  );

  const navigate = useCallback((target: ScreenId) => {
    playTap(progressRef.current.soundEnabled);
    setScreen(target);
  }, []);

  const openCategory = useCallback((catId: CategoryId) => {
    playCategorySelect(catId, progressRef.current.soundEnabled);
    setActiveCategory(catId);
    setScreen('stages');
  }, []);

  const handleWorldActivity = useCallback((
    gameId: string,
    category: CategoryId,
    targetView?: 'stages' | 'game'
  ) => {
    playCategorySelect(category, progressRef.current.soundEnabled);
    setActiveCategory(category);
    if (targetView === 'stages') {
      setScreen('stages');
    } else {
      setActiveGameId(gameId);
      setScreen('game');
    }
  }, []);

  const startSpecificGame = useCallback((gameId: string, category: CategoryId, fromMission = false) => {
    const soundOn = progressRef.current.soundEnabled;
    if (fromMission) {
      playMissionLaunch(category, soundOn);
    } else {
      const idx = Math.max(0, getChallengesByCategory(category).findIndex((c) => c.id === gameId));
      playStageSelect(idx, category, soundOn);
    }
    setActiveCategory(category);
    setActiveGameId(gameId);
    setScreen('game');
  }, []);

  const handleCompleteProfile = useCallback((profile: ChildProfile) => {
    playTap(progressRef.current.soundEnabled);
    setProgress((prev) => ({ ...prev, profile }));
    setScreen('home');
  }, []);

  const handleLoginSuccess = useCallback((user: {
    uid: string;
    email: string | null;
    displayName: string | null;
  }) => {
    playTap(progressRef.current.soundEnabled);
    const shouldSetupChild = authModeRef.current === 'signup' && !hasCloudDocRef.current;
    setProgress((prev) => ({
      ...prev,
      profile: prev.profile
        ? { ...prev.profile, parentEmail: user.email ?? prev.profile.parentEmail }
        : {
            name:
              user.displayName?.trim().slice(0, 24) ||
              (prev.language === 'ar' ? 'صديق مجرة' : 'Majarra Kid'),
            age: 5,
            avatar: 'boy',
            parentEmail: user.email ?? undefined,
          },
    }));
    setScreen(shouldSetupChild ? 'setup' : 'home');
  }, []);

  const handleProfileGoogleSignIn = useCallback(async () => {
    const user = await signInWithGoogle();
    playTap(progressRef.current.soundEnabled);
    setProgress((prev) => ({
      ...prev,
      profile: prev.profile
        ? { ...prev.profile, parentEmail: user.email ?? prev.profile.parentEmail }
        : {
            name:
              user.displayName?.trim().slice(0, 24) ||
              (prev.language === 'ar' ? 'صديق مجرة' : 'Majarra Kid'),
            age: 5,
            avatar: 'boy',
            parentEmail: user.email ?? undefined,
          },
    }));
  }, []);

  const handleSignOut = useCallback(async () => {
    playTap(progressRef.current.soundEnabled);
    await signOutParent();
    setProgress((prev) => ({
      ...createInitialProgress(),
      language: prev.language,
      soundEnabled: prev.soundEnabled,
    }));
    setScreen('welcome');
  }, []);

  const handleCompleteGame = useCallback((challenge: GameChallenge) => {
    let awarded = 0;
    let unlocked = [] as ReturnType<typeof recordGameCompletion>['newlyUnlocked'];
    setProgress((prev) => {
      const outcome = recordGameCompletion(prev, challenge);
      awarded = outcome.starsAwarded;
      unlocked = outcome.newlyUnlocked;
      return outcome.next;
    });
    return { starsAwarded: awarded || challenge.starsReward, newlyUnlocked: unlocked };
  }, []);

  const handleNextGame = useCallback(() => {
    playTap(progressRef.current.soundEnabled);
    if (activeChallengeIndex + 1 < categoryChallenges.length) {
      setActiveGameId(categoryChallenges[activeChallengeIndex + 1].id);
    } else {
      setScreen('rewards');
    }
  }, [activeChallengeIndex, categoryChallenges]);

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => {
      const nextEnabled = !prev.soundEnabled;
      if (nextEnabled) playSoundOn();
      return { ...prev, soundEnabled: nextEnabled };
    });
  }, []);

  const handleToggleLanguage = useCallback(() => {
    setProgress((prev) => ({ ...prev, language: prev.language === 'ar' ? 'en' : 'ar' }));
  }, []);

  const handleResetProgress = useCallback(() => {
    const uid = authUser?.uid;
    if (uid && hasCloudDocRef.current) {
      hasCloudDocRef.current = false;
      lastSyncedHashRef.current = '';
      void deleteCloudUserProgress(uid).catch((err) => {
        console.error('Failed to delete cloud progress on reset:', err);
      });
    }
    setProgress((prev) => ({
      ...createInitialProgress(),
      language: prev.language,
      soundEnabled: prev.soundEnabled,
    }));
    setScreen('welcome');
  }, [authUser?.uid]);

  const isAr = progress.language === 'ar';

  const renderAppScreen = () => {
    switch (screen) {
      case 'welcome':
        return (
          <WelcomeScreen
            language={progress.language}
            mode={authMode}
            onSwitchMode={setAuthMode}
            onToggleLanguage={handleToggleLanguage}
            onSuccess={handleLoginSuccess}
          />
        );
      case 'setup':
        return (
          <SetupScreen
            language={progress.language}
            initialProfile={progress.profile}
            onBack={() => navigate(progress.profile ? 'profile' : 'welcome')}
            onComplete={handleCompleteProfile}
          />
        );
      case 'home':
        return (
          <HomeWorldsScreen
            progress={progress}
            onSelectWorld={(world) => {
              playWorldEnter(world, progress.soundEnabled);
              setActiveWorld(world);
              setScreen('world');
            }}
            onNavigate={navigate}
            onToggleSound={handleToggleSound}
          />
        );
      case 'world':
        return (
          <WorldHubScreen
            world={activeWorld}
            progress={progress}
            onBack={() => {
              playWorldExit(activeWorld, progress.soundEnabled);
              setScreen('home');
            }}
            onStartActivity={handleWorldActivity}
            onNavigate={navigate}
          />
        );
      case 'categories':
        return (
          <CategoriesScreen
            progress={progress}
            onSelectCategory={openCategory}
            onNavigate={navigate}
          />
        );
      case 'stages':
        return (
          <StageMapScreen
            categoryId={activeCategory}
            progress={progress}
            onBack={() => navigate('categories')}
            onSelectStage={startSpecificGame}
            onNavigate={navigate}
          />
        );
      case 'game':
        return (
          <GamePlayScreen
            challenge={activeChallenge}
            challengeIndex={activeChallengeIndex}
            totalInCategory={categoryChallenges.length}
            language={progress.language}
            soundEnabled={progress.soundEnabled}
            onBack={() => navigate('stages')}
            onComplete={handleCompleteGame}
            onNext={handleNextGame}
            onOpenStages={() => navigate('stages')}
          />
        );
      case 'rewards':
        return (
          <RewardsScreen
            progress={progress}
            onStartMission={(gameId, category) => startSpecificGame(gameId, category, true)}
            onNavigate={navigate}
          />
        );
      case 'profile':
        return (
          <ProfileScreen
            progress={progress}
            authUser={authUser}
            isSyncingCloud={isSyncingCloud}
            onGoogleSignIn={handleProfileGoogleSignIn}
            onSignOut={handleSignOut}
            onNavigate={navigate}
            onEditProfile={() => navigate('setup')}
            onToggleSound={handleToggleSound}
            onToggleLanguage={handleToggleLanguage}
            onResetProgress={handleResetProgress}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#070B78] flex items-center justify-center p-0 lg:py-6 lg:px-4">
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        data-testid="madar-phone-stage"
        className="w-full h-[100dvh] lg:h-[780px] lg:w-[410px] lg:rounded-[40px] lg:border-[10px] lg:border-[#0D0A6E] lg:shadow-[0_24px_60px_rgba(13,10,110,0.35)] bg-white flex flex-col overflow-hidden relative"
      >
        <Suspense fallback={<ScreenSuspenseFallback />}>
          {renderAppScreen()}
        </Suspense>
        {showSplash && (
          <GalaxySplashScreen
            key={splashKey}
            language={progress.language}
            onFinish={() => {
              playGalaxyChime(progress.soundEnabled);
              setShowSplash(false);
            }}
          />
        )}
        <OfflineIndicator language={progress.language} />
      </div>
    </div>
  );
}

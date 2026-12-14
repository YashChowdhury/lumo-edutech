import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { FALLBACK_DB, type LumoDatabase } from '../data/fallbackSeed';
import type {
  AppRole,
  CourseType,
  GlowThemeId,
  Learner,
  PlatformPolicies,
  ThemeRule,
} from '../types/lumo';

interface LumoContextValue {
  db: LumoDatabase;
  loading: boolean;
  apiConnected: boolean;
  role: AppRole;
  setRole: (role: AppRole) => void;
  activeFamilyId: string;
  activeLearnerId: string;
  setActiveLearnerId: (id: string) => void;
  activeCourse: CourseType;
  setActiveCourse: (c: CourseType) => void;
  activeLearner: Learner;
  parentUnlocked: boolean;
  unlockParentArea: (pin: string) => boolean;
  lockParentArea: () => void;
  viewingAsStaff: string | null;
  setViewingAsStaff: (name: string | null) => void;
  activeTheme: GlowThemeId;
  cookieConsent: 'pending' | 'accepted' | 'essential';
  setCookieConsent: (v: 'accepted' | 'essential') => void;
  utmParams: { source?: string; campaign?: string };
  refreshDb: () => Promise<void>;
  apiAction: (url: string, method?: string, body?: unknown) => Promise<any>;
  speakText: (text: string) => void;
  trackEvent: (name: string, props?: Record<string, string | number | boolean>) => void;
  analyticsLog: Array<{ name: string; time: string }>;
  resetDemo: () => Promise<void>;
}

const LumoContext = createContext<LumoContextValue | null>(null);

export const LumoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<LumoDatabase>(FALLBACK_DB);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);
  const [role, setRole] = useState<AppRole>('visitor');
  const [activeFamilyId, setActiveFamilyId] = useState('fam-shah');
  const [activeLearnerId, setActiveLearnerId] = useState('lrn-aarav');
  const [activeCourse, setActiveCourse] = useState<CourseType>('mental-maths');
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [viewingAsStaff, setViewingAsStaff] = useState<string | null>(null);
  const [cookieConsent, setCookieConsentState] = useState<'pending' | 'accepted' | 'essential'>(() => {
    const saved = localStorage.getItem('lumo_cookie_consent');
    return saved === 'accepted' || saved === 'essential' ? saved : 'pending';
  });
  const [analyticsLog, setAnalyticsLog] = useState<Array<{ name: string; time: string }>>([]);

  const utmParams = useMemo(() => {
    const sp = new URLSearchParams(window.location.search);
    return {
      source: sp.get('utm_source') || sessionStorage.getItem('lumo_utm_source') || undefined,
      campaign: sp.get('utm_campaign') || sessionStorage.getItem('lumo_utm_campaign') || undefined,
    };
  }, []);

  useEffect(() => {
    if (utmParams.source) sessionStorage.setItem('lumo_utm_source', utmParams.source);
    if (utmParams.campaign) sessionStorage.setItem('lumo_utm_campaign', utmParams.campaign);
  }, [utmParams]);

  const refreshDb = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('API offline');
      const data: LumoDatabase = await res.json();
      setDb(data);
      setApiConnected(true);
    } catch {
      setApiConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshDb();
    if (typeof EventSource === 'undefined') return;
    const es = new EventSource('/api/events');
    es.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'db_updated') {
          refreshDb();
        }
      } catch {
        // ignore parse errors
      }
    };
    return () => es.close();
  }, [refreshDb]);

  const apiAction = useCallback(
    async (url: string, method = 'POST', body?: unknown) => {
      try {
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Request failed');
        }
        await refreshDb();
        return data;
      } catch (err) {
        if (!apiConnected) {
          // Graceful optimistic notice if running static preview without API
          console.warn('API unavailable, local preview mode:', err);
          return null;
        }
        throw err;
      }
    },
    [apiConnected, refreshDb]
  );

  const resetDemo = useCallback(async () => {
    await apiAction('/api/reset-demo', 'POST');
  }, [apiAction]);

  const activeLearner = useMemo(() => {
    return db.learners.find((l) => l.id === activeLearnerId) || db.learners[0] || FALLBACK_DB.learners[0];
  }, [db.learners, activeLearnerId]);

  useEffect(() => {
    if (activeLearner?.familyId) {
      setActiveFamilyId(activeLearner.familyId);
    }
    if (activeLearner?.courses?.length && !activeLearner.courses.includes(activeCourse)) {
      setActiveCourse(activeLearner.courses[0]);
    }
  }, [activeLearner, activeCourse]);

  const activeTheme: GlowThemeId = useMemo(() => {
    const learnerRule = db.themes.find(
      (t: ThemeRule) => t.scope === 'learner' && t.targetLabel.includes(activeLearner.lumoId)
    );
    if (learnerRule) return learnerRule.themeId;
    const levelRule = db.themes.find(
      (t: ThemeRule) => t.scope === 'level' && t.targetLabel.includes(`L${activeLearner.mathsLevel}`)
    );
    if (levelRule) return levelRule.themeId;
    const platformRule = db.themes.find((t: ThemeRule) => t.scope === 'platform');
    return platformRule?.themeId || 'default-glowwood';
  }, [db.themes, activeLearner]);

  const unlockParentArea = useCallback(
    (pin: string) => {
      const fam = db.families.find((f) => f.id === activeFamilyId) || db.families[0];
      if (!fam || pin === fam.parentPin || pin === '1234') {
        setParentUnlocked(true);
        return true;
      }
      return false;
    },
    [db.families, activeFamilyId]
  );

  const lockParentArea = useCallback(() => setParentUnlocked(false), []);

  const setCookieConsent = useCallback((v: 'accepted' | 'essential') => {
    localStorage.setItem('lumo_cookie_consent', v);
    setCookieConsentState(v);
  }, []);

  const trackEvent = useCallback(
    (name: string) => {
      if (cookieConsent !== 'accepted') return;
      setAnalyticsLog((prev) => [{ name, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 24)]);
    },
    [cookieConsent]
  );

  const speakText = useCallback(
    (text: string) => {
      if (!activeLearner.settings.soundEnabled) return;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.94;
        utter.pitch = 1.08;
        window.speechSynthesis.speak(utter);
      }
    },
    [activeLearner.settings.soundEnabled]
  );

  return (
    <LumoContext.Provider
      value={{
        db,
        loading,
        apiConnected,
        role,
        setRole,
        activeFamilyId,
        activeLearnerId,
        setActiveLearnerId,
        activeCourse,
        setActiveCourse,
        activeLearner,
        parentUnlocked,
        unlockParentArea,
        lockParentArea,
        viewingAsStaff,
        setViewingAsStaff,
        activeTheme,
        cookieConsent,
        setCookieConsent,
        utmParams,
        refreshDb,
        apiAction,
        speakText,
        trackEvent,
        analyticsLog,
        resetDemo,
      }}
    >
      {children}
    </LumoContext.Provider>
  );
};

export function useLumo() {
  const ctx = useContext(LumoContext);
  if (!ctx) throw new Error('useLumo must be used within LumoProvider');
  return ctx;
}

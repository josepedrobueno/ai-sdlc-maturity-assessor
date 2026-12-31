"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { QUESTIONS } from "@/lib/questions";
import { DEFAULT_TEAM_SIZE } from "@/lib/roi";
import {
  clearAssessment,
  EMPTY_ASSESSMENT,
  getBrowserStorage,
  loadAssessment,
  saveAssessment,
} from "@/lib/storage";
import type {
  Answers,
  PartialAnswers,
  ScoreValue,
  SharedState,
  StoredAssessment,
} from "@/lib/types";
import { decodeSharedState } from "@/lib/url-state";

interface AppStateValue {
  ready: boolean;
  local: StoredAssessment;
  shared: SharedState | null;
  shareError: string | null;
  viewingShared: boolean;
  setAnswer: (questionId: string, value: ScoreValue) => void;
  setStep: (step: number) => void;
  setTeamSize: (teamSize: number) => void;
  completeAssessment: () => boolean;
  resetAssessment: () => void;
  editSharedCopy: () => void;
  completedAnswers: Answers | null;
  activeTeamSize: number;
  isSample: boolean;
}

const AppStateContext = createContext<AppStateValue | null>(null);

function isComplete(answers: PartialAnswers): answers is Answers {
  return QUESTIONS.every((question) => {
    const value = answers[question.id];
    return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
  });
}

function readHashState(): { shared: SharedState | null; error: string | null } {
  if (typeof window === "undefined") {
    return { shared: null, error: null };
  }
  const hash = window.location.hash;
  if (!hash || hash === "#" || hash === "#main") {
    return { shared: null, error: null };
  }
  const decoded = decodeSharedState(hash);
  if (!decoded.ok) {
    return { shared: null, error: decoded.error };
  }
  return { shared: decoded.state, error: null };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [local, setLocal] = useState<StoredAssessment>({
    ...EMPTY_ASSESSMENT,
    answers: {},
  });
  const [shared, setShared] = useState<SharedState | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const storage = getBrowserStorage();
    // Hydrate from browser storage after mount so the static HTML stays generic.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocal(loadAssessment(storage));
    setReady(true);
  }, []);

  useEffect(() => {
    const syncHash = () => {
      const next = readHashState();
      setShared(next.shared);
      setShareError(next.error);
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);

    // Next.js client navigation can change only the hash through history.pushState,
    // which does not fire hashchange. Re-read the fragment after those updates.
    const originalPush = history.pushState.bind(history);
    const originalReplace = history.replaceState.bind(history);
    history.pushState = (...args) => {
      originalPush(...args);
      syncHash();
    };
    history.replaceState = (...args) => {
      originalReplace(...args);
      syncHash();
    };

    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
      history.pushState = originalPush;
      history.replaceState = originalReplace;
    };
  }, [pathname]);

  const persist = useCallback((next: StoredAssessment) => {
    setLocal(next);
    saveAssessment(getBrowserStorage(), next);
  }, []);

  const setAnswer = useCallback(
    (questionId: string, value: ScoreValue) => {
      persist({
        ...local,
        answers: { ...local.answers, [questionId]: value },
        completed: false,
      });
    },
    [local, persist],
  );

  const setStep = useCallback(
    (step: number) => {
      persist({ ...local, step });
    },
    [local, persist],
  );

  const setTeamSize = useCallback(
    (teamSize: number) => {
      if (shared) {
        const next = { ...shared, teamSize };
        setShared(next);
        const params = new URLSearchParams(window.location.hash.slice(1));
        params.set("t", String(teamSize));
        window.history.replaceState(null, "", `#${params.toString()}`);
        return;
      }
      persist({ ...local, teamSize });
    },
    [local, persist, shared],
  );

  const completeAssessment = useCallback(() => {
    if (!isComplete(local.answers)) {
      return false;
    }
    persist({ ...local, completed: true, step: 5 });
    return true;
  }, [local, persist]);

  const resetAssessment = useCallback(() => {
    clearAssessment(getBrowserStorage());
    setLocal({ ...EMPTY_ASSESSMENT, answers: {} });
    setShared(null);
    setShareError(null);
  }, []);

  const editSharedCopy = useCallback(() => {
    if (!shared) {
      return;
    }
    persist({
      version: 1,
      step: 0,
      answers: { ...shared.answers },
      teamSize: shared.teamSize,
      completed: true,
    });
    setShared(null);
    setShareError(null);
  }, [persist, shared]);

  const viewingShared = Boolean(shared);
  const completedAnswers = viewingShared
    ? shared?.answers ?? null
    : local.completed && isComplete(local.answers)
      ? local.answers
      : null;
  const activeTeamSize = viewingShared
    ? (shared?.teamSize ?? DEFAULT_TEAM_SIZE)
    : local.teamSize;
  const isSample = Boolean(shared?.sample);

  const value = useMemo<AppStateValue>(
    () => ({
      ready,
      local,
      shared,
      shareError,
      viewingShared,
      setAnswer,
      setStep,
      setTeamSize,
      completeAssessment,
      resetAssessment,
      editSharedCopy,
      completedAnswers,
      activeTeamSize,
      isSample,
    }),
    [
      ready,
      local,
      shared,
      shareError,
      viewingShared,
      setAnswer,
      setStep,
      setTeamSize,
      completeAssessment,
      resetAssessment,
      editSharedCopy,
      completedAnswers,
      activeTeamSize,
      isSample,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return value;
}

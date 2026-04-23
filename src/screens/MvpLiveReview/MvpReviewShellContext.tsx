import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type MvpReviewShellContextValue = {
  sessionProjectTitle: string | null;
  setSessionProjectTitle: (title: string | null) => void;
};

const MvpReviewShellContext = createContext<MvpReviewShellContextValue | null>(
  null,
);

export function MvpReviewShellProvider({ children }: { children: ReactNode }) {
  const [sessionProjectTitle, setSessionProjectTitleState] = useState<
    string | null
  >(null);

  const setSessionProjectTitle = useCallback((title: string | null) => {
    setSessionProjectTitleState(title);
  }, []);

  const value = useMemo(
    () => ({ sessionProjectTitle, setSessionProjectTitle }),
    [sessionProjectTitle, setSessionProjectTitle],
  );

  return (
    <MvpReviewShellContext.Provider value={value}>
      {children}
    </MvpReviewShellContext.Provider>
  );
}

export function useMvpReviewShell() {
  const ctx = useContext(MvpReviewShellContext);
  if (!ctx) {
    throw new Error("useMvpReviewShell must be used within MvpReviewShellProvider");
  }
  return ctx;
}

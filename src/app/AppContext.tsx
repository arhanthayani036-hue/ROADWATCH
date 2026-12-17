import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { dataService } from '../services';
import type { DemoUser, LoginInput, RegisterInput, UserRole } from '../types/auth';
import type { CivicIssue } from '../types/civic';
import type { MissingPersonCase, SightingReport } from '../types/missing';
import type { AdminAuditEntry } from '../types/audit';

interface AppContextValue {
  user: DemoUser | null;
  loading: boolean;
  issues: CivicIssue[];
  publicMissingCases: MissingPersonCase[];
  allMissingCases: MissingPersonCase[];
  sightings: SightingReport[];
  auditLog: AdminAuditEntry[];
  refreshAll: () => Promise<void>;
  login: (input: LoginInput) => Promise<DemoUser>;
  loginAsPreset: (role: UserRole) => Promise<DemoUser>;
  register: (input: RegisterInput) => Promise<DemoUser>;
  logout: () => void;
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(() => dataService.getCurrentUser());
  const [loading, setLoading] = useState(true);
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [publicMissingCases, setPublicMissingCases] = useState<MissingPersonCase[]>([]);
  const [allMissingCases, setAllMissingCases] = useState<MissingPersonCase[]>([]);
  const [sightings, setSightings] = useState<SightingReport[]>([]);
  const [auditLog, setAuditLog] = useState<AdminAuditEntry[]>([]);

  const refreshAll = useCallback(async () => {
    const [iss, pubMissing, allMissing, sig, aud] = await Promise.all([
      dataService.listIssues(),
      dataService.listPublicMissingCases(),
      dataService.listAllMissingCases(),
      dataService.listAllSightings(),
      dataService.listAuditLog(),
    ]);
    setIssues(iss);
    setPublicMissingCases(pubMissing);
    setAllMissingCases(allMissing);
    setSightings(sig);
    setAuditLog(aud);
    setUser(dataService.getCurrentUser());
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const login = useCallback(
    async (input: LoginInput) => {
      const logged = await dataService.login(input);
      setUser(logged);
      await refreshAll();
      return logged;
    },
    [refreshAll]
  );

  const loginAsPreset = useCallback(
    async (role: UserRole) => {
      const logged = await dataService.loginAsPreset(role);
      setUser(logged);
      await refreshAll();
      return logged;
    },
    [refreshAll]
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const created = await dataService.register(input);
      setUser(created);
      await refreshAll();
      return created;
    },
    [refreshAll]
  );

  const logout = useCallback(() => {
    dataService.logout();
    setUser(null);
  }, []);

  const resetDemoData = useCallback(async () => {
    await dataService.resetDemoData();
    await refreshAll();
  }, [refreshAll]);

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        issues,
        publicMissingCases,
        allMissingCases,
        sightings,
        auditLog,
        refreshAll,
        login,
        loginAsPreset,
        register,
        logout,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

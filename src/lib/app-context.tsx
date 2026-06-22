'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

// Types
export interface CustomerData {
  id?: string;
  firstName: string;
  lastName: string;
  dob: string;
  email: string;
  mobile: string;
  pan: string;
  aadhaar: string;
  panFileUrl: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  incomeSource: string;
  salaryRange: string;
  investmentInterests: string[];
  username: string;
  password: string;
  onboardingStep: number;
  onboardingComplete: boolean;
}

export interface AccountData {
  id: string;
  accountNumber: string;
  balance: number;
  accountType: string;
  status: string;
}

export interface TransactionData {
  id: string;
  txnId: string;
  type: string;
  amount: number;
  status: string;
  description: string;
  toAccountId?: string;
  createdAt: string;
}

export type AppView = 
  | 'landing'
  | 'login'
  | 'onboarding'
  | 'dashboard'
  | 'deposit'
  | 'withdraw'
  | 'transfer'
  | 'profile'
  | 'api-docs'
  | 'automation'
  | 'swagger';

interface AppState {
  currentView: AppView;
  onboardingStep: number;
  customer: CustomerData | null;
  account: AccountData | null;
  isLoading: boolean;
  setView: (view: AppView) => void;
  setOnboardingStep: (step: number) => void;
  setCustomer: (customer: CustomerData | null) => void;
  setAccount: (account: AccountData | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [account, setAccount] = useState<AccountData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const setView = useCallback((view: AppView) => {
    setCurrentView(view);
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setIsLoading(loading);
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setAccount(null);
    setOnboardingStep(1);
    setCurrentView('landing');
  }, []);

  return (
    <AppContext.Provider value={{
      currentView,
      onboardingStep,
      customer,
      account,
      isLoading,
      setView,
      setOnboardingStep,
      setCustomer,
      setAccount,
      setLoading,
      logout,
    }}>
      {children}
    </AppContext.Provider>
  );
}

// API helper
export async function apiCall(endpoint: string, method: string = 'POST', body?: unknown) {
  const res = await fetch(`/api${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok && res.status !== 200) {
    throw { status: res.status, ...data };
  }
  return data;
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Member, NavView, PersistedAppData } from '../types';
import {
  executeBooking,
  getActiveBookingCount,
  getWalletSummary,
  type BookingResult,
  type WalletSummary,
} from '../utils/businessLogic';
import { loadAppState, resetAppState, saveAppState } from '../utils/storage';

interface AppStateContextValue {
  state: PersistedAppData;
  activeView: NavView;
  setActiveView: (view: NavView) => void;
  currentMember: Member;
  currentBalance: number;
  walletSummary: WalletSummary;
  activeBookingCount: number;
  setCurrentMemberId: (memberId: string) => void;
  bookSession: (offerId: string, slotId: string, notes?: string) => BookingResult;
  resetDemoData: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedAppData>(() => loadAppState());
  const [activeView, setActiveView] = useState<NavView>('overview');

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const currentMember = useMemo(() => {
    return (
      state.members.find((m) => m.id === state.currentMemberId) ?? state.members[0]
    );
  }, [state.members, state.currentMemberId]);

  const walletSummary = useMemo(
    () => getWalletSummary(currentMember.id, state.transactions),
    [currentMember.id, state.transactions],
  );

  const activeBookingCount = useMemo(
    () => getActiveBookingCount(currentMember.id, state.bookings),
    [currentMember.id, state.bookings],
  );

  const setCurrentMemberId = useCallback((memberId: string) => {
    setState((prev) => {
      if (!prev.members.some((m) => m.id === memberId)) {
        return prev;
      }
      return {
        ...prev,
        currentMemberId: memberId,
      };
    });
  }, []);

  const bookSession = useCallback(
    (offerId: string, slotId: string, notes?: string): BookingResult => {
      const result = executeBooking(state, {
        offerId,
        slotId,
        learnerId: currentMember.id,
        notes,
      });

      if (result.ok) {
        saveAppState(result.nextState);
        setState(result.nextState);
      }

      return result;
    },
    [state, currentMember.id],
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetAppState();
    setState(fresh);
  }, []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      state,
      activeView,
      setActiveView,
      currentMember,
      currentBalance: walletSummary.balance,
      walletSummary,
      activeBookingCount,
      setCurrentMemberId,
      bookSession,
      resetDemoData,
    }),
    [
      state,
      activeView,
      currentMember,
      walletSummary,
      activeBookingCount,
      setCurrentMemberId,
      bookSession,
      resetDemoData,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}

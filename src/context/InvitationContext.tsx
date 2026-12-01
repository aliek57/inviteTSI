import React, { createContext, useCallback, useContext, useState } from 'react';
import type { InvitationRecord } from '../types/invitation';
import type { RegisteredEmail } from '../data/invitations';
import { invitations } from '../data/invitations';

const STORAGE_KEY = 'utfpr_tsi_checked_invite_email';

interface InvitationContextValue {
  checkedEmail: string | null;
  activeInvitation: InvitationRecord | null;
  setCheckedSession: (email: string) => void;
  clearSession: () => void;
}

const InvitationContext = createContext<InvitationContextValue | null>(null);

function readStoredEmail(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export const InvitationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [checkedEmail, setCheckedEmail] = useState<string | null>(() => readStoredEmail());

  const setCheckedSession = useCallback((email: string) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, email);
    } catch {
    }
    setCheckedEmail(email);
  }, []);

  const clearSession = useCallback(() => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
    }
    setCheckedEmail(null);
  }, []);

  const activeInvitation =
    checkedEmail && Object.prototype.hasOwnProperty.call(invitations, checkedEmail)
      ? invitations[checkedEmail as RegisteredEmail]
      : null;

  return (
    <InvitationContext.Provider
      value={{
        checkedEmail,
        activeInvitation,
        setCheckedSession,
        clearSession,
      }}
    >
      {children}
    </InvitationContext.Provider>
  );
};

export function useInvitationSession(): InvitationContextValue {
  const ctx = useContext(InvitationContext);
  if (!ctx) {
    throw new Error('useInvitationSession deve ser usado dentro de InvitationProvider.');
  }
  return ctx;
}
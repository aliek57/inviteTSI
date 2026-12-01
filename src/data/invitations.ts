import { CEREMONY_CONFIG } from '../config/ceremony';
import type { HonoreeRole, InvitationRecord } from '../types/invitation';

export const invitations = {
  'ivanlsalvadori@utfpr.edu.br': {
    name: 'Prof. Ivan',
    role: 'nt',
    route: '/invite/nt',
    honorificTitle: 'Nome de Turma',
  },
  'suzankpiovesan@utfpr.edu.br': {
    name: 'Profa. Suzan',
    role: 'p',
    route: '/invite/p',
    honorificTitle: 'Paraninfa',
  },
} as const satisfies Record<string, InvitationRecord>;

export type RegisteredEmail = keyof typeof invitations;

export type EmailValidationResult =
  | { status: 'invalid-format' }
  | { status: 'invalid-domain' }
  | { status: 'not-found'; normalizedEmail: string }
  | { status: 'valid'; normalizedEmail: RegisteredEmail; invitation: InvitationRecord };

export function normalizeEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export function validateInstitutionalEmail(rawEmail: string): EmailValidationResult {
  const normalized = normalizeEmail(rawEmail);

  const basicEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!normalized || !basicEmailPattern.test(normalized)) {
    return { status: 'invalid-format' };
  }

  const domain = normalized.split('@')[1];
  if (domain !== CEREMONY_CONFIG.allowedDomain) {
    return { status: 'invalid-domain' };
  }

  if (Object.prototype.hasOwnProperty.call(invitations, normalized)) {
    const key = normalized as RegisteredEmail;
    return {
      status: 'valid',
      normalizedEmail: key,
      invitation: invitations[key],
    };
  }

  return {
    status: 'not-found',
    normalizedEmail: normalized,
  };
}

export function getInvitationByRole(role: string | undefined): InvitationRecord | null {
  if (role !== 'nt' && role !== 'p') {
    return null;
  }

  return Object.values(invitations).find((entry) => entry.role === (role as HonoreeRole)) ?? null;
}
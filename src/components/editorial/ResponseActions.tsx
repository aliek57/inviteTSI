import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CEREMONY_CONFIG } from '../../config/ceremony';
import type { InvitationRecord } from '../../types/invitation';

interface ResponseActionsProps {
  invitation: InvitationRecord;
}

export const ResponseActions: React.FC<ResponseActionsProps> = ({ invitation }) => {
  const { t } = useTranslation();

  const { acceptMailto, declineMailto } = useMemo(() => {
    const vars = {
      role: invitation.honorificTitle,
      name: invitation.name,
    };

    const acceptSubject = encodeURIComponent(t('invite.response.mailto.acceptSubject', vars));
    const acceptBody = encodeURIComponent(t('invite.response.mailto.acceptBody', vars));

    const declineSubject = encodeURIComponent(t('invite.response.mailto.declineSubject', vars));
    const declineBody = encodeURIComponent(t('invite.response.mailto.declineBody', vars));

    return {
      acceptMailto: `mailto:${CEREMONY_CONFIG.studentRecipientEmail}?subject=${acceptSubject}&body=${acceptBody}`,
      declineMailto: `mailto:${CEREMONY_CONFIG.studentRecipientEmail}?subject=${declineSubject}&body=${declineBody}`,
    };
  }, [invitation, t]);

  return (
    <section
      aria-labelledby="response-heading"
      className="mt-16 border-t border-black/15 pt-12"
    >
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <div className="max-w-xl">
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-zinc-600">
            {t('invite.response.sectionKicker')}
          </p>
          <h2
            id="response-heading"
            className="font-editorial mt-2 text-3xl font-semibold text-[#0A0A0B] sm:text-4xl"
          >
            {t('invite.response.sectionTitle')}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-700">
            {t('invite.response.sectionNote')}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={acceptMailto}
            className="inline-flex items-center justify-center border border-[#0A0A0B] bg-[#0A0A0B] px-7 py-4 text-sm font-semibold tracking-wide text-[#FFCC00] transition-colors hover:bg-[#FFCC00] hover:text-[#0A0A0B]"
          >
            {t('invite.response.acceptButton')}
          </a>

          <a
            href={declineMailto}
            className="inline-flex items-center justify-center border border-[#0A0A0B]/30 bg-transparent px-7 py-4 text-sm font-medium tracking-wide text-[#0A0A0B] transition-colors hover:border-[#0A0A0B] hover:bg-black/5"
          >
            {t('invite.response.declineButton')}
          </a>
        </div>
      </div>
    </section>
  );
};
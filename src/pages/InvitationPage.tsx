import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getInvitationByRole } from '../data/invitations';
import { useInvitationSession } from '../context/InvitationContext';
import { CEREMONY_CONFIG } from '../config/ceremony';
import type { CardMessageContent, ResponseChoice } from '../types/invitation';
import { MainLayout } from '../components/layout/MainLayout';
import { GraduationInvite3D, type InviteStage } from '../components/3d/GraduationInvite3D';

export const InvitationPage: React.FC = () => {
  const { role } = useParams<{ role: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { activeInvitation, clearSession } = useInvitationSession();

  const [stage, setStage] = useState<InviteStage>('sealed');
  const [tearProgress, setTearProgress] = useState(0);
  const [isCardOpen, setIsCardOpen] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<ResponseChoice | null>(null);
  const [selectionVersion, setSelectionVersion] = useState(0);

  const redirectTimerRef = useRef<number | null>(null);
  const handledVersionRef = useRef<number>(0);

  const routeInvitation = useMemo(() => getInvitationByRole(role), [role]);

  const cardContent: CardMessageContent | null = useMemo(() => {
    if (!routeInvitation) return null;
    return {
      greeting: t(`invite.cards.${routeInvitation.role}.greeting`, {
        name: routeInvitation.name,
      }),
      body: t(`invite.cards.${routeInvitation.role}.body`),
      dateLabel: t('invite.dateLabel'),
      dateValue: CEREMONY_CONFIG.ceremonyDate,
      locationLabel: t('invite.locationLabel'),
      locationValue: CEREMONY_CONFIG.ceremonyLocation,
    };
  }, [routeInvitation, t]);

  const handleSelectChoice = useCallback(
    (choice: ResponseChoice) => {
      setIsCardOpen(true);

      if (selectedChoice === choice) {
        return;
      }

      if (redirectTimerRef.current) {
        window.clearTimeout(redirectTimerRef.current);
      }

      setSelectedChoice(choice);
      setSelectionVersion((prev) => prev + 1);
    },
    [selectedChoice]
  );

  const handleMarkAnimationComplete = useCallback(
    (choice: ResponseChoice, version: number) => {
      if (!routeInvitation || handledVersionRef.current === version) {
        return;
      }
      handledVersionRef.current = version;

      const vars = {
        role: routeInvitation.honorificTitle,
        name: routeInvitation.name,
      };

      const subjectKey =
        choice === 'accept' ? 'invite.mailto.acceptSubject' : 'invite.mailto.declineSubject';
      const bodyKey =
        choice === 'accept' ? 'invite.mailto.acceptBody' : 'invite.mailto.declineBody';

      const mailtoUrl = `mailto:${CEREMONY_CONFIG.studentRecipientEmail}?subject=${encodeURIComponent(
        t(subjectKey, vars)
      )}&body=${encodeURIComponent(t(bodyKey, vars))}`;

      redirectTimerRef.current = window.setTimeout(() => {
        window.location.href = mailtoUrl;
      }, 420);
    },
    [routeInvitation, t]
  );

  const handleExit = () => {
    if (redirectTimerRef.current) {
      window.clearTimeout(redirectTimerRef.current);
    }
    clearSession();
    navigate('/');
  };

  if (!routeInvitation || !cardContent) {
    return <Navigate to="/convite-nao-encontrado" replace />;
  }

  if (!activeInvitation || activeInvitation.role !== routeInvitation.role) {
    return <Navigate to="/" replace />;
  }

  return (
    <MainLayout
      rightSlot={
        <button
          type="button"
          onClick={handleExit}
          className="cursor-pointer text-xs tracking-wider text-[#C4BFB4] uppercase transition-colors hover:text-[#FFCC00]"
        >
          {t('invite.exitButton')}
        </button>
      }
    >
      {stage === 'sealed' && (
        <div className="mt-6 flex items-center justify-center gap-2.5 px-4 text-center text-xs tracking-wider text-[#F6F4EF]/85">
          <span>{t('invite.hintEnvelope')}</span>
          <motion.span
            aria-hidden="true"
            animate={{ x: [0, 7, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex text-[#FFCC00]"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <path d="M4 12h16M14 6l6 6-6 6" strokeLinecap="square" />
            </svg>
          </motion.span>
        </div>
      )}

      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-4 sm:px-8">
        <GraduationInvite3D
          invitation={routeInvitation}
          content={cardContent}
          stage={stage}
          onStageChange={setStage}
          tearProgress={tearProgress}
          onTearProgressChange={setTearProgress}
          isCardOpen={isCardOpen}
          onToggleCardOpen={() => setIsCardOpen((prev) => !prev)}
          selectedChoice={selectedChoice}
          selectionVersion={selectionVersion}
          onSelectChoice={handleSelectChoice}
          onAnimationComplete={handleMarkAnimationComplete}
        />
      </section>
    </MainLayout>
  );
};
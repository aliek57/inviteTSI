import React, { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useInvitationSession } from '../context/InvitationContext';
import { loadImage } from '../utils/cardTextures';
import Background from '../components/layout/Background';

const MIN_TRANSITION_MS = 10000;

export const Loading: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { checkedEmail, activeInvitation } = useInvitationSession();

  useEffect(() => {
    if (!checkedEmail) return;

    let cancelled = false;
    let timerId: number | undefined;

    const minDelayPromise = new Promise<void>((resolve) => {
      timerId = window.setTimeout(resolve, MIN_TRANSITION_MS);
    });

    const realAssetsPromise = Promise.all([
      document.fonts.ready,
      loadImage('/utf-branco.png'),
      loadImage('/utf.png'),
    ]).then(() => undefined);

    Promise.all([minDelayPromise, realAssetsPromise]).then(() => {
      if (cancelled) return;

      if (activeInvitation) {
        navigate(activeInvitation.route, { replace: true });
      } else {
        navigate('/convite-nao-encontrado', {
          replace: true,
          state: { attemptedEmail: checkedEmail },
        });
      }
    });

    return () => {
      cancelled = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [checkedEmail, activeInvitation, navigate]);

  if (!checkedEmail) {
    return <Navigate to="/" replace />;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-screen flex-col items-center justify-center bg-[#0A0A0B] px-6 text-[#F6F4EF]"
    >
      <Background />

      <div className="relative z-10 flex max-w-xl flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 text-2xl leading-relaxed font-normal italic text-[#F6F4EF] sm:text-3xl"
        >
          “{t('transition.message')}”
        </motion.p>

        <div className="mt-10 h-[1px] w-44 overflow-hidden bg-[#F6F4EF]/15">
          <motion.div
            className="h-full bg-[#FFCC00]"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: MIN_TRANSITION_MS / 1000, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </div>
  );
};
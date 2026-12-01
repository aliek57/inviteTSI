import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { MainLayout } from '../components/layout/MainLayout';
import { CEREMONY_CONFIG } from '../config/ceremony';
import { useInvitationSession } from '../context/InvitationContext';

interface LocationState {
  attemptedEmail?: string;
}

export const NotFoundInvitePage: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { checkedEmail } = useInvitationSession();
  const attemptedEmail =
    (location.state as LocationState | null)?.attemptedEmail ?? checkedEmail ?? undefined;

  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-12 sm:px-10 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="py-10 sm:py-14 lg:col-span-7 lg:border-r lg:border-[#F6F4EF]/15 lg:pr-12">
            <span className="block text-[11px] font-semibold tracking-[0.26em] text-[#FFCC00] uppercase">
              {t('notFound.name')}
            </span>

            <h1 className="mt-4 text-3xl leading-[1.15] font-normal text-[#F6F4EF] sm:text-5xl">
              {t('notFound.title')}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#C4BFB4]">
              {attemptedEmail
                ? t('notFound.description', { email: attemptedEmail })
                : t('notFound.fallbackDescription')}
            </p>

            <div className="mt-10">
              <Link
                to="/"
                className="group inline-flex items-center gap-3 border-b border-[#FFCC00] pb-2 text-xs font-semibold tracking-[0.2em] text-[#FFCC00] uppercase transition-opacity hover:opacity-75"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M20 12H4M10 6l-6 6 6 6" strokeLinecap="square" />
                </svg>
                <span>{t('notFound.backAction')}</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between border-t border-[#F6F4EF]/15 py-10 sm:py-14 lg:col-span-5 lg:border-t-0 lg:pl-12">
            <span className="text-[11px] font-semibold tracking-[0.22em] text-[#FFCC00] uppercase">
              {t('notFound.ceremonyHeading')}
            </span>

            <div className="mt-8 space-y-7">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8E897F] uppercase">
                  {t('notFound.dateLabel')}
                </p>
                <p className="mt-1.5 text-xl text-[#F6F4EF] sm:text-2xl">
                  {CEREMONY_CONFIG.ceremonyDate}
                </p>
              </div>

              <div className="border-t border-[#F6F4EF]/12 pt-6">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8E897F] uppercase">
                  {t('notFound.locationLabel')}
                </p>
                <p className="mt-1.5 text-xl text-[#F6F4EF] sm:text-2xl">
                  {CEREMONY_CONFIG.ceremonyLocation}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
};
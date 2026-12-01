import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { validateInstitutionalEmail } from '../data/invitations';
import { useInvitationSession } from '../context/InvitationContext';
import { MainLayout } from '../components/layout/MainLayout';

export const LandingPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setCheckedSession } = useInvitationSession();
  const [emailInput, setEmailInput] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = validateInstitutionalEmail(emailInput);

    if (validation.status === 'invalid-format') {
      toast.error(t('landing.errors.invalidFormat'));
      return;
    }

    if (validation.status === 'invalid-domain') {
      toast.error(t('landing.errors.invalidDomain'));
      return;
    }

    setCheckedSession(validation.normalizedEmail);
    navigate('/loading');
  };

  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-14 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end lg:gap-16"
        >
          <div className="border-l-2 border-[#FFCC00] pl-6 sm:pl-8 lg:col-span-7">
            <span className="block text-xs font-semibold tracking-[0.22em] text-[#FFCC00] uppercase">
              {t('landing.name')}
            </span>

            <h1 className="mt-4 text-4xl leading-[1.12] font-semibold text-[#F6F4EF] sm:text-5xl">
              {t('landing.headline')}
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#B8B3A8] sm:text-lg">
              {t('landing.subtitle')}
            </p>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div>
                <label
                  htmlFor="institutional-email"
                  className="block text-[11px] font-semibold tracking-[0.2em] text-[#B8B3A8] uppercase"
                >
                  {t('landing.form.label')}
                </label>

                <input
                  id="institutional-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={t('landing.form.placeholder')}
                  className="mt-2 w-full border-b-2 border-[#F6F4EF]/25 bg-transparent px-2 py-3 text-base text-[#F6F4EF] transition-colors placeholder:text-[#6E6A61] focus:border-[#FFCC00] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="group inline-flex w-full cursor-pointer items-center justify-between border border-[#FFCC00] bg-[#FFCC00] px-6 py-4 text-xs font-semibold tracking-[0.18em] text-[#0A0A0B] uppercase transition-colors hover:bg-transparent hover:text-[#FFCC00]"
              >
                <span>{t('landing.form.submit')}</span>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path d="M4 12h16M14 6l6 6-6 6" strokeLinecap="square" />
                </svg>
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
};
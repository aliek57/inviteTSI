import React from 'react';
import { useTranslation } from 'react-i18next';
import Background from './Background';

interface MainLayoutProps {
  children: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children, rightSlot }) => {
  const { t } = useTranslation();

  return (
    <div className="relative flex min-h-screen flex-col text-[#F6F4EF]">
      <Background />

      <header className="relative z-10 w-full px-5 pt-6 sm:px-10 sm:pt-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 border-b border-[#F6F4EF]/12 pb-5">
          <div className="inline-flex w-[148px] shrink-0 flex-col sm:w-[176px]">
            <img
              src="/utf-branco.png"
              alt={t('header.logoAlt')}
              className="block h-auto w-full"
            />
            <span className="mt-2 block w-full border-t border-[#F6F4EF]/15 pt-1.5 text-center text-[10px] font-medium tracking-[0.06em] whitespace-nowrap text-[#FFCC00] uppercase sm:text-[11.5px] sm:tracking-[0.075em]">
              {t('header.term')}
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            {rightSlot && (
              <>
                <span className="h-4 w-[1px]" aria-hidden="true" />
                <div>{rightSlot}</div>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col">{children}</main>
    </div>
  );
};
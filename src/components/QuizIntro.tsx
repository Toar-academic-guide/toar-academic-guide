'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Lightbulb, Target, UserRound } from 'lucide-react';
import Link from 'next/link';
import posthog from 'posthog-js';
import { ROUTES } from '@/lib/routes';
import PublicNavBar from './PublicNavBar';
import WayPageShell from './WayPageShell';
import styles from './QuizIntro.module.css';

interface Props {
  onStart: () => void;
  authLoading?: boolean;
  isAuthenticated?: boolean;
  savedCount?: number;
  userInitials?: string;
  userEmail?: string;
  onGoHome?: () => void;
  onGoToBucket?: () => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const FADE_UP = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.72, ease: EASE, delay },
});

const insightBubbles = [
  {
    label: 'החוזקות שלכם',
    icon: UserRound,
    tone: styles.strengths,
  },
  {
    label: 'מה מסקרן אתכם',
    icon: Lightbulb,
    tone: styles.interests,
  },
  {
    label: 'המטרות שלכם',
    icon: Target,
    tone: styles.goals,
  },
  {
    label: 'כיווני לימוד',
    icon: CheckCircle2,
    tone: styles.success,
  },
];

export default function QuizIntro({
  onStart,
  authLoading = false,
  isAuthenticated = false,
  savedCount = 0,
  userInitials,
  userEmail,
  onGoHome,
  onGoToBucket,
  onSignIn,
  onSignOut,
}: Props) {
  return (
    <WayPageShell
      contentClassName="z-20! px-5 pb-14 pt-8 sm:px-8"
      navigation={
        <PublicNavBar
          authLoading={authLoading}
          isAuthenticated={isAuthenticated}
          savedCount={savedCount}
          userInitials={userInitials}
          userEmail={userEmail}
          onGoHome={onGoHome}
          onGoToBucket={onGoToBucket}
          onSignIn={onSignIn}
          onSignOut={onSignOut}
        />
      }
    >
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-9rem)] max-w-[74rem] items-center justify-center">
        <section
          dir="ltr"
          className="flex w-full flex-col items-center justify-center gap-8 py-5 lg:flex-row lg:gap-14"
        >
          <motion.aside
            {...FADE_UP(0.08)}
            className="mx-auto grid w-full max-w-[27rem] shrink-0 grid-cols-2 gap-3 lg:w-[38%] lg:gap-5"
            aria-label="נקודות הכוונה"
            dir="rtl"
          >
            {insightBubbles.map(({ label, icon: Icon, tone }, index) => (
              <motion.div
                key={label}
                {...FADE_UP(0.14 + index * 0.08)}
                className={`flex aspect-square flex-col items-center justify-center text-center ${styles.bubble} ${tone}`}
              >
                <span className="mb-2 flex h-14 w-14 items-center justify-center rounded-full border border-white/80 bg-white/60 text-[#24458e] shadow-[0_4px_16px_rgba(104,130,197,0.08)]">
                  <Icon size={31} strokeWidth={1.7} />
                </span>
                <span className="max-w-[11rem] px-3 text-base font-medium leading-6 sm:text-lg text-[#23437f]">
                  {label}
                </span>
              </motion.div>
            ))}
          </motion.aside>

          <motion.div
            {...FADE_UP(0.22)}
            className="relative order-first mx-auto w-full max-w-[55rem] rounded-[2rem] border border-white/80 bg-white/74 px-6 py-8 text-center shadow-[0_28px_90px_rgba(105,133,190,0.16)] backdrop-blur-xl sm:px-10 sm:py-12 lg:order-none lg:mx-0 lg:px-14 lg:py-16"
            dir="rtl"
          >
            <h1 className="text-balance text-3xl font-semibold leading-tight text-[#0c1d45] sm:text-[2.6rem]">
              מה מתאים לכם ללמוד?
            </h1>
            <p className="mx-auto mt-5 max-w-md text-pretty text-lg leading-8 text-[#33405f] sm:text-xl sm:leading-9">
              ספרו לנו מה מעניין אתכם ואיך אתם אוהבים לעבוד. בסוף השאלון תקבלו הצעות לתחומי לימוד
              שמתאימים לתשובות שלכם.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  posthog.capture('quiz_started');
                  onStart();
                }}
                className="inline-flex h-14 items-center justify-center gap-3 rounded-2xl bg-[linear-gradient(90deg,#5b66f0,#8938ee)] px-8 text-base font-bold text-white shadow-[0_18px_44px_rgba(119,72,232,0.30)] transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8fd8ff] sm:min-w-[18rem]"
              >
                להתחיל בשאלון
                <ArrowLeft size={20} />
              </motion.button>
              <Link
                href={ROUTES.calculator}
                prefetch={false}
                className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-[#433d9e] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                לבדוק איפה אוכל להתקבל
              </Link>
            </div>
          </motion.div>
        </section>
      </main>
    </WayPageShell>
  );
}

import Link from 'next/link';

export default function PsychometricScoreHelp() {
  return (
    <p
      id="psychometric-score-help"
      className="mt-2 text-right text-sm leading-6 text-(--text-body)"
    >
      נבחנתם בדצמבר 2026 ואילך? במתכונת החדשה אין פרק אנגלית, וכל מוסד קובע איזה ציון כללי הוא מקבל.{' '}
      <Link
        href="/psychometric-two-domain#admissions"
        className="inline-flex min-h-11 items-center underline underline-offset-4"
        prefetch={false}
      >
        איזה ציון נחשב בכל אוניברסיטה
      </Link>
    </p>
  );
}

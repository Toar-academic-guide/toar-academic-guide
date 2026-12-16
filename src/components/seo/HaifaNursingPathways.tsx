import { Fragment } from 'react';
import Link from 'next/link';
import { haifaNursingPathways as copy } from '@/data/haifaNursingPathways';

function Numbers({ text }: { text: string }) {
  return text.split(/(\d+(?:[–-]\d+)?)/).map((part, i) =>
    i % 2 ? (
      <strong key={i}>
        <bdi dir="ltr">{part}</bdi>
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function Conditions({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-outside list-disc space-y-2 ps-5 leading-7">
      {items.map((text) => (
        <li key={text}>
          <Numbers text={text} />
        </li>
      ))}
    </ul>
  );
}

export default function HaifaNursingPathways() {
  return (
    <section
      id="haifa-nursing-pathways"
      aria-labelledby="haifa-nursing-pathways-title"
      className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 text-right shadow-sm sm:p-8"
    >
      <h2 id="haifa-nursing-pathways-title" className="text-xl font-bold">
        {copy.heading}
      </h2>
      <p className="mt-4 leading-7 text-slate-700">
        <Numbers text={copy.answer} />
      </p>
      <h3 className="mt-7 text-lg font-semibold">
        <Numbers text={copy.firstHeading} />
      </h3>
      <p className="mt-3 leading-7 text-slate-700">
        <Numbers text={copy.firstIntro} />
      </p>
      <h4 className="mb-3 mt-5 font-semibold">שלב א: קבלה למכינה</h4>
      <Conditions items={copy.mechinaEntry} />
      <h4 className="mb-3 mt-5 font-semibold">שלב ב: מעבר מהמכינה לתואר בסיעוד</h4>
      <p className="mb-3 leading-7">התנאים לבוגרי המכינה בשנת תשפ״ז, לקבלה לשנת תשפ״ח</p>
      <Conditions items={copy.degreeEntry} />
      <h3 className="mt-7 text-lg font-semibold">
        <Numbers text={copy.secondHeading} />
      </h3>
      <p className="my-3 leading-7">{copy.secondIntro}</p>
      <Conditions items={copy.healthTrack} />
      <p className="mt-5 leading-7">
        בשני האפיקים חלים גם תנאי הקבלה הכלליים של אוניברסיטת חיפה.{' '}
        <Link
          href="/programs/haifa_nursing"
          className="inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2"
        >
          כל תנאי הקבלה לסיעוד בחיפה
        </Link>
      </p>
    </section>
  );
}

'use client';
import Link from 'next/link';
import { requestCalculatorExample } from '@/lib/calculatorExamplePrefill';

export default function CalculatorExampleLink() {
  return (
    <Link
      href="/app/calculator"
      onClick={requestCalculatorExample}
      className="inline-flex min-h-12 items-center rounded-xl bg-[#4765cc] px-6 py-3 font-semibold text-white hover:bg-[#3c57b7]"
    >
      הזינו את הבגרות שלכם — פסיכומטרי 650 כבר בפנים
    </Link>
  );
}

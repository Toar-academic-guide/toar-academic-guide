/**
 * Technion notice, 11 Oct 2026 (same sitting, best valid English, minima):
 * https://admissions.technion.ac.il/2026/10/11/עדכון-על-שינוי-הבחינה-הפסיכומטרית/
 * The calculator resolves the RTL subtraction and fractional boundary unambiguously:
 * https://admissions.technion.ac.il/sekem-calculator/ — form 81, fields 5 and 7.
 */
export function technionPsychometric(verbal: number, quantitative: number, english: number) {
  const weighted = (2 * verbal + 2 * quantitative + english) / 5;
  return Math.round(weighted <= 144 ? weighted * 5.66 - 65.3 : weighted * 8.5 - 475);
}

export function technionEnglishGap(english: number, medicine: boolean) {
  const gap = (medicine ? 120 : 104) - english;
  if (gap <= 0) return;
  return gap === 1 ? 'חסרה לכם נקודה אחת באנגלית' : `חסרות לכם ${gap} נקודות באנגלית`;
}

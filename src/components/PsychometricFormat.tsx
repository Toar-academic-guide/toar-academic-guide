import { technionPsychometric } from '@/lib/technionPsychometric';
import type { AdmissionsProfileInputs, PsychometricScores } from '@/types';

export default function PsychometricFormat({
  format,
  onChange,
  disabled,
  showClassicHint = true,
}: {
  disabled?: boolean;
  showClassicHint?: boolean;
  format: AdmissionsProfileInputs['psychometricFormat'];
  onChange: (format: AdmissionsProfileInputs['psychometricFormat']) => void;
}) {
  return (
    <fieldset aria-label="מתכונת הפסיכומטרי" className="mb-4 min-w-0 text-right">
      <div className="grid max-w-sm grid-cols-2 gap-2">
        {(['classic', 'two_domain'] as const).map((option) => (
          <label
            key={option}
            className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-(--border) bg-white px-3 text-sm font-medium has-checked:border-[#55449a] has-checked:bg-[#f2efff]"
          >
            <input
              type="radio"
              disabled={disabled}
              name="score-format"
              value={option}
              checked={(format ?? 'classic') === option}
              onChange={() => onChange(option === 'classic' ? undefined : option)}
              className="size-4 min-h-0! accent-[#55449a]"
            />
            {option === 'classic' ? 'מתכונת קודמת' : 'דו־תחומי'}
          </label>
        ))}
      </div>
      {(format === 'two_domain' || showClassicHint) && (
        <p className="mt-2 text-sm leading-6 text-[#435072]">
          {format === 'two_domain'
            ? 'הזינו מילולי וכמותי מאותו מועד שבו קיבלתם את הציון הדו־תחומי הגבוה ביותר. באנגלית בחרו בציון הגבוה ביותר מהפסיכומטרי, מאמי״ר או מאמירנט בעשר השנים האחרונות.'
            : 'נבחנתם מדצמבר 2026 ואילך? בחרו בדו־תחומי.'}
        </p>
      )}
    </fieldset>
  );
}

export function TechnionScore({
  verbal,
  quantitative,
  english,
}: Pick<PsychometricScores, 'verbal' | 'quantitative' | 'english'>) {
  if (
    verbal === undefined ||
    quantitative === undefined ||
    english === undefined ||
    [verbal, quantitative, english].some(
      (score) => !Number.isInteger(score) || score < 50 || score > 150,
    )
  )
    return null;
  return (
    <output className="mt-4 block text-right font-medium">
      ציון הפסיכומטרי לטכניון:{' '}
      <bdi dir="ltr">{technionPsychometric(verbal, quantitative, english)}</bdi>
    </output>
  );
}

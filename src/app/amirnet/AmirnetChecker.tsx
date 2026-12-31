'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import {
  AMIRNET_SCORE_MAX,
  AMIRNET_SCORE_MIN,
  amirnetSummary,
  evaluateAmirnetScore,
  parseAmirnetScore,
} from '@/data/amirnetInstitutions';
import styles from './page.module.css';

function isolatedNumbers(value: string) {
  return value.split(/(\d+(?:[.–]\d+)*(?:\+)?)/g).map((part, index) =>
    /^\d/.test(part) ? (
      <bdi dir="ltr" key={index}>
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export default function AmirnetChecker() {
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();
  const [rawScore, setRawScore] = useState('');
  const [badInput, setBadInput] = useState(false);

  const trimmed = rawScore.trim();
  const isEmpty = trimmed === '' && !badInput;
  const score = badInput ? null : parseAmirnetScore(trimmed);
  const isInvalid = !isEmpty && score === null;
  const placements = score === null ? [] : evaluateAmirnetScore(score);

  const syncInput = (element: HTMLInputElement) => {
    setBadInput(Boolean(element.validity?.badInput));
    setRawScore(element.value);
  };

  return (
    <div className={styles.checker} aria-labelledby="amirnet-checker-heading">
      <h3 id="amirnet-checker-heading">גלו את רמת האנגלית שלכם ב־9 מוסדות</h3>
      <p className={styles.checkerLead}>
        הזינו ציון בין <bdi dir="ltr">50</bdi> ל־<bdi dir="ltr">150</bdi> (אמירנט, אמי״ר, אמיר״ם או
        פרק האנגלית בפסיכומטרי) וראו מיד באיזו רמה אתם מסווגים, איפה מקבלים פטור ואיפה הציון חוסם
        קבלה.
      </p>

      <div className={styles.checkerControl}>
        <label htmlFor={inputId} className={styles.checkerLabel}>
          הציון שלכם באנגלית (<bdi dir="ltr">50–150</bdi>)
        </label>
        <input
          id={inputId}
          type="number"
          inputMode="numeric"
          min={AMIRNET_SCORE_MIN}
          max={AMIRNET_SCORE_MAX}
          step={1}
          dir={rawScore === '' ? 'rtl' : 'ltr'}
          placeholder="לדוגמה: 120"
          value={rawScore}
          aria-invalid={isInvalid || undefined}
          aria-describedby={isInvalid ? `${hintId} ${errorId}` : hintId}
          className={styles.checkerInput}
          onChange={(event) => syncInput(event.currentTarget)}
          onInput={(event) => syncInput(event.currentTarget)}
        />
        <p id={hintId} className={styles.checkerHint}>
          מספר שלם בין <bdi dir="ltr">50</bdi> ל־<bdi dir="ltr">150</bdi>. התוצאות מתעדכנות מיד לכל{' '}
          <bdi dir="ltr">9</bdi> המוסדות.
        </p>
      </div>

      {isEmpty && (
        <p className={styles.checkerEmpty}>
          הזינו ציון בין <bdi dir="ltr">50</bdi> ל־<bdi dir="ltr">150</bdi> כדי לראות את הסיווג שלכם
          בכל <bdi dir="ltr">9</bdi> המוסדות.
        </p>
      )}

      {isInvalid && (
        <p id={errorId} role="alert" className={styles.checkerError}>
          הזינו מספר שלם בין <bdi dir="ltr">50</bdi> ל־<bdi dir="ltr">150</bdi>.
        </p>
      )}

      {score !== null && placements.length > 0 && (
        <div className={styles.checkerResults} aria-live="polite">
          <p className={styles.checkerSummary}>
            {isolatedNumbers(amirnetSummary(score, placements))}
          </p>
          <ul className={styles.checkerGrid}>
            {placements.map((item) => (
              <li
                key={item.institutionId}
                className={`${styles.checkerCard} ${
                  item.isExempt
                    ? styles.checkerCardExempt
                    : item.admissionNote
                      ? styles.checkerCardAlert
                      : ''
                }`}
              >
                <div className={styles.checkerCardHead}>
                  <span className={styles.checkerInst}>{item.institutionName}</span>
                  <span
                    className={`${styles.checkerLevel} ${
                      item.isExempt ? styles.checkerLevelExempt : ''
                    }`}
                  >
                    {item.level ? (
                      isolatedNumbers(item.level)
                    ) : (
                      <>
                        <span aria-hidden="true">—</span>
                        <span className={styles.srOnly}>לא מוגדרת רמה בטבלה</span>
                      </>
                    )}
                  </span>
                </div>
                {item.postExemptionNote && (
                  <p className={styles.checkerNote}>{isolatedNumbers(item.postExemptionNote)}</p>
                )}
                {item.admissionNote && (
                  <p className={styles.checkerAdmissionNote}>
                    {isolatedNumbers(item.admissionNote)}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className={styles.checkerCta}>
            רוצים לחשב גם את הסכם שלכם?{' '}
            <Link href="/sekhem-calculator">מחשבון סכם וסיכויי קבלה</Link>
          </p>
        </div>
      )}
    </div>
  );
}

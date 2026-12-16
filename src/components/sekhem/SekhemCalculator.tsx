'use client';

import { useEffect, useRef, useState } from 'react';
import PsychometricFormat, { TechnionScore } from '@/components/PsychometricFormat';
import BagrutSubjectRows, {
  type BagrutSubjectRow,
  type BagrutFieldErrors,
  rowsForSector,
  subjectRowValues,
} from '@/components/BagrutSubjectRows';
import { defaultUnitsFor } from '@/components/bagrutUnitOptions';
import EnquiryForm from '@/components/EnquiryForm';
import PsychometricScoreHelp from '@/components/PsychometricScoreHelp';
import { buildBagrutSubjectRecord, subjectIdForWizardLabel } from '@/utils/bagrutSubjectRecord';
import { institutionShortName, type ResultInputTarget } from '@/lib/sekhemResultPresentation';
import { readSekhemSession, writeSekhemSession } from '@/lib/sekhemCalculatorSession';
import { profileInputsChanged } from '@/lib/sekhemProfile';
import { SECTORS } from '@/data/bagrutSubjects';
import { fetchAdmissionsBatch } from '@/lib/admissionsEvaluationClient';
import {
  captureCalculatorOutcome,
  createCalculatorRun,
  type CalculatorRun,
} from '@/lib/calculatorAnalytics';
import {
  haifaProfileInputsSchema,
  HAIFA_PROFILE_KEYS,
  HAIFA_NUMERIC_QUALIFICATION_KEYS,
} from '@/lib/haifaAdmissionsInputs';
import {
  buildSekhemInput,
  type CalculatorOffering,
  type CalculatorProfile,
} from '@/lib/sekhemCalculator';
import type { BagrutCertificateType } from '@/types';
import type { AdmissionsEvaluationReport } from '@/types/admissionsEvaluation';
import type { HaifaQualificationValues } from '@/components/HaifaQualificationFields';
import RequiredAdmissionsInputs, { requestedHaifaKeys } from './RequiredAdmissionsInputs';
import SekhemResults from './SekhemResults';
import MedicineAcademicFields, { type MedicineAcademicValues } from './MedicineAcademicFields';
import { medicineAcademicInputsSchema } from '@/lib/medicineAcademicInputs';
import type { AdmissionsRequiredInput } from '@/types/admissionsEvaluation';
import './sekhem.css';

const subjectNames = ['מתמטיקה', 'אנגלית', 'פיזיקה', 'מדעי המחשב'];
const emptyRows = (sector = 'יהודי'): BagrutSubjectRow[] =>
  subjectNames.map((label) => ({
    label,
    units: defaultUnitsFor(label, sector),
    autoUnits: true,
    grade: '',
    assessmentKind: 'exam',
  }));
const exampleRows = (): BagrutSubjectRow[] =>
  (
    [
      ['מתמטיקה', 5, 92],
      ['אנגלית', 5, 95],
      ['הבעה עברית', 2, 88],
      ['תנ״ך', 2, 85],
      ['ספרות', 2, 90],
      ['היסטוריה / תע״י', 2, 87],
      ['אזרחות', 2, 93],
      ['פיזיקה', 5, 90],
      ['מדעי המחשב', 5, 94],
    ] as const
  ).map(([label, units, grade]) => ({ label, units, grade, assessmentKind: 'exam' }));
const numericHaifaKeys = new Set([
  'haifaBagrutAverage',
  'haifaBagrutYear',
  'haifaPsychometricYear',
  ...HAIFA_NUMERIC_QUALIFICATION_KEYS,
]);
const booleanHaifaKeys = new Set([
  'haifaOtUnjustifiedAbsence',
  'haifaInformationSystemsPartnerRequirementsConfirmed',
]);
const haifaAnswerDependencies = {
  bagrut: ['haifaBagrutAverage', 'haifaScienceUnits'],
  psychometric: ['haifaPsychometricMonth', 'haifaPsychometricYear'],
} as const;

function numericRowErrors(rows: BagrutSubjectRow[]): BagrutFieldErrors {
  return rows.map((row) => {
    const errors: BagrutFieldErrors[number] = {};
    for (const [field, min, max, message] of [
      ['units', 1, 5, 'יחידות בין 1 ל-5'],
      ['grade', 0, 100, 'ציון בין 0 ל-100'],
    ] as const) {
      const value = row[field];
      if (value !== '' && (!Number.isInteger(value) || value < min || value > max))
        errors[field] = message;
    }
    return errors;
  });
}

export default function SekhemCalculator({
  offerings,
  initialProgramId,
  showProgramPicker = false,
  profileEntry,
}: {
  offerings: CalculatorOffering[];
  initialProgramId?: string;
  showProgramPicker?: boolean;
  profileEntry?: {
    id: string;
    saved: CalculatorProfile;
    save: (form: CalculatorProfile) => Promise<void>;
  };
}) {
  const [entry] = useState(
    () => profileEntry && { id: profileEntry.id, initial: profileEntry.saved },
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [rows, setRows] = useState(() => emptyRows());
  const [psychometricFormat, setPsychometricFormat] =
    useState<CalculatorProfile['psychometricFormat']>();
  const [psychometric, setPsychometric] = useState('');
  const [verbal, setVerbal] = useState('');
  const [quantitative, setQuantitative] = useState('');
  const [english, setEnglish] = useState('');
  const [sector, setSector] = useState('יהודי');
  const [certificate, setCertificate] = useState<BagrutCertificateType>('other');
  const [programId, setProgramId] = useState(initialProgramId ?? '');
  const [institutionId, setInstitutionId] = useState<string>();
  const [reports, setReports] = useState<AdmissionsEvaluationReport[]>([]);
  const [haifaValues, setHaifaValues] = useState<HaifaQualificationValues>({});
  const [medicineValues, setMedicineValues] = useState<MedicineAcademicValues>({});
  const [medicineRequired, setMedicineRequired] = useState<AdmissionsRequiredInput[]>([]);
  const [requiredKeys, setRequiredKeys] = useState<ReturnType<typeof requestedHaifaKeys>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [failedIds, setFailedIds] = useState<string[]>([]);
  const [enquiry, setEnquiry] = useState<{
    offering: CalculatorOffering;
    report: AdmissionsEvaluationReport;
  } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<BagrutFieldErrors>([]);
  const [restoredFor, setRestoredFor] = useState<{
    offerings: CalculatorOffering[];
    initialProgramId?: string;
  } | null>(null);
  const subjectFields = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<{ index: number; field: 'grade' | 'units' } | null>(null);
  function focusSubject(index: number, field: 'grade' | 'units') {
    const label = `${field === 'grade' ? 'ציון' : 'יחידות'} ${index + 1}`;
    const input = subjectFields.current?.querySelector<HTMLInputElement | HTMLSelectElement>(
      `[aria-label="${label}"]`,
    );
    input?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    input?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const target = pendingFocus.current;
    if (target) {
      focusSubject(target.index, target.field);
      pendingFocus.current = null;
    }
  }, [rows, fieldErrors]);

  function focusResultInput(target: ResultInputTarget) {
    if ('inputId' in target) {
      const input = document.getElementById(target.inputId);
      input?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
      input?.focus({ preventScroll: true });
      return;
    }
    const index = rows.findIndex(
      (row) => subjectIdForWizardLabel(row.label) === subjectIdForWizardLabel(target.subject),
    );
    if (index >= 0) focusSubject(index, target.field);
    else {
      invalidate();
      pendingFocus.current = { index: rows.length, field: target.field };
      setRows([
        ...rows,
        {
          label: target.subject,
          units: defaultUnitsFor(target.subject, sector),
          autoUnits: true,
          grade: '',
          assessmentKind: 'exam',
        },
      ]);
    }
  }
  const generation = useRef(0);
  const analyticsRun = useRef<CalculatorRun | null>(null);
  const [settledGeneration, setSettledGeneration] = useState<number | null>(null);
  const chosen = offerings.filter(
    (row) =>
      (!programId || row.programId === programId) &&
      (!institutionId || row.institutionId === institutionId),
  );
  useEffect(() => {
    if (busy || settledGeneration !== generation.current || !analyticsRun.current) return;
    const options = chosen
      .filter((offering) => offering.institutionId !== 'ariel')
      .map((offering) => ({
        result: reports
          .find(
            (report) =>
              report.input.degreeId === offering.programId ||
              report.program.id === offering.programId,
          )
          ?.results.find((result) => result.linkedInstitutionId === offering.institutionId),
        failed: failedIds.includes(offering.programId),
      }));
    captureCalculatorOutcome(analyticsRun.current, 'sekhem_calculator', options);
  }, [busy, settledGeneration, chosen, reports, failedIds]);
  const distinctOfferings = [
    ...new Map(offerings.map((row) => [`${row.programId}__${row.institutionId}`, row])).values(),
  ];
  const institutionCounts = new Map<string, number>();
  for (const row of distinctOfferings)
    institutionCounts.set(row.programId, (institutionCounts.get(row.programId) ?? 0) + 1);
  const programs = distinctOfferings.map((row) => ({
    offering: row,
    value:
      institutionCounts.get(row.programId) === 1
        ? row.programId
        : `${row.programId}__${row.institutionId}`,
    label: `${row.programName} · ${institutionShortName(row.institutionId, row.institutionName)}`,
  }));
  const selectionValue = institutionId
    ? (programs.find(
        ({ offering }) =>
          offering.programId === programId && offering.institutionId === institutionId,
      )?.value ?? '')
    : programId;
  // Existing programme-only links and sessions still mean all institutions for that programme.
  const genericSelection =
    programId && !institutionId && (institutionCounts.get(programId) ?? 0) > 1
      ? offerings.find((row) => row.programId === programId)
      : undefined;

  useEffect(() => {
    const saved = readSekhemSession(offerings, entry?.id);
    const explicit = offerings.some((row) => row.programId === initialProgramId)
      ? initialProgramId
      : undefined;
    const inputs = saved ?? entry?.initial;
    if (inputs) {
      setRows(
        inputs.rows.length || saved
          ? inputs.rows
          : [{ label: '', units: '', grade: '', assessmentKind: 'exam' }],
      );
      setPsychometricFormat(inputs.psychometricFormat);
      setPsychometric(inputs.psychometric);
      setVerbal(inputs.verbal);
      setQuantitative(inputs.quantitative);
      setEnglish(inputs.english);
      setSector(inputs.sector);
      setCertificate(inputs.certificate);
    }
    if (saved) {
      const compatible = !!entry || !explicit || explicit === saved.programId;
      setProgramId(entry ? saved.programId : (explicit ?? saved.programId));
      setInstitutionId(compatible ? saved.institutionId : undefined);
      setReports(compatible ? saved.reports : []);
      setRequiredKeys(compatible ? saved.requiredKeys : []);
      setHaifaValues(compatible ? saved.haifaValues : {});
      setMedicineValues(compatible ? (saved.medicineValues ?? {}) : {});
      setMedicineRequired(compatible ? (saved.medicineRequired ?? []) : []);
      setFailedIds(compatible ? saved.failedIds : []);
    } else {
      setProgramId(explicit ?? '');
      setInstitutionId(undefined);
      setReports([]);
      setRequiredKeys([]);
      setHaifaValues({});
      setMedicineValues({});
      setMedicineRequired([]);
      setFailedIds([]);
    }
    generation.current++;
    analyticsRun.current = null;
    setBusy(false);
    setError('');
    setEnquiry(null);
    setRestoredFor({ offerings, initialProgramId });
  }, [offerings, initialProgramId, entry]);

  useEffect(() => {
    if (restoredFor?.offerings !== offerings || restoredFor.initialProgramId !== initialProgramId)
      return;
    const snapshot = {
      rows: subjectRowValues(rows),
      psychometricFormat,
      psychometric,
      verbal,
      quantitative,
      english,
      sector,
      certificate,
      programId,
      institutionId,
      reports,
      requiredKeys,
      haifaValues,
      medicineValues,
      medicineRequired,
      failedIds,
    };
    const save = () => writeSekhemSession(snapshot, entry?.id);
    save();
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [
    entry,
    restoredFor,
    offerings,
    initialProgramId,
    rows,
    psychometricFormat,
    psychometric,
    verbal,
    quantitative,
    english,
    sector,
    certificate,
    programId,
    institutionId,
    reports,
    requiredKeys,
    haifaValues,
    medicineValues,
    medicineRequired,
    failedIds,
  ]);

  function invalidate(dependencies: (keyof typeof haifaAnswerDependencies)[] = []) {
    setSaveMessage('');
    generation.current++;
    analyticsRun.current = null;
    setReports([]);
    if (dependencies.length) {
      setHaifaValues((current) => {
        const next = { ...current };
        for (const dependency of dependencies)
          for (const key of haifaAnswerDependencies[dependency]) delete next[key];
        return next;
      });
    }
    setFailedIds([]);
    setError('');
    setBusy(false);
    setEnquiry(null);
  }
  async function calculate(retryIds?: string[]) {
    if (busy) return;
    const version = ++generation.current;
    setError('');
    const errors = numericRowErrors(rows);
    const index = errors.findIndex((row) => row.units || row.grade);
    if (index >= 0) {
      pendingFocus.current = { index, field: errors[index].units ? 'units' : 'grade' };
      setFieldErrors(errors);
      return;
    }
    setFieldErrors([]);
    let applicant;
    try {
      applicant = buildSekhemInput({
        rows: subjectRowValues(rows),
        psychometricFormat,
        psychometric,
        verbal,
        quantitative,
        english,
        sector,
        certificate,
      });
      const extras = Object.fromEntries(
        HAIFA_PROFILE_KEYS.filter(
          (key) => key !== 'haifaBagrutAverage' && haifaValues[key]?.trim(),
        ).map((key) => {
          const value = haifaValues[key];
          if (numericHaifaKeys.has(key)) return [key, Number(value)];
          if (booleanHaifaKeys.has(key)) return [key, value === 'true'];
          return [key, value];
        }),
      );
      applicant.extraInputs = {
        ...applicant.extraInputs,
        ...haifaProfileInputsSchema.parse(extras),
        ...medicineAcademicInputsSchema.parse(
          Object.fromEntries(
            Object.entries(medicineValues)
              .filter(([, value]) => value?.trim())
              .map(([key, value]) => [
                key,
                key === 'medicineHebrewScore'
                  ? Number(value)
                  : key === 'medicineEnglishExempt'
                    ? value === 'true'
                    : value,
              ]),
          ),
        ),
      };
    } catch (cause) {
      setError(
        cause instanceof Error && cause.name !== 'ZodError'
          ? cause.message
          : 'יש לבדוק את הנתונים הנוספים שהוזנו.',
      );
      return;
    }
    const ids = retryIds ?? [...new Set(chosen.map((row) => row.programId))];
    if (!ids.length) {
      setError('לא נמצאו תוכניות לחישוב.');
      return;
    }
    if (!retryIds) analyticsRun.current = createCalculatorRun('evaluation');
    setBusy(true);
    const completed = retryIds ? [...reports] : [];
    const failed: string[] = [];
    if (!retryIds) setReports([]);
    try {
      for (let offset = 0; offset < ids.length; offset += 50) {
        const batch = await fetchAdmissionsBatch({
          ...applicant,
          degreeIds: ids.slice(offset, offset + 50),
        });
        if (generation.current !== version) return;
        completed.push(
          ...Object.values(batch.reports).map((report) => ({
            ...report,
            results: report.results.filter((result) =>
              chosen.some(
                (offering) =>
                  offering.programId === report.input.degreeId &&
                  offering.institutionId === result.linkedInstitutionId,
              ),
            ),
          })),
        );
        failed.push(...batch.failedDegreeIds);
        setReports([...completed]);
      }
      const keys = requestedHaifaKeys(
        completed.flatMap((report) =>
          report.results
            .filter(
              (result) => result.linkedInstitutionId === 'haifa' && result.kind === 'needs_input',
            )
            .flatMap((result) => result.requiredInputs ?? []),
        ),
      );
      setRequiredKeys((current) => [
        ...new Set([...current.filter((key) => haifaValues[key]?.trim()), ...keys]),
      ]);
      setMedicineRequired([
        ...new Set(
          completed.flatMap((report) =>
            report.results
              .filter((result) => result.stage === 'academic')
              .flatMap((result) => result.requiredInputs ?? []),
          ),
        ),
      ]);
      setFailedIds(failed);
      if (failed.length) setError('חלק מהתוכניות לא חושבו. אפשר לנסות שוב.');
    } catch {
      if (generation.current === version) {
        setError('לא הצלחנו לחשב כרגע. אפשר לנסות שוב.');
        setFailedIds(ids.filter((id) => !completed.some((report) => report.input.degreeId === id)));
      }
    } finally {
      if (generation.current === version) {
        setBusy(false);
        setSettledGeneration(version);
      }
    }
  }

  const formInputs = {
    rows: subjectRowValues(rows),
    sector,
    certificate,
    psychometricFormat,
    psychometric,
    verbal,
    quantitative,
    english,
  };
  async function saveProfile() {
    if (!profileEntry || saving) return;
    setSaving(true);
    setSaveMessage('');
    try {
      await profileEntry.save(formInputs);
      setSaveMessage('הציונים נשמרו בפרופיל.');
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : 'שמירת הציונים נכשלה. נסו שוב.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <form
        className="way-surface rounded-2xl p-5 sm:p-8"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void calculate();
        }}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">ציוני הבגרות</h2>
          <button
            type="button"
            className="min-h-11 text-sm underline"
            onClick={() => {
              invalidate([
                'bagrut',
                ...(psychometric !== '700' ||
                verbal !== '130' ||
                quantitative !== '140' ||
                english !== '135'
                  ? ['psychometric' as const]
                  : []),
              ]);
              setRows(exampleRows());
              setFieldErrors([]);
              setPsychometric(psychometricFormat ? '' : '700');
              setVerbal('130');
              setQuantitative('140');
              setEnglish('135');
            }}
          >
            ערכים לדוגמה
          </button>
        </div>
        <div ref={subjectFields} id="sekhem-bagrut-subjects" tabIndex={-1}>
          <p className="mb-3 text-sm text-(--text-body)">
            הזינו את הציונים שמופיעים בתעודת הבגרות, לפני בונוסים.
          </p>
          <BagrutSubjectRows
            sector={sector}
            rows={rows}
            fieldErrors={fieldErrors}
            onChange={(next) => {
              invalidate(['bagrut']);
              setRows(next);
              if (fieldErrors.length) setFieldErrors(numericRowErrors(next));
            }}
          />
        </div>
        <details className="my-4">
          <summary className="cursor-pointer py-2 text-sm">פרטי תעודת הבגרות</summary>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              מגזר
              <select
                className="sekhem-input"
                value={sector}
                onChange={(event) => {
                  invalidate(['bagrut']);
                  setSector(event.target.value);
                  setMedicineValues((current) => ({
                    ...current,
                    medicineCertificateLanguage: undefined,
                  }));
                  setRows(rowsForSector(rows, event.target.value));
                }}
              >
                {Object.keys(SECTORS).map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              סוג תעודה
              <select
                className="sekhem-input"
                value={certificate}
                onChange={(event) => {
                  invalidate(['bagrut']);
                  setCertificate(event.target.value as BagrutCertificateType);
                }}
              >
                <option value="other">אחר / לא בטוח/ה</option>
                <option value="internal">אינטרנית</option>
                <option value="external_1977_or_later">אקסטרנית (מ־1977)</option>
              </select>
            </label>
          </div>
          {(!programId || programId.endsWith('_medicine') || programId === 'medicine') && (
            <details className="mt-3 text-right text-sm">
              <summary className="cursor-pointer py-2">עבודות גמר וציונים משולבים</summary>
              <div className="grid gap-3 sm:grid-cols-2">
                {rows.map(
                  (row, index) =>
                    row.label && (
                      <label key={index}>
                        סוג הציון — {row.label}
                        <select
                          aria-label={`סוג ציון ${index + 1}`}
                          className="sekhem-input text-right"
                          value={row.assessmentKind ?? 'exam'}
                          disabled={busy}
                          onChange={(event) => {
                            invalidate(['bagrut']);
                            const assessmentKind = event.target.value as
                              'exam' | 'final_project' | 'combined';
                            setRows((current) =>
                              current.map((entry, i) =>
                                i === index ? { ...entry, assessmentKind } : entry,
                              ),
                            );
                          }}
                        >
                          <option value="exam">בחינת בגרות</option>
                          <option value="final_project">עבודת גמר</option>
                          <option value="combined">ציון משולב</option>
                        </select>
                      </label>
                    ),
                )}
              </div>
            </details>
          )}
        </details>
        <PsychometricFormat
          disabled={!restoredFor}
          showClassicHint={false}
          format={psychometricFormat}
          onChange={(format) => {
            invalidate(['psychometric']);
            setPsychometricFormat(format);
            setPsychometric('');
            setVerbal('');
            setQuantitative('');
            setEnglish('');
          }}
        />
        {!psychometricFormat && (
          <>
            <label className="block text-sm font-medium" htmlFor="psychometric-total">
              פסיכומטרי — ציון כללי{' '}
              <span aria-hidden="true" className="text-[#8c2438]">
                *
              </span>
            </label>
            <input
              id="psychometric-total"
              aria-describedby="psychometric-score-help"
              name="psychometric"
              className="sekhem-input mt-2"
              type="number"
              min={200}
              max={800}
              step={1}
              required
              value={psychometric}
              onChange={(event) => {
                invalidate(['psychometric']);
                setPsychometric(event.target.value);
              }}
            />
          </>
        )}
        {!psychometricFormat && <PsychometricScoreHelp />}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { label: 'מילולי', value: verbal, set: setVerbal, name: 'verbal' },
            { label: 'כמותי', value: quantitative, set: setQuantitative, name: 'quantitative' },
            { label: 'אנגלית', value: english, set: setEnglish, name: 'english' },
          ].map((field) => (
            <label
              key={field.name}
              className="min-w-0 text-sm"
              htmlFor={`psychometric-${field.name}`}
            >
              {field.label}
              <input
                id={`psychometric-${field.name}`}
                name={field.name}
                className="sekhem-input mt-1"
                type="number"
                min={50}
                max={150}
                step={1}
                required={!!psychometricFormat}
                inputMode="numeric"
                dir="ltr"
                value={field.value}
                onChange={(event) => {
                  invalidate(['psychometric']);
                  field.set(event.target.value);
                }}
              />
            </label>
          ))}
        </div>
        {psychometricFormat && chosen.some((row) => row.institutionId === 'technion') && (
          <TechnionScore
            verbal={Number(verbal)}
            quantitative={Number(quantitative)}
            english={Number(english)}
          />
        )}
        <details className="mt-4" open={showProgramPicker}>
          <summary className="min-h-11 cursor-pointer content-center py-2 text-sm">
            בחירת תחום לימודים
          </summary>
          <label className="block text-sm">
            תוכנית לימודים
            <select
              className="sekhem-input mt-1"
              value={selectionValue}
              onChange={(event) => {
                invalidate();
                const selected = programs.find(({ value }) => value === event.target.value);
                setProgramId(selected?.offering.programId ?? event.target.value);
                setInstitutionId(selected?.offering.institutionId);
                setRequiredKeys([]);
                setMedicineValues({});
                setMedicineRequired([]);
              }}
            >
              <option value="">כל התוכניות</option>
              {genericSelection && (
                <option value={programId}>{genericSelection.programName} · כל המוסדות</option>
              )}
              {programs.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </details>
        <MedicineAcademicFields
          required={medicineRequired}
          values={medicineValues}
          disabled={busy}
          onChange={(key, value) => {
            invalidate();
            setMedicineValues((current) => ({ ...current, [key]: value }));
          }}
        />
        <RequiredAdmissionsInputs
          keys={requiredKeys}
          values={haifaValues}
          bagrutSubjectRecord={buildBagrutSubjectRecord({
            sectorLabel: sector,
            certificateType: certificate,
            complete: true,
            subjects: subjectRowValues(rows),
          })}
          onBagrutFocus={() => focusResultInput({ inputId: 'sekhem-bagrut-subjects' })}
          onChange={(key, value) => {
            invalidate();
            setHaifaValues((current) => ({ ...current, [key]: value }));
          }}
          disabled={busy}
        />
        {error && (
          <p role="alert" className="mt-4 text-sm text-[#8c2438]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="way-button-primary mt-5 min-h-12 w-full px-5 py-3"
        >
          {busy ? 'מחשבים…' : 'חשבו את הסכם שלי'}
        </button>
        {profileEntry &&
          restoredFor &&
          (saving || profileInputsChanged(formInputs, profileEntry.saved)) && (
            <button
              type="button"
              disabled={saving}
              className="journey-text-button mt-2"
              onClick={saveProfile}
            >
              עדכון הפרופיל
            </button>
          )}
        {saveMessage && <p role="status">{saveMessage}</p>}
        {busy && (
          <p role="status" className="sr-only">
            החישוב מתבצע
          </p>
        )}
        <p className="mt-3 text-sm text-(--text-body)">חינם, בלי הרשמה</p>
      </form>
      {reports.length > 0 && (
        <SekhemResults
          reports={reports}
          offerings={chosen}
          onInputFocus={focusResultInput}
          onEnquiry={(offering, report) => setEnquiry({ offering, report })}
        />
      )}
      {!busy && failedIds.length > 0 && (
        <button
          className="way-button-secondary mt-4 px-5 py-3"
          onClick={() => void calculate(failedIds)}
        >
          לנסות שוב
        </button>
      )}
      {enquiry && (
        <EnquiryForm
          programId={enquiry.offering.programId}
          institutionId={enquiry.offering.institutionId}
          title={`${enquiry.offering.programName} · ${enquiry.offering.institutionName}`}
          surface="sekhem_calculator"
          evaluationInput={{ ...enquiry.report.input, degreeId: enquiry.offering.programId }}
          onBack={() => setEnquiry(null)}
        />
      )}
    </>
  );
}

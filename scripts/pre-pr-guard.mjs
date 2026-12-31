#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { disallowedPdfPaths } from './pdf-location-guard.mjs';

import { findProductionSensitivePaths } from './production-sensitive-paths.mjs';

const rootDir = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));

const highRiskPathPatterns = [
  /^AGENTS\.md$/,
  /^vercel\.json$/,
  /^\.codex\//,
  /^\.githooks\//,
  /^\.github\/workflows\//,
  /^scripts\/seed-catalogue\.mjs$/,
  /^scripts\/derive-monday-admissions-evidence\.mjs$/,
  /^docs\/admissions-coverage\//,
  /^src\/app\/api\/catalog\//,
  /^src\/app\/internal\//,
  /^src\/components\/CalculatorResults\./,
  /^src\/components\/LandingPage\./,
  /^src\/components\/(StudyJourney|JourneyExactGrades|EnquiryForm|AdmissionRequirements|RequirementTiles)\./,
  /^src\/lib\/(studyJourney|bagrutPdf|requirementTiles|requirementTileOverrides)\./,
  /^src\/app\/api\/enquiries\//,
  /^src\/app\/api\/threshold-alerts\//,
  /^src\/app\/threshold-alerts\//,
  /^src\/components\/ThresholdAlert/,
  /^src\/lib\/thresholdAlerts/,
  /^src\/server\/threshold-alerts\//,
  /^src\/data\/admissions\//,
  /^src\/data\/degrees\//,
  /^src\/db\//,
  /^src\/server\/enquiries\//,
  /^src\/lib\/(leadAttribution|sessionAttribution)\./,
  /^supabase\/packets\//,
  /^src\/env(\.test)?\.ts$/,
  /^src\/lib\/calculatorInstitutions\./,
  /^src\/lib\/catalogueStatic\./,
  /^src\/server\/admissions\//,
  /^src\/server\/catalogue\//,
  /^src\/server\/data-health\//,
  /^src\/types\/admissionsEvaluation\.ts$/,
  /^src\/app\/sekhem-calculator\//,
  /^src\/components\/sekhem\//,
  /^src\/app\/api\/admissions\/evaluate\//,
  /^src\/lib\/(sekhemCalculator|admissionsEvaluationSerialization|publishedCompositeThresholds)/,
];

const operationalReadGrants = {
  app_runtime: [
    'admission_alternative_paths',
    'admission_facts',
    'admissions_source_candidates',
    'source_freshness_checks',
    'source_freshness_states',
    'bagrut_profile_versions',
    'admission_publication_attempts',
    'admission_release_items',
    'admission_releases',
    'admission_target_transitions',
    'admission_alert_baseline_history',
    'admission_alert_email_preferences',
    'admission_alert_outbox',
    'admission_alert_subscriptions',
    'admission_alert_transition_work',
    'admission_alert_webhook_events',
    'admission_review_runs',
  ],
  ops_readonly: [
    'ingestion_sources',
    'ingestion_jobs',
    'review_items',
    'admission_alternative_paths',
    'admission_facts',
    'admissions_source_candidates',
    'source_freshness_checks',
    'source_freshness_states',
    'bagrut_profile_versions',
    'admission_publication_attempts',
    'admission_release_items',
    'admission_releases',
    'admission_target_transitions',
    'admission_alert_baseline_history',
    'admission_alert_email_preferences',
    'admission_alert_outbox',
    'admission_alert_subscriptions',
    'admission_alert_transition_work',
    'admission_alert_webhook_events',
    'admission_review_runs',
  ],
};

const targetedTests = [
  'src/data/degrees/index.test.ts',
  'src/data/admissions/catalogueContentRepair.test.ts',
  'src/lib/seo/seo.test.ts',
  'src/lib/requirementTiles.test.ts',
  'src/components/RequirementTiles.test.tsx',
  'src/components/AdmissionRequirements.test.tsx',
  'src/components/AdmissionRequirements.biuFloors.test.tsx',
  'src/components/StudyJourney.account.test.tsx',
  'src/lib/studyJourney.test.ts',
  'src/components/StudyJourney.ux-p1.test.tsx',
  'src/components/JourneyExactGrades.test.tsx',
  'src/app/app/calculator/page.test.tsx',
  'src/lib/haifaOfficialUrls.test.ts',
  'src/server/catalogue/serializers.test.ts',
  'src/lib/__tests__/StudyJourney.technionWinter.test.tsx',
  'scripts/check-haifa-official-urls.test.ts',
  'src/lib/bagrutPdf.test.ts',
  'src/utils/bagrutSubjectRecord.test.ts',
  'src/lib/bagrutPdf.pipeline.test.ts',
  'src/lib/bagrutPdf.ocr.test.ts',
  'src/lib/bagrutPdfFontRepair.test.ts',
  'scripts/pdf-location-guard.test.ts',
  'src/components/EnquiryForm.test.tsx',
  'src/app/api/enquiries/route.test.ts',
  'src/server/enquiries/repository.test.ts',
  'src/server/enquiries/notifications.test.ts',
  'src/db/migrations/enquiriesRls.test.ts',
  'src/db/migrations/thresholdAlertSignupsRls.test.ts',
  'src/lib/thresholdAlerts.test.ts',
  'src/components/ThresholdAlertSignup.test.tsx',
  'src/app/api/threshold-alerts/route.test.ts',
  'src/server/threshold-alerts/repository.test.ts',
  'src/server/threshold-alerts/messages.test.ts',
  'src/app/api/threshold-alerts/unsubscribe/route.test.ts',
  'src/app/threshold-alerts/unsubscribe/route.test.ts',
  'src/lib/posthogPrivacy.test.ts',
  'src/lib/leadAttribution.test.ts',
  'src/lib/enquirySourcePath.test.ts',
  'src/lib/sessionAttribution.analytics.test.ts',
  'src/server/enquiries/monday.test.ts',
  'src/server/enquiries/scoreBands.test.ts',
  'src/proxy.test.ts',
  'src/data/admissions/mondayEvidence.test.ts',
  'src/data/admissions/formulaBackedPairInventory.test.ts',
  'src/data/admissions/formulaBackedVerificationLedger.test.ts',
  'src/server/admissions/catalogueEvidenceCoverage.test.ts',
  'src/lib/admissionsCoverageRetirement.test.ts',
  'src/lib/admissionsEvaluationSerialization.test.ts',
  'src/app/api/admissions/evaluate/serialization.test.ts',
  'src/app/sekhem-calculator/page.test.tsx',
  'src/components/BagrutSubjectRows.test.tsx',
  'src/components/HaifaQualificationFields.filtered.test.tsx',
  'src/components/sekhem/SekhemCalculator.test.tsx',
  'src/components/sekhem/RequiredAdmissionsInputs.test.tsx',
  'src/components/sekhem/SekhemResults.test.tsx',
  'src/components/sekhem/SekhemResults.mapping.test.tsx',
  'src/lib/sekhemCalculator.test.ts',
  'src/lib/sekhemCalculatorGuard.test.ts',
  'src/lib/publishedCompositeThresholds.test.ts',
  'src/lib/seo/sekhemThresholdLinks.test.tsx',
  'src/server/admissions/capabilityMatrix.test.ts',
  'src/server/admissions/evaluator.test.ts',
  'src/server/admissions/evaluationInputs.test.ts',
  'src/lib/admissionsEvaluationClient.test.ts',
  'src/components/AppExperience.test.tsx',
  'src/server/admissions/evaluationSnapshot.test.ts',
  'src/server/admissions/rateLimit.test.ts',
  'src/server/admissions/tauPhysiotherapyEvaluation.test.ts',
  'src/server/admissions/colmanBagrutEvaluation.test.ts',
  'src/server/admissions/colmanPublishedRoutesEvaluation.test.ts',
  'src/server/admissions/reichmanPublishedRoutesEvaluation.test.ts',
  'src/server/admissions/telhaiPublishedRoutesEvaluation.test.ts',
  'src/server/admissions/onoPublishedRoutesEvaluation.test.ts',
  'src/server/admissions/ruppinComputerScienceEvaluation.test.ts',
  'src/app/api/admissions/evaluate/batchA.test.ts',
  'src/server/admissions/batchBManualPathEvaluation.test.ts',
  'src/app/api/admissions/evaluate/batchB.test.ts',
  'src/server/admissions/batchCUnsupportedPathEvaluation.test.ts',
  'src/app/api/admissions/evaluate/batchC.test.ts',
  'src/server/admissions/mtaComputerScienceEvaluation.test.ts',
  'src/server/admissions/mtaPublishedRoutesEvaluation.test.ts',
  'src/server/admissions/mtaCombinedScore.test.ts',
  'src/server/admissions/biuPublishedRoutesEvaluation.test.ts',
  'src/server/admissions/biuLawChannels.test.ts',
  'src/server/admissions/biuFloorChannels.test.ts',
  'src/app/api/admissions/evaluate/biu.test.ts',
  'src/app/api/admissions/evaluate/mta.test.ts',
  'src/app/api/admissions/evaluate/afeka.test.ts',
  'src/server/admissions/officialRequirements4.test.ts',
  'src/server/admissions/officialRequirements5.test.ts',
  'src/server/admissions/bguEngineeringPolicy.test.ts',
  'src/server/admissions/tauComputerSciencePolicy.test.ts',
  'src/server/admissions/bguQuantitativeRoutes.test.ts',
  'src/server/admissions/tauManagementPolicy.test.ts',
  'src/server/ingestion/adapters/tauAdmissions.test.ts',
  'src/server/ingestion/adapters/bguAdmissions.test.ts',
  'src/server/admissions/bguPsychologyRoutes.test.ts',
  'src/server/admissions/hujiMedicinePolicy.test.ts',
  'src/server/ingestion/adapters/hujiAdmissions.test.ts',
  'src/components/AcademicProfileForm.test.tsx',
  'src/server/admissions/bguHealthRoutes.test.ts',
  'src/server/admissions/bguSocialScienceRoutes.test.ts',
  'src/server/ingestion/adapters/technionAdmissions.test.ts',
  'src/server/admissions/technionWinterThresholds.test.ts',
  'src/server/ingestion/adapters/haifaAdmissions.test.ts',
  'src/server/admissions/haifaProgrammePolicy.test.ts',
  'src/server/admissions/verification/programVerification.test.ts',
  'src/server/ingestion/admissionsLiveProofRunner.test.ts',
  'src/server/admissions/admissionsReleasePublisher.test.ts',
  'src/server/admissions/productionSchemaPreflight.test.ts',
  'src/db/migrations/freshnessReviewHandoffAccessRls.test.ts',
  'src/server/admissions/rateLimit.test.ts',
  'src/server/admissions/e2eSmokeWorkflow.test.ts',
  'scripts/lib/production-schema-snapshot.test.ts',
  'src/server/admissions/productionSensitivePaths.test.ts',
  'src/server/catalogue/queries.test.ts',
  'src/server/data-health/queries.test.ts',
  'src/db/seeds/catalogueSeed.test.ts',
  'src/db/seeds/mtaCatalogueMirror.test.ts',
  'src/components/CalculatorResults.test.tsx',
  'src/components/LandingPage.test.tsx',
  'src/app/internal/data-health/page.test.tsx',
  'src/app/internal/data-health/DataHealthDashboard.test.tsx',
  'src/app/api/catalog/programs/route.test.ts',
  'src/app/api/catalog/institutions/route.test.ts',
  'src/app/api/admissions/evaluate/route.test.ts',
  'src/app/api/admissions/evaluate/bugsFirst.test.ts',
  'src/app/api/admissions/evaluate/engineeringMath.test.ts',
  'src/app/api/admissions/evaluate/uxFollowups.test.ts',
  'src/app/api/admissions/evaluate/sekhemCalculatorGap.test.ts',
  'src/app/api/admissions/evaluate/rulingsHaifaTau.test.ts',
  'src/data/admissions/publicCatalogueCopy.test.ts',
  'src/lib/__tests__/TechnionMedicineComparison.test.tsx',
  'src/data/admissions/engineeringMathRequirements.test.ts',
  'src/app/api/admissions/evaluate/aliases.test.ts',
  'src/app/api/admissions/evaluate/reichman.test.ts',
  'src/app/api/profile/route.test.ts',
  'src/server/user/profile.test.ts',
  'src/server/user/profileSchema.test.ts',
  'src/server/user/migration.test.ts',
  'src/server/admission-alerts/profileRefresh.test.ts',
  'src/server/admission-alerts/transitionProcessor.test.ts',
  'src/server/admission-alerts/deliveryWorker.test.ts',
  'src/server/admission-alerts/deliveryPreparation.test.ts',
  'src/components/AdmissionAlertManager.test.tsx',
  'src/app/api/admission-alerts/route.test.ts',
  'src/app/api/admission-alerts/[subscriptionId]/route.test.ts',
  'src/app/api/_lib/auth.test.ts',
  'src/server/admission-alerts/resendProvider.test.ts',
  'src/server/admission-alerts/webhookService.test.ts',
  'src/app/api/admission-alerts/webhooks/resend/route.test.ts',
  'src/app/api/admission-alerts/unsubscribe/route.test.ts',
  'src/server/admission-alerts/deliveryRuntime.test.ts',
  'src/server/admission-alerts/transitionWork.test.ts',
  'src/server/admission-alerts/subscriptionService.test.ts',
  'src/server/admission-alerts/baselineEvaluator.test.ts',
  'src/server/admission-alerts/processingRuntime.test.ts',
];

const admissionsGeneratedFiles = [
  'docs/admissions-coverage/missing-official-rules.md',
  'docs/admissions-coverage/monday-evidence-summary.md',
  'src/data/admissions/mondayEvidence.generated.ts',
];
const mondayAdmissionsRawExportPath = join(rootDir, 'scratch/monday-admissions-updates.json');

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    stdio: options.capture ? 'pipe' : 'inherit',
  });

  if (options.capture) {
    return result.status === 0 ? result.stdout.trim() : null;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function git(args) {
  return run('git', args, { capture: true });
}

function splitLines(output) {
  return output ? output.split(/\r?\n/).filter(Boolean) : [];
}

function getBaseRef() {
  const envBaseRef = process.env.BASE_REF?.trim();
  if (envBaseRef) {
    return envBaseRef;
  }

  const remoteMain = git(['rev-parse', '--verify', 'origin/main']);
  if (remoteMain) {
    const mergeBase = git(['merge-base', 'HEAD', 'origin/main']);
    if (mergeBase) {
      return mergeBase;
    }
  }

  return git(['rev-parse', '--verify', 'HEAD~1']);
}

function getChangedFiles() {
  const baseRef = getBaseRef();
  const committed = baseRef ? splitLines(git(['diff', '--name-only', `${baseRef}...HEAD`])) : [];
  const staged = splitLines(git(['diff', '--cached', '--name-only']));
  const unstaged = splitLines(git(['diff', '--name-only']));
  const untracked = splitLines(git(['ls-files', '--others', '--exclude-standard']));

  return [...new Set([...committed, ...staged, ...unstaged, ...untracked])].sort();
}

function isHighRiskPath(filePath) {
  return highRiskPathPatterns.some((pattern) => pattern.test(filePath));
}

function readMigrationStatements() {
  const migrationsDir = join(rootDir, 'src/db/migrations');
  if (!existsSync(migrationsDir)) {
    return [];
  }

  return readdirSync(migrationsDir)
    .filter((fileName) => fileName.endsWith('.sql'))
    .sort()
    .flatMap((fileName) => {
      const sql = readFileSync(join(migrationsDir, fileName), 'utf8');
      return sql
        .split(/-->\s*statement-breakpoint/)
        .map((statement) => statement.trim())
        .filter(Boolean);
    });
}

function assertOperationalGrants() {
  const grantStatements = readMigrationStatements().filter((statement) =>
    /\bGRANT\s+[\s\S]*?\bSELECT\b[\s\S]*?\bON\s+TABLE\b/i.test(statement),
  );
  const missing = [];

  for (const [role, tables] of Object.entries(operationalReadGrants)) {
    for (const table of tables) {
      const tablePattern = new RegExp(`"${table}"|\\b${table}\\b`, 'i');
      const rolePattern = new RegExp(`\\bTO\\s+[^;]*\\b${role}\\b`, 'i');
      const hasGrant = grantStatements.some(
        (statement) => tablePattern.test(statement) && rolePattern.test(statement),
      );

      if (!hasGrant) {
        missing.push(`${table} -> ${role}`);
      }
    }
  }

  if (missing.length > 0) {
    console.error('Missing operational SELECT grants in migrations:');
    for (const item of missing) {
      console.error(`  - ${item}`);
    }
    console.error(
      'Add a migration granting runtime read access before pushing catalogue or data-health changes.',
    );
    process.exit(1);
  }
}

function assertAdmissionsEvidenceFresh() {
  console.log('Pre-PR guard: verifying committed Monday admissions evidence.');
  run('npm', ['run', 'monday:verify-admissions-evidence']);

  if (existsSync(mondayAdmissionsRawExportPath)) {
    console.log('Pre-PR guard: regenerating Monday admissions evidence.');
    run('npm', ['run', 'monday:derive-admissions-evidence']);

    console.log('Pre-PR guard: checking generated admissions evidence drift.');
    run('git', ['diff', '--exit-code', '--', ...admissionsGeneratedFiles]);
  } else {
    console.log(
      'Pre-PR guard: raw Monday export not found; skipping local regeneration drift check.',
    );
  }
}

function assertPdfLocations() {
  const tracked = git(['ls-files', '-z']);
  if (tracked === null) {
    console.error('Pre-PR guard: could not inspect tracked PDF locations.');
    process.exit(1);
  }
  if (disallowedPdfPaths(tracked.split('\0').filter(Boolean)).length > 0) {
    console.error(
      'Pre-PR guard: PDF outside approved fixture/admissions directories. Remove it from the index.',
    );
    process.exit(1);
  }
}

console.log('Pre-PR guard: checking PDF locations.');
assertPdfLocations();

console.log('Pre-PR guard: checking sitemap content date freshness.');
run('node', ['scripts/check-sitemap-dates.mjs', '--include-working-tree']);

const changedFiles = getChangedFiles();
const highRiskChanges = [
  ...new Set([
    ...changedFiles.filter(isHighRiskPath),
    ...findProductionSensitivePaths(changedFiles),
  ]),
].sort();

console.log('Pre-PR guard: checking migration grants.');
assertOperationalGrants();

console.log('Pre-PR guard: running migration consistency check.');
run('npm', ['run', 'db:migrate:check']);

console.log('Pre-PR guard: running catalogue seed dry-run.');
run('npm', ['run', 'db:seed:dry-run']);

if (highRiskChanges.length > 0) {
  console.log('Pre-PR guard: high-risk production paths changed:');
  for (const filePath of highRiskChanges) {
    console.log(`  - ${filePath}`);
  }

  assertAdmissionsEvidenceFresh();

  console.log('Pre-PR guard: running targeted catalogue/data-health/calculator tests.');
  run('npm', ['test', '--', ...targetedTests]);
} else {
  console.log('Pre-PR guard: no high-risk production paths changed.');
}

console.log('Pre-PR guard passed.');

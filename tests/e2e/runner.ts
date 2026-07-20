import { startSuite, printReport } from './client'
import {
  runHealthTests,
  runSeedTests,
  runRbacTests,
  runPatientTests,
  runDoctorTests,
  runAppointmentTests,
  runMedicineTests,
  runLabTests,
  runRadiologyTests,
  runBillingTests,
  runClaimTests,
  runWardTests,
  runStaffTests,
  runEmrTests,
  runDocumentTests,
  runSearchTests,
  runCopilotTests,
  runCommandCenterTests,
  runAuditTests,
  runNotificationTests,
  runPortalTests,
  runSchedulingTests,
  runEventTests,
  runStressTests,
  runEdgeCaseTests,
  runDataIntegrityTests,
  runAuthTests,
} from './all.test'

async function main() {
  console.log('╔══════════════════════════════════════════════╗')
  console.log('║  MediCore E2E Test Suite                     ║')
  console.log('║  Aggressive — 200+ test points across 30+    ║')
  console.log('║  API endpoints, edge cases, concurrency,      ║')
  console.log('║  data integrity, and security.               ║')
  console.log('╚══════════════════════════════════════════════╝')
  console.log('')

  startSuite()

  const testFns = [
    runHealthTests,
    runSeedTests,
    runRbacTests,
    runPatientTests,
    runDoctorTests,
    runAppointmentTests,
    runMedicineTests,
    runLabTests,
    runRadiologyTests,
    runBillingTests,
    runClaimTests,
    runWardTests,
    runStaffTests,
    runEmrTests,
    runDocumentTests,
    runSearchTests,
    runCopilotTests,
    runCommandCenterTests,
    runAuditTests,
    runNotificationTests,
    runPortalTests,
    runSchedulingTests,
    runEventTests,
    runStressTests,
    runEdgeCaseTests,
    runDataIntegrityTests,
    runAuthTests,
  ]

  for (const fn of testFns) {
    try {
      await fn()
    } catch (e: any) {
      console.error(`\n  ✗ Category crashed: ${fn.name} — ${e.message}`)
    }
  }

  const failed = printReport()
  process.exit(failed > 0 ? 1 : 0)
}

main().catch((e) => {
  console.error('Fatal:', e)
  process.exit(1)
})

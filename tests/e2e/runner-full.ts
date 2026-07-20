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
  console.log('║  MediCore FULL E2E Test Suite               ║')
  console.log('║  All categories including stress & integrity ║')
  console.log('╚══════════════════════════════════════════════╝')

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
    try { await fn() }
    catch (e: any) { console.error(`\n  ✗ ${fn.name} crashed: ${e.message}`) }
  }

  const failed = printReport()
  process.exit(failed > 0 ? 1 : 0)
}

main().catch(console.error)

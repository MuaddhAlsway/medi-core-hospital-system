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
} from './all.test'

async function main() {
  console.log('╔══════════════════════════════════════════════╗')
  console.log('║  MediCore E2E — Pre-Stress Suite            ║')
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
  ]

  for (const fn of testFns) {
    try { await fn() }
    catch (e: any) { console.error(`\n  ✗ ${fn.name} crashed: ${e.message}`) }
  }

  const failed = printReport()
  console.log(`\nPre-stress suite complete. Failures: ${failed}`)
}

main().catch(console.error)

import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminDesk } from './AdminDesk';
import { CatalogScreen } from './CatalogScreen';
import { JobDetailScreen } from './JobDetailScreen';
import { KolShell } from './KolShell';
import { KolStudioScreen } from './KolStudioScreen';
import { MyJobsScreen } from './MyJobsScreen';
import { ReviewDesk } from './ReviewDesk';
import { WorkScreen } from './WorkScreen';

/** Mounted at /kol/* behind ProtectedRoute. Live API (hots_jobmarketplace pilot endpoints), not the dummy workspace. */
export default function KolPilotApp() {
  return (
    <KolShell>
      <Routes>
        <Route index element={<Navigate to="jobs" replace />} />
        <Route path="jobs" element={<CatalogScreen />} />
        <Route path="jobs/:jobId" element={<JobDetailScreen />} />
        <Route path="mine" element={<MyJobsScreen />} />
        <Route path="mine/:applicationId" element={<WorkScreen />} />
        <Route path="studio" element={<KolStudioScreen mode="creator" />} />
        <Route path="admin" element={<AdminDesk />} />
        <Route path="admin/review" element={<ReviewDesk />} />
        <Route path="*" element={<Navigate to="jobs" replace />} />
      </Routes>
    </KolShell>
  );
}

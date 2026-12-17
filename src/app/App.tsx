import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './AppContext';
import { AppShell } from '../components/layout/AppShell';
import { ToastProvider } from '../components/ui/ToastProvider';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage, RegisterPage } from '../pages/AuthPages';
import { CitizenDashboardPage } from '../pages/CitizenDashboardPage';
import { ReportIssuePage } from '../pages/ReportIssuePage';
import { LiveMapPage } from '../pages/LiveMapPage';
import { IssuesListPage } from '../pages/IssuesListPage';
import { IssueDetailPage } from '../pages/IssueDetailPage';
import { MissingListPage } from '../pages/MissingListPage';
import { MissingDetailPage } from '../pages/MissingDetailPage';
import { ReportMissingPage } from '../pages/ReportMissingPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { OfficerDashboardPage } from '../pages/OfficerDashboardPage';
import { AnalyticsPage } from '../pages/AnalyticsPage';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppProvider>
          <AppShell>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/dashboard" element={<CitizenDashboardPage />} />
              <Route path="/map" element={<LiveMapPage />} />
              <Route path="/report" element={<ReportIssuePage />} />
              <Route path="/issues" element={<IssuesListPage />} />
              <Route path="/issues/:id" element={<IssueDetailPage />} />
              <Route path="/missing" element={<MissingListPage />} />
              <Route path="/missing/report" element={<ReportMissingPage />} />
              <Route path="/missing/:id" element={<MissingDetailPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/officer" element={<OfficerDashboardPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        </AppProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

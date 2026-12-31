import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { SessionProvider, useSession } from './lib/session';
import { AppShell } from './ui/AppShell';

const HomePage = lazy(() => import('./pages/Home').then((m) => ({ default: m.HomePage })));
const TrySamplePage = lazy(() => import('./pages/TrySample').then((m) => ({ default: m.TrySamplePage })));
const SignInPage = lazy(() => import('./pages/SignIn').then((m) => ({ default: m.SignInPage })));
const ChildSignInPage = lazy(() => import('./pages/ChildSignIn').then((m) => ({ default: m.ChildSignInPage })));
const HelpPage = lazy(() => import('./pages/Help').then((m) => ({ default: m.HelpPage })));
const AccountPage = lazy(() => import('./pages/Help').then((m) => ({ default: m.AccountPage })));
const NotFoundPage = lazy(() => import('./pages/Help').then((m) => ({ default: m.NotFoundPage })));
const LearnTodayPage = lazy(() => import('./pages/Learn').then((m) => ({ default: m.LearnTodayPage })));
const SkillsPage = lazy(() => import('./pages/Learn').then((m) => ({ default: m.SkillsPage })));
const PracticeRoute = lazy(() => import('./pages/PracticeRoute'));
const HomeworkListPage = lazy(() => import('./pages/Learn').then((m) => ({ default: m.HomeworkListPage })));
const HomeworkRunRoute = lazy(() => import('./pages/HomeworkRunRoute'));
const ProgressPage = lazy(() => import('./pages/Learn').then((m) => ({ default: m.ProgressPage })));
const ParentChildrenPage = lazy(() => import('./pages/Parent').then((m) => ({ default: m.ParentChildrenPage })));
const ParentAssignmentsPage = lazy(() => import('./pages/Parent').then((m) => ({ default: m.ParentAssignmentsPage })));
const ParentQuestionsPage = lazy(() => import('./pages/Parent').then((m) => ({ default: m.ParentQuestionsPage })));
const WorksheetsPage = lazy(() => import('./pages/Parent').then((m) => ({ default: m.WorksheetsPage })));
const ReportsPage = lazy(() => import('./pages/Parent').then((m) => ({ default: m.ReportsPage })));

function RequireChild({ children }: { children: ReactNode }) {
  const { child, loading } = useSession();
  if (loading) return <p>Loading...</p>;
  if (!child) return <Navigate to="/child-signin" replace />;
  return children;
}

function RequireParent({ children }: { children: ReactNode }) {
  const { parent, loading } = useSession();
  if (loading) return <p>Loading...</p>;
  if (!parent) return <Navigate to="/signin" replace />;
  return children;
}

function PracticeRouteWrapper() {
  const { skillId } = useParams();
  return <PracticeRoute skillId={skillId || ''} />;
}

export default function App() {
  useEffect(() => {
    const theme = localStorage.getItem('abacus.theme');
    if (theme) document.documentElement.dataset.theme = theme;
  }, []);

  return (
    <SessionProvider>
      <BrowserRouter>
        <Suspense fallback={<p>Loading...</p>}>
          <Routes>
            <Route element={<AppShell area="guest" />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/try" element={<TrySamplePage />} />
              <Route path="/signin" element={<SignInPage />} />
              <Route path="/child-signin" element={<ChildSignInPage />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
            <Route element={<RequireChild><AppShell area="child" /></RequireChild>}>
              <Route path="/learn" element={<LearnTodayPage />} />
              <Route path="/learn/skills" element={<SkillsPage />} />
              <Route path="/learn/practice/:skillId" element={<PracticeRouteWrapper />} />
              <Route path="/learn/homework" element={<HomeworkListPage />} />
              <Route path="/learn/homework/:assignmentId" element={<HomeworkRunRoute />} />
              <Route path="/learn/progress" element={<ProgressPage />} />
            </Route>
            <Route element={<RequireParent><AppShell area="parent" /></RequireParent>}>
              <Route path="/parent" element={<ParentChildrenPage />} />
              <Route path="/parent/assignments" element={<ParentAssignmentsPage />} />
              <Route path="/parent/questions" element={<ParentQuestionsPage />} />
              <Route path="/parent/worksheets" element={<WorksheetsPage />} />
              <Route path="/parent/reports" element={<ReportsPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </SessionProvider>
  );
}

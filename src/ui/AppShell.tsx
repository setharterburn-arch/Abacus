import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, ClipboardList, Home, LineChart, Users, FileText, PenLine, Printer, CircleHelp, UserRound } from 'lucide-react';
import { useSession } from '../lib/session';
import styles from './shell.module.css';

const childTabs = [
  { to: '/learn', label: 'Today', icon: Home },
  { to: '/learn/skills', label: 'Skills', icon: BookOpen },
  { to: '/learn/homework', label: 'Homework', icon: ClipboardList },
  { to: '/learn/progress', label: 'Progress', icon: LineChart },
];

const parentTabs = [
  { to: '/parent', label: 'Children', icon: Users },
  { to: '/parent/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/parent/questions', label: 'My Questions', icon: PenLine },
  { to: '/parent/worksheets', label: 'Worksheets', icon: Printer },
  { to: '/parent/reports', label: 'Reports', icon: FileText },
];

export function AppShell({ area }: { area: 'guest' | 'child' | 'parent' }) {
  const { child, parent, clearChild } = useSession();
  const navigate = useNavigate();
  const tabs = area === 'child' ? childTabs : area === 'parent' ? parentTabs : [];

  return (
    <div className={styles.shell}>
      <a className="skip" href="#main">Skip to content</a>
      <header className={styles.header}>
        <NavLink to={area === 'child' ? '/learn' : area === 'parent' ? '/parent' : '/'} className={styles.brand}>
          <img src="/abacus_lion.png" alt="" width={36} height={36} className={styles.mascot} />
          Abacus
        </NavLink>
        <div className={styles.headerActions}>
          {area === 'guest' && (
            <>
              <NavLink to="/try">Try a sample</NavLink>
              <NavLink to="/signin">Sign in</NavLink>
            </>
          )}
          <NavLink to="/help" aria-label="Help"><CircleHelp size={22} /></NavLink>
          <NavLink to="/account" aria-label="Account"><UserRound size={22} /></NavLink>
        </div>
      </header>
      <div className={styles.body}>
        {tabs.length > 0 && (
          <nav className={styles.rail} aria-label={area === 'child' ? 'Student' : 'Parent'}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink key={tab.to} to={tab.to} end={tab.to === '/learn' || tab.to === '/parent'} className={styles.tab}>
                  <Icon size={20} />
                  <span>{tab.label}</span>
                </NavLink>
              );
            })}
          </nav>
        )}
        <main id="main" className={styles.main}>
          {area === 'child' && child && <p className={styles.who}>{child.displayName}</p>}
          {area === 'parent' && parent && <p className={styles.who}>{parent.display_name || parent.email}</p>}
          <Outlet />
          {area === 'child' && (
            <p className="no-print">
              <button type="button" className={styles.textBtn} onClick={() => { clearChild(); navigate('/'); }}>
                Leave student session
              </button>
            </p>
          )}
        </main>
      </div>
    </div>
  );
}

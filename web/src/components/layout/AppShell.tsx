import type { ComponentType, ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UnderwingLockup } from '../brand';
import { IconWarn, type IconProps } from '../icons';

export interface NavItem {
  key: string;
  label: string;
  to: string;
  Icon: ComponentType<IconProps>;
}

interface AppShellProps {
  children: ReactNode;
  navItems: NavItem[];
  releaseTo: string;
  statusLines?: string[];
  onLogout?: () => void;
}

// The desk: index tabs down the left edge, and the sheet of paper they open.
// On a phone the rail folds into a top bar and the tabs sit along the bottom edge (index.css).
export default function AppShell({ children, navItems, releaseTo, statusLines, onLogout }: AppShellProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;
  const onRelease = path === releaseTo || path.startsWith(releaseTo + '/');
  const lines = statusLines ?? [];

  return (
    <div className="app-shell">
      <a className="skip" href="#main">Skip to main content</a>
      <aside className="app-shell__sidebar">
        <button type="button" className="app-shell__brand" onClick={() => navigate(navItems[0]?.to ?? '/')}>
          <UnderwingLockup />
        </button>
        <nav className="app-shell__nav" aria-label="Sections">
          {navItems.map(item => {
            const active = path === item.to || path.startsWith(item.to + '/');
            return (
              <button
                key={item.key}
                type="button"
                className="app-shell__tab"
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(item.to)}
              >
                <item.Icon size={22} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="app-shell__foot">
          <button
            type="button"
            className="btn danger app-shell__release"
            aria-current={onRelease ? 'page' : undefined}
            onClick={() => navigate(releaseTo)}
          >
            <IconWarn size={18} />
            Release Mode
          </button>
          {lines.length > 0 && (
            <div className="app-shell__status">
              {lines.map((l, i) => (
                <span key={i}>
                  {l}
                  {i < lines.length - 1 && <br />}
                </span>
              ))}
            </div>
          )}
          {onLogout && (
            <button type="button" className="btn quiet app-shell__logout" onClick={onLogout}>
              Log out
            </button>
          )}
        </div>
      </aside>

      <main className="app-shell__main" id="main" tabIndex={-1}>
        <div className="sheet">{children}</div>
      </main>
    </div>
  );
}

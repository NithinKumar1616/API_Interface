import type { ReactNode } from 'react';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="app-icon">🚀</span>
            API Testing Studio
          </h1>
          <p className="app-subtitle">Streamlined API Testing & Management</p>
        </div>
      </header>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}


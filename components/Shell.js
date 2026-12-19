'use client';
import { Suspense, useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import PlayerBar from './PlayerBar';
import RightPanel from './RightPanel';
import { useStore } from './Store';

export default function Shell({ children }) {
  const [menu, setMenu] = useState(false);
  const { toast } = useStore();
  return (
    <div className="app">
      <Sidebar open={menu} onClose={() => setMenu(false)} />
      <div className="center">
        <Suspense fallback={<div className="topbar" />}><TopBar onMenu={() => setMenu(true)} /></Suspense>
        <main className="main">{children}</main>
      </div>
      <RightPanel />
      <PlayerBar />
      {toast && <div className="toast" key={toast.k}>{toast.msg}</div>}
    </div>
  );
}

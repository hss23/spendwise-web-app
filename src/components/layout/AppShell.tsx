import React from 'react';
import { Outlet } from 'react-router-dom';
import SideNav from './SideNav';

/**
 * Layout route for the signed-in app.
 *
 * Below `lg` this renders nothing of its own - the page keeps its full-bleed
 * mobile layout and its bottom tab bar, so mobile is pixel-identical to before.
 * From `lg` up it adds a fixed sidebar and centres page content in a readable
 * column instead of letting cards stretch across the whole screen.
 *
 * No horizontal padding is applied here: pages already supply their own, and
 * adding more would double it.
 */
const AppShell: React.FC = () => (
  <div className="min-h-screen bg-spendwise-offWhite">
    <SideNav />

    <div className="lg:pl-64">
      <main className="mx-auto w-full max-w-6xl">
        <Outlet />
      </main>
    </div>
  </div>
);

export default AppShell;

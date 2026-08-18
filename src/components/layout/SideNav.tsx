import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BadgeDollarSign,
  Calendar,
  CreditCard,
  Home,
  LineChart,
  PiggyBank,
  Settings as SettingsIcon,
  Users,
  Wallet,
} from 'lucide-react';
import UserProfileButton from '../UserProfileButton';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/transaction-history', label: 'Transactions', icon: CreditCard },
  { to: '/recurring-expenses', label: 'Recurring', icon: Calendar },
  { to: '/view-all-budgets', label: 'Budgets', icon: Wallet },
  { to: '/savings-goals', label: 'Savings Goals', icon: PiggyBank },
  { to: '/groups', label: 'Groups', icon: Users },
  { to: '/reports', label: 'Reports', icon: LineChart },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

/**
 * Desktop-only sidebar. Below `lg` it is hidden and the existing bottom tab bar
 * carries navigation instead, so the mobile layout is untouched.
 */
const SideNav: React.FC = () => {
  const { pathname } = useLocation();

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-spendwise-lightGray/60 bg-white">
      <div className="flex items-center gap-2 px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-spendwise-blue">
          <BadgeDollarSign className="h-5 w-5 text-white" />
        </div>
        <span className="text-lg font-semibold text-spendwise-darkGray">SpendWise</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          // Settings and Groups both have sub-routes (/settings/profile,
          // /groups/:id) that should keep the parent item highlighted.
          const isActive =
            pathname === to ||
            ((to === '/settings' || to === '/groups') && pathname.startsWith(to));

          return (
            <NavLink
              key={to}
              to={to}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-spendwise-blue/10 text-spendwise-blue'
                  : 'text-spendwise-gray hover:bg-spendwise-lightGray/40 hover:text-spendwise-darkGray'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-spendwise-lightGray/60 px-3 py-4">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <UserProfileButton />
          <span className="text-sm text-spendwise-gray">Account</span>
        </div>
      </div>
    </aside>
  );
};

export default SideNav;

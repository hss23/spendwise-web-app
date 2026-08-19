import React from 'react';

/**
 * Purely decorative illustration of the app for the landing page - drawn with
 * CSS/SVG rather than being a real screenshot, so it never goes stale against
 * the actual UI and needs no image assets.
 */

const CATEGORY_BARS = [
  { label: 'Food & Dining', width: '78%', color: 'bg-spendwise-blue' },
  { label: 'Transport', width: '54%', color: 'bg-spendwise-accent' },
  { label: 'Shopping', width: '36%', color: 'bg-spendwise-success' },
  { label: 'Bills', width: '22%', color: 'bg-spendwise-warning' },
];

const TREND_BARS = ['40%', '65%', '48%', '80%', '58%', '92%'];

// Circumference of the r=42 progress ring, so strokeDashoffset maps to a
// percentage without a magic number at the call site.
const RING_CIRCUMFERENCE = 2 * Math.PI * 42;
const RING_PERCENT = 68;

const DashboardMockup: React.FC = () => (
  <div className="rounded-2xl border border-spendwise-lightGray bg-white shadow-2xl overflow-hidden">
    {/* Fake browser chrome */}
    <div className="flex items-center gap-1.5 border-b border-spendwise-lightGray bg-spendwise-offWhite px-4 py-3">
      <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
      <div className="ml-3 h-5 flex-1 max-w-[220px] rounded-md bg-white border border-spendwise-lightGray" />
    </div>

    <div className="grid gap-4 p-4 sm:p-6 md:grid-cols-3">
      {/* Balance + spend-by-category */}
      <div className="md:col-span-2 space-y-4">
        <div className="rounded-xl bg-gradient-to-br from-spendwise-blue to-spendwise-darkBlue p-4 text-white">
          <p className="text-xs text-white/70">Total Balance</p>
          <p className="text-2xl font-bold">$4,820.50</p>
          <div className="mt-3 flex gap-2">
            <div className="rounded-lg bg-white/15 px-2.5 py-1 text-[10px]">Set Budget</div>
            <div className="rounded-lg bg-white/15 px-2.5 py-1 text-[10px]">Reports</div>
            <div className="rounded-lg bg-white/15 px-2.5 py-1 text-[10px]">Groups</div>
          </div>
        </div>

        <div className="rounded-xl border border-spendwise-lightGray p-4">
          <p className="mb-3 text-xs font-semibold text-spendwise-darkGray">Spending by Category</p>
          <div className="space-y-2.5">
            {CATEGORY_BARS.map((bar) => (
              <div key={bar.label} className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-[10px] text-spendwise-gray">{bar.label}</span>
                <div className="h-2 flex-1 rounded-full bg-spendwise-lightGray">
                  <div className={`h-2 rounded-full ${bar.color}`} style={{ width: bar.width }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Budget ring + monthly trend */}
      <div className="space-y-4">
        <div className="rounded-xl border border-spendwise-lightGray p-4 text-center">
          <p className="mb-2 text-xs font-semibold text-spendwise-darkGray">Monthly Budget</p>
          <div className="relative mx-auto h-24 w-24">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#F1F5F9" strokeWidth="10" />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#3B82F6"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE * (1 - RING_PERCENT / 100)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-bold text-spendwise-darkGray">{RING_PERCENT}%</span>
              <span className="text-[9px] text-spendwise-gray">used</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-spendwise-lightGray p-4">
          <p className="mb-3 text-xs font-semibold text-spendwise-darkGray">Trend</p>
          <div className="flex h-16 items-end gap-1.5">
            {TREND_BARS.map((height, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-spendwise-accent/70"
                style={{ height }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default DashboardMockup;

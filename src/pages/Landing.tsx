import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BadgeDollarSign,
  BarChart3,
  PartyPopper,
  PieChart,
  Users,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import DashboardMockup from '@/components/landing/DashboardMockup';

const FEATURES = [
  {
    icon: PieChart,
    title: 'Track every expense',
    body: 'Log spending in seconds and see exactly where your money goes, broken down by category.',
  },
  {
    icon: Wallet,
    title: 'Budgets that warn you',
    body: 'Set a limit per category and get alerted before you overspend, not after.',
  },
  {
    icon: Users,
    title: 'Split with friends',
    body: 'Share trips, rent and dinners. SpendWise works out who owes who and settles it up.',
  },
  {
    icon: BarChart3,
    title: 'Reports and insights',
    body: 'Month-over-month trends and category comparisons that show your habits changing.',
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.4 },
};

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Cosmetic only - no lookup, no persistence. Just acknowledges that someone
  // arrived via a friend's invite link.
  const referred = !!searchParams.get('ref');

  return (
    <div className="min-h-screen bg-spendwise-offWhite">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-spendwise-blue">
            <BadgeDollarSign className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold text-spendwise-darkGray">SpendWise</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate('/login')}>
            Log In
          </Button>
          <Button onClick={() => navigate('/login?mode=signup')}>Sign Up</Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-spendwise-blue to-spendwise-darkBlue text-white">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute right-[-8%] top-[-20%] h-96 w-96 rounded-full bg-white/5" />
          <div className="absolute bottom-[-30%] left-[-10%] h-80 w-80 rounded-full bg-white/5" />
        </div>

        <div className="relative mx-auto max-w-3xl px-6 py-20 text-center lg:py-28">
          {referred && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm"
            >
              <PartyPopper className="h-4 w-4" />
              A friend invited you to SpendWise
            </motion.div>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-4xl font-bold leading-tight lg:text-5xl"
          >
            Know where your money goes.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mx-auto mt-5 max-w-xl text-lg text-white/80"
          >
            Track spending, stick to budgets, and split bills with friends — without the
            spreadsheet.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"
          >
            <Button
              size="lg"
              className="bg-white text-spendwise-darkBlue hover:bg-white/90"
              onClick={() => navigate('/login?mode=signup')}
            >
              Get Started Free
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
              onClick={() => navigate('/login')}
            >
              Log In
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <motion.div {...fadeUp} className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-spendwise-darkGray lg:text-3xl">
            Everything you need to stay on top of it
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-spendwise-gray">
            Built for real spending — personal budgets and shared costs in one place.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }, i) => (
            <motion.div
              key={title}
              {...fadeUp}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-xl border border-spendwise-lightGray bg-white p-5 shadow-sm"
            >
              <div className="mb-3 inline-flex rounded-lg bg-primary/10 p-2.5">
                <Icon className="h-5 w-5 text-spendwise-blue" />
              </div>
              <h3 className="mb-1.5 font-semibold text-spendwise-darkGray">{title}</h3>
              <p className="text-sm text-spendwise-gray">{body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Product demo */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-6">
          <motion.div {...fadeUp} className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-spendwise-darkGray lg:text-3xl">
              Your whole picture, at a glance
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-spendwise-gray">
              Balance, budgets, categories and trends — all on one dashboard.
            </p>
          </motion.div>

          <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.1 }}>
            <DashboardMockup />
          </motion.div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="mx-auto max-w-3xl px-6 py-16 text-center lg:py-20">
        <motion.div {...fadeUp}>
          <h2 className="text-2xl font-bold text-spendwise-darkGray lg:text-3xl">
            Start tracking in under a minute
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-spendwise-gray">
            Free to use. No card required.
          </p>
          <Button size="lg" className="mt-7" onClick={() => navigate('/login?mode=signup')}>
            Create Your Account
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-spendwise-lightGray bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-spendwise-blue">
              <BadgeDollarSign className="h-4 w-4 text-white" />
            </div>
            <span className="font-medium text-spendwise-darkGray">SpendWise</span>
          </div>
          <p className="text-sm text-spendwise-gray">
            © {new Date().getFullYear()} SpendWise
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

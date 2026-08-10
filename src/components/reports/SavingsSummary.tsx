
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { getSavingsData } from '../../services/ExpenseService';
import { useExpenses } from '@/hooks/api/useExpenses';
import { calculateRemainingAmount } from '../../services/SavingsGoalService';
import { useActiveGoal } from '@/hooks/api/useGoals';
import { Link } from 'react-router-dom';

interface SavingsSummaryProps {
  currencySymbol: string;
}

const SavingsSummary: React.FC<SavingsSummaryProps> = ({ currencySymbol }) => {
  const { expenses, isLoading, error } = useExpenses();
  const savingsData = React.useMemo(() => getSavingsData(expenses), [expenses]);

  // Get the active savings goal
  const { activeGoal } = useActiveGoal();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-64 flex items-center justify-center">
        <p className="text-spendwise-gray">Loading savings data...</p>
      </div>
    );
  }

  if (error || !savingsData) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-64 flex items-center justify-center">
        <p className="text-spendwise-gray">No savings data available</p>
      </div>
    );
  }

  const { expenses: monthlyExpenses, savings, savingsRate, hasIncome } = savingsData;

  // Savings cannot be derived without an income figure, and there is no income
  // model yet in either the UI or the API. Say so rather than charting a zero.
  if (!hasIncome) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-64 flex flex-col items-center justify-center text-center">
        <p className="text-spendwise-darkGray font-medium mb-1">
          {currencySymbol}{monthlyExpenses} spent this month
        </p>
        <p className="text-spendwise-gray text-sm max-w-xs">
          Add your monthly income to see your savings rate.
        </p>
      </div>
    );
  }

  const data = [
    { name: 'Expenses', value: monthlyExpenses, color: '#EC4899' },
    { name: 'Savings', value: savings, color: '#10B981' },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-[350px]">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-medium mb-2">Savings Summary</h3>
        {activeGoal && (
          <Link to="/savings-goals" className="text-xs text-spendwise-blue">View Goals</Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 mb-2">
        <div className="bg-spendwise-lightGray/30 rounded-lg p-3">
          <p className="text-xs text-spendwise-gray mb-1">Current Savings Rate</p>
          <p className="text-lg font-semibold">{savingsRate}%</p>
        </div>
        <div className="bg-spendwise-lightGray/30 rounded-lg p-3">
          <p className="text-xs text-spendwise-gray mb-1">Monthly Savings</p>
          <p className="text-lg font-semibold">{currencySymbol}{savings}</p>
        </div>
      </div>
      
      {activeGoal && (
        <div className="bg-spendwise-success/10 rounded-lg p-3 mb-2">
          <div className="flex justify-between items-center">
            <p className="text-xs text-spendwise-darkGray">Goal: {activeGoal.name}</p>
            <p className="text-xs text-spendwise-success font-medium">
              {currencySymbol}{calculateRemainingAmount(activeGoal)} left
            </p>
          </div>
        </div>
      )}
      
      <ResponsiveContainer width="100%" height={activeGoal ? 180 : 200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [
              `${currencySymbol}${value}`,
              ''
            ]}
            contentStyle={{
              fontSize: '12px',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: 'none',
              padding: '8px 12px'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-4 mt-3">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-[#EC4899] mr-2"></div>
          <span className="text-xs">Expenses: {currencySymbol}{monthlyExpenses}</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-[#10B981] mr-2"></div>
          <span className="text-xs">Savings: {currencySymbol}{savings}</span>
        </div>
      </div>
    </div>
  );
};

export default SavingsSummary;

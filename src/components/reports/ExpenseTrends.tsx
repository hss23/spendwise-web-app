
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getMonthlyTrends } from '../../services/ExpenseService';
import { useExpenses } from '@/hooks/api/useExpenses';

interface ExpenseTrendsProps {
  currencySymbol: string;
  period?: 'lastSixMonths' | 'thisYear' | 'lastYear';
}

const ExpenseTrends: React.FC<ExpenseTrendsProps> = ({ currencySymbol, period = 'lastSixMonths' }) => {
  const { expenses, isLoading, error } = useExpenses();
  const trendData = React.useMemo(() => getMonthlyTrends(expenses, period), [expenses, period]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-64 flex items-center justify-center">
        <p className="text-spendwise-gray">Loading trend data...</p>
      </div>
    );
  }

  if (error || !trendData || trendData.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-64 flex items-center justify-center">
        <p className="text-spendwise-gray">No trend data available</p>
      </div>
    );
  }

  const formatYAxis = (value: number) => {
    if (value >= 1000) {
      return `${currencySymbol}${(value / 1000).toFixed(1)}K`;
    }
    return `${currencySymbol}${value}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-[350px]">
      <h3 className="text-base font-medium mb-3">Expense Trends</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart
          data={trendData}
          margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis 
            dataKey="month" 
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            padding={{ left: 10, right: 10 }}
          />
          <YAxis 
            tickFormatter={formatYAxis} 
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            formatter={(value: number) => [`${currencySymbol}${value}`, 'Total']}
            contentStyle={{
              fontSize: '12px',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: 'none',
              padding: '8px 12px'
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
          <Line 
            type="monotone" 
            dataKey="total" 
            name="Total Expenses"
            stroke="#3B82F6" 
            activeDot={{ r: 6 }} 
            strokeWidth={2}
            dot={{ r: 4, strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ExpenseTrends;

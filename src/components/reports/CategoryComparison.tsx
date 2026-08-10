
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getCategoryComparison } from '../../services/ExpenseService';
import { useExpenses } from '@/hooks/api/useExpenses';

interface CategoryComparisonProps {
  currencySymbol: string;
  period?: 'currentVsPrevious' | 'yearVsYear';
}

const CategoryComparison: React.FC<CategoryComparisonProps> = ({ currencySymbol, period = 'currentVsPrevious' }) => {
  const { expenses, isLoading, error } = useExpenses();
  const comparisonData = React.useMemo(
    () => getCategoryComparison(expenses, period),
    [expenses, period],
  );

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-64 flex items-center justify-center">
        <p className="text-spendwise-gray">Loading comparison data...</p>
      </div>
    );
  }

  if (error || !comparisonData || comparisonData.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-64 flex items-center justify-center">
        <p className="text-spendwise-gray">No comparison data available</p>
      </div>
    );
  }

  // Find the highest percentage change
  let highestChange = {
    category: '',
    percentChange: 0,
    value: 0
  };
  
  comparisonData.forEach(item => {
    const absPercentChange = Math.abs(item.percentChange);
    if (absPercentChange > Math.abs(highestChange.percentChange)) {
      highestChange = {
        category: item.category,
        percentChange: item.percentChange,
        value: item.current
      };
    }
  });

  // Format for display
  const changeDirection = highestChange.percentChange > 0 ? 'more' : 'less';
  const changeColor = highestChange.percentChange > 0 ? 'text-spendwise-danger' : 'text-spendwise-success';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 h-[400px]">
      <h3 className="text-base font-medium mb-1">Category Comparison</h3>
      {highestChange.category && (
        <p className="text-xs mb-3">
          You spent <span className={`font-medium ${changeColor}`}>
            {Math.abs(highestChange.percentChange)}% {changeDirection}
          </span> on {highestChange.category} {period === 'currentVsPrevious' ? 'this month' : 'this year'}
        </p>
      )}
      <ResponsiveContainer width="100%" height="85%">
        <BarChart
          data={comparisonData}
          margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
          barGap={0}
          barCategoryGap="15%"
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis 
            dataKey="category" 
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            tickFormatter={(value) => `${currencySymbol}${value}`} 
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            formatter={(value: number, name) => {
              return [
                `${currencySymbol}${value}`, 
                name === 'previous' ? 'Previous Period' : 'Current Period'
              ];
            }}
            contentStyle={{
              fontSize: '12px',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: 'none',
              padding: '8px 12px'
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
          <Bar 
            dataKey="previous" 
            name={period === 'currentVsPrevious' ? 'Last Month' : 'Last Year'} 
            fill="#94A3B8" 
            radius={[4, 4, 0, 0]} 
          />
          <Bar 
            dataKey="current" 
            name={period === 'currentVsPrevious' ? 'This Month' : 'This Year'} 
            fill="#3B82F6" 
            radius={[4, 4, 0, 0]} 
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryComparison;

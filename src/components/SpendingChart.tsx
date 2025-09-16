
import React, { useState, useCallback } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, Sector } from 'recharts';

interface SpendingData {
  name: string;
  value: number;
  color: string;
}

interface SpendingChartProps {
  data: SpendingData[];
  title?: string;
  height?: number;
  showPercentage?: boolean;
  showLegend?: boolean;
}

const SpendingChart: React.FC<SpendingChartProps> = ({ 
  data, 
  title, 
  height = 300, 
  showPercentage = true,
  showLegend = true
}) => {
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);
  
  const onPieEnter = useCallback((_: any, index: number) => {
    setActiveIndex(index);
  }, []);
  
  const onPieLeave = useCallback(() => {
    setActiveIndex(undefined);
  }, []);

  // Create a renderActiveShape function for better highlighting of selected segments
  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
    
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 6}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <Sector
          cx={cx}
          cy={cy}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={outerRadius + 8}
          outerRadius={outerRadius + 10}
          fill={fill}
        />
        <text x={cx} y={cy} dy={-20} textAnchor="middle" fill="#333" className="text-xs sm:text-sm font-medium">
          {payload.name}
        </text>
        {showPercentage && (
          <text x={cx} y={cy} textAnchor="middle" fill="#333" className="text-xs sm:text-sm font-bold">
            {`${(percent * 100).toFixed(0)}%`}
          </text>
        )}
        <text x={cx} y={cy} dy={showPercentage ? 20 : 0} textAnchor="middle" fill="#999" className="text-xs">
          {value}
        </text>
      </g>
    );
  };

  return (
    <div className="w-full" style={{ height: `${height}px` }}>
      {title && <h3 className="text-base font-medium text-center mb-2">{title}</h3>}
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            activeIndex={activeIndex}
            activeShape={renderActiveShape}
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            onMouseEnter={onPieEnter}
            onMouseLeave={onPieLeave}
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color} 
                stroke={entry.color}
                strokeWidth={1}
              />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [`${value}`, 'Amount']}
            labelFormatter={(name) => `${name}`}
            contentStyle={{ 
              fontSize: '12px',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: 'none',
              padding: '8px 12px'
            }}
          />
          {showLegend && (
            <Legend 
              layout="horizontal"
              verticalAlign="bottom"
              align="center"
              iconSize={10}
              iconType="circle"
              wrapperStyle={{ 
                fontSize: '11px', 
                paddingTop: '15px',
                lineHeight: '16px'
              }}
              formatter={(value, entry, index) => (
                <span className="text-spendwise-darkGray font-medium">{value}</span>
              )}
            />
          )}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SpendingChart;

import React from 'react';
import { Card, CardContent } from '@mui/material';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'blue',
  trend,
  onClick,
}) => {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      border: 'border-blue-100',
      gradient: 'from-blue-600 to-indigo-600',
    },
    emerald: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
      border: 'border-emerald-100',
      gradient: 'from-emerald-600 to-teal-600',
    },
    purple: {
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      border: 'border-purple-100',
      gradient: 'from-purple-600 to-indigo-600',
    },
    amber: {
      bg: 'bg-amber-50',
      text: 'text-amber-600',
      border: 'border-amber-100',
      gradient: 'from-amber-500 to-orange-500',
    },
    rose: {
      bg: 'bg-rose-50',
      text: 'text-rose-600',
      border: 'border-rose-100',
      gradient: 'from-rose-500 to-red-600',
    },
  };

  const scheme = colorMap[color] || colorMap.blue;

  return (
    <Card
      onClick={onClick}
      className={`card-hover border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden relative ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">{value}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-1 font-medium">{subtitle}</p>}
          </div>
          {Icon && (
            <div className={`p-3 rounded-xl ${scheme.bg} ${scheme.text} shadow-xs`}>
              <Icon size={22} />
            </div>
          )}
        </div>

        {trend && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center text-xs font-semibold">
            <span className={trend.isPositive ? 'text-emerald-600' : 'text-rose-600'}>
              {trend.value}
            </span>
            <span className="text-slate-400 ml-1.5 font-normal">{trend.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;

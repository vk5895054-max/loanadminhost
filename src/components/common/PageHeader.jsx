import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumbs, Typography, Button, Box } from '@mui/material';
import { ArrowLeft, ChevronRight } from 'lucide-react';

export const PageHeader = ({
  title,
  subtitle,
  breadcrumbs = [],
  action,
  backUrl,
}) => {
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        {breadcrumbs.length > 0 && (
          <Breadcrumbs
            separator={<ChevronRight size={14} className="text-slate-400" />}
            aria-label="breadcrumb"
            className="mb-1"
          >
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return isLast ? (
                <Typography key={crumb.label} variant="caption" className="font-semibold text-slate-700">
                  {crumb.label}
                </Typography>
              ) : (
                <span
                  key={crumb.label}
                  onClick={() => crumb.path && navigate(crumb.path)}
                  className="text-xs text-slate-500 hover:text-blue-600 cursor-pointer transition-colors"
                >
                  {crumb.label}
                </span>
              );
            })}
          </Breadcrumbs>
        )}

        <div className="flex items-center gap-3">
          {backUrl && (
            <button
              onClick={() => navigate(backUrl)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition-colors shadow-xs"
              title="Go back"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
        </div>
      </div>

      {action && <div className="flex items-center gap-3">{action}</div>}
    </div>
  );
};

export default PageHeader;

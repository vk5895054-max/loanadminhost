import React from 'react';
import { Alert, AlertTitle, Collapse } from '@mui/material';

export const AlertBanner = ({
  severity = 'info',
  title,
  message,
  onClose,
  className = '',
}) => {
  if (!message) return null;

  return (
    <div className={`mb-5 ${className}`}>
      <Alert
        severity={severity}
        onClose={onClose}
        sx={{
          borderRadius: '12px',
          border: '1px solid',
          borderColor:
            severity === 'success'
              ? '#a7f3d0'
              : severity === 'error'
              ? '#fecaca'
              : severity === 'warning'
              ? '#fde68a'
              : '#bfdbfe',
        }}
      >
        {title && <AlertTitle sx={{ fontWeight: 700 }}>{title}</AlertTitle>}
        <span className="text-sm font-medium">{message}</span>
      </Alert>
    </div>
  );
};

export default AlertBanner;

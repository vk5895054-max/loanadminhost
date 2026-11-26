import React from 'react';
import { Chip } from '@mui/material';

const statusConfig = {
  // Loan statuses
  APPLICATION_CREATED: { label: 'Application Created', color: '#6366f1', bg: '#eef2ff' },
  KYC_PENDING: { label: 'KYC Pending', color: '#f59e0b', bg: '#fef3c7' },
  KYC_COMPLETED: { label: 'KYC Verified', color: '#10b981', bg: '#ecfdf5' },
  BANK_VERIFICATION_PENDING: { label: 'Bank Verification', color: '#f59e0b', bg: '#fef3c7' },
  DISBURSED: { label: 'Disbursed', color: '#059669', bg: '#ecfdf5' },
  ACTIVE: { label: 'Active', color: '#0284c7', bg: '#f0f9ff' },
  CLOSED: { label: 'Closed / Paid Off', color: '#475569', bg: '#f1f5f9' },
  REJECTED: { label: 'Rejected', color: '#dc2626', bg: '#fef2f2' },

  // KYC statuses
  VERIFIED: { label: 'Verified', color: '#059669', bg: '#ecfdf5' },
  PENDING: { label: 'Pending', color: '#f59e0b', bg: '#fef3c7' },
  IN_PROGRESS: { label: 'In Progress', color: '#0284c7', bg: '#f0f9ff' },

  // KYC verification sources (SignCare vs Manual)
  SIGNCARE: { label: 'SignCare Verified', color: '#047857', bg: '#d1fae5' },
  MANUAL: { label: 'Manually Verified', color: '#b45309', bg: '#fef3c7' },
  MIXED: { label: 'SignCare + Manual', color: '#0369a1', bg: '#e0f2fe' },
  NONE: { label: 'Not Verified', color: '#64748b', bg: '#f1f5f9' },

  // EMI / Payment statuses
  PAID: { label: 'Paid', color: '#059669', bg: '#ecfdf5' },
  OVERDUE: { label: 'Overdue', color: '#dc2626', bg: '#fef2f2' },

  // Transaction statuses
  SUCCESS: { label: 'Success', color: '#059669', bg: '#ecfdf5' },
  FAILED: { label: 'Failed', color: '#dc2626', bg: '#fef2f2' },

  // General
  ACTIVE_USER: { label: 'Active', color: '#059669', bg: '#ecfdf5' },
  INACTIVE_USER: { label: 'Inactive', color: '#dc2626', bg: '#fef2f2' },
};

export const StatusBadge = ({ status, size = 'small' }) => {
  const config = statusConfig[status] || {
    label: status ? String(status).replace(/_/g, ' ') : 'N/A',
    color: '#475569',
    bg: '#f1f5f9',
  };

  return (
    <Chip
      size={size}
      label={config.label}
      sx={{
        backgroundColor: config.bg,
        color: config.color,
        fontWeight: 600,
        fontSize: size === 'small' ? '0.75rem' : '0.8125rem',
        border: `1px solid ${config.color}25`,
        letterSpacing: '0.02em',
      }}
    />
  );
};

export default StatusBadge;

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FileCheck2,
  CheckCircle,
  XCircle,
  ShieldCheck,
  Building,
  User,
  AlertTriangle,
  ArrowRight,
  Send,
} from 'lucide-react';
import {
  Card,
  CardContent,
  Button,
  TextField,
  CircularProgress,
} from '@mui/material';
import { loanService, userService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const ApplicationReviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchApplication = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await loanService.getLoanById(id);
      setLoan(res.loan);

      if (res.loan?.user?._id) {
        const uRes = await userService.getUserById(res.loan.user._id);
        setUserProfile(uRes);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch loan application');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const handleDecision = async (status) => {
    setError('');
    setSuccess('');

    if (status === 'REJECTED' && !rejectionReason.trim()) {
      setError('Please provide a specific rejection reason for the borrower.');
      return;
    }

    try {
      setSubmitting(true);
      await loanService.updateStatus(id, {
        status,
        rejectionReason: status === 'REJECTED' ? rejectionReason : undefined,
        adminNotes,
      });

      setSuccess(`Application marked as ${status}!`);
      setTimeout(() => {
        if (status === 'REJECTED') {
          navigate('/applications');
        } else {
          navigate(`/loans/${id}`);
        }
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to record application decision');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading application underwriting files..." />;
  if (error && !loan) return <AlertBanner severity="error" message={error} />;

  const user = { ...(userProfile?.user || {}), ...(loan?.user || {}) };
  const kyc = userProfile?.kyc || null;
  const banks = userProfile?.bankAccounts || [];
  const aadhaarNum = user.aadhaarNumber || kyc?.aadhaar?.aadhaarNumber || kyc?.aadhaar?.maskedNumber;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title={`Underwriting Review: ${loan?.referenceNumber || 'Application'}`}
        subtitle="Comprehensive assessment of borrower risk, KYC verification, and facility terms"
        backUrl="/applications"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Applications', path: '/applications' },
          { label: loan?.referenceNumber || 'Review' },
        ]}
        action={
          <Button
            variant="contained"
            color="success"
            startIcon={<Send size={16} />}
            onClick={() => navigate(`/loans/${id}/disburse`)}
            sx={{ borderRadius: '10px', fontWeight: 700 }}
          >
            Go Directly to Disburse
          </Button>
        }
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      {/* Facility Terms Card */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xl font-extrabold text-slate-900">{loan?.referenceNumber}</span>
              <StatusBadge status={loan?.status} />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Applicant: <strong className="text-slate-800">{user.name}</strong> ({user.phoneNumber})
              {aadhaarNum && (
                <> • Aadhaar: <strong className="text-slate-800 font-mono">{aadhaarNum}</strong></>
              )}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Requested Amount</span>
            <span className="text-2xl font-extrabold text-blue-700 block">
              ₹ {(loan?.amount || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-xs">
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Monthly EMI</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              ₹ {(loan?.monthlyEmi || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Tenure</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {loan?.tenureMonths} Months
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Interest Rate</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {((loan?.interestRateMonthly || 0) * 100).toFixed(1)}% p.m. ({((loan?.interestRateAnnual || 0) * 100).toFixed(1)}% p.a.)
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Total Repayment</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              ₹ {(loan?.totalRepayment || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </Card>

      {/* Verification Checklist: KYC and Bank Account */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* KYC Verification Checklist */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck size={18} className="text-blue-600" /> KYC Verification Assessment
            </h3>
            {kyc?._id && (
              <button
                onClick={() => navigate(`/kyc/${kyc._id}/review`)}
                className="text-xs font-bold text-blue-600 hover:text-blue-800"
              >
                Inspect KYC
              </button>
            )}
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-700">Aadhaar e-KYC:</span>
                {aadhaarNum && (
                  <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {aadhaarNum}
                  </span>
                )}
                {kyc?.aadhaar?.verificationSource && (
                  <span className={`text-[10px] font-bold ${kyc.aadhaar.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    ({kyc.aadhaar.verificationSource === 'SIGNCARE' ? 'SignCare' : 'Manual'})
                  </span>
                )}
              </div>
              <StatusBadge status={kyc?.aadhaar?.status || 'PENDING'} />
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-700">PAN Verification:</span>
                {kyc?.pan?.verificationSource && (
                  <span className={`text-[10px] font-bold ${kyc.pan.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    ({kyc.pan.verificationSource === 'SIGNCARE' ? 'SignCare' : 'Manual'})
                  </span>
                )}
              </div>
              <StatusBadge status={kyc?.pan?.status || 'PENDING'} />
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-700">Live Selfie / Face Match:</span>
                {kyc?.livePhoto?.verificationSource && (
                  <span className={`text-[10px] font-bold ${kyc.livePhoto.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    ({kyc.livePhoto.verificationSource === 'SIGNCARE' ? 'SignCare' : 'Manual'})
                  </span>
                )}
              </div>
              <StatusBadge status={kyc?.livePhoto?.status || 'PENDING'} />
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="font-medium text-slate-700">Overall KYC Status:</span>
              <div className="flex items-center gap-1.5">
                <StatusBadge status={kyc?.verificationSource || user.kycVerificationSource || 'NONE'} />
                <StatusBadge status={kyc?.overallStatus || 'PENDING'} />
              </div>
            </div>
          </div>
        </Card>

        {/* Bank Account Verification */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Building size={18} className="text-blue-600" /> Bank Account Penny Drop
          </h3>

          {banks.length === 0 ? (
            <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200">
              No bank account linked. Penny-drop verification must be finalized prior to disbursement.
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              {banks.map((b) => (
                <div key={b._id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">{b.bankName}</p>
                    <p className="text-slate-500 font-mono mt-0.5">{b.accountNumberMasked || `•••• ${b.accountNumberLast4}`}</p>
                    <p className="text-[11px] text-slate-400">Holder: {b.accountHolderName}</p>
                  </div>
                  <StatusBadge status={b.verificationStatus} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Decision Form Card */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-base font-bold text-slate-900">Administrative Decision & Underwriting</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Approve facility for fund release or document rejection justification
          </p>
        </div>

        <CardContent className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Underwriter Review Notes
            </label>
            <TextField
              fullWidth
              multiline
              rows={2}
              placeholder="Applicant demonstrated stable salary credits and verified identity documents..."
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Rejection Reason (Required ONLY if Rejecting Application)
            </label>
            <TextField
              fullWidth
              multiline
              rows={2}
              placeholder="e.g. Identity discrepancy on PAN card, insufficient declared income, or unverified bank account..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="outlined"
              color="error"
              disabled={submitting}
              onClick={() => handleDecision('REJECTED')}
              startIcon={<XCircle size={18} />}
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
            >
              Reject Application
            </Button>
            <Button
              variant="contained"
              color="primary"
              disabled={submitting}
              onClick={() => handleDecision('KYC_COMPLETED')}
              startIcon={<CheckCircle size={18} />}
              sx={{ borderRadius: '10px', fontWeight: 700 }}
            >
              Approve Application
            </Button>
            <Button
              variant="contained"
              color="success"
              disabled={submitting}
              onClick={() => navigate(`/loans/${id}/disburse`)}
              startIcon={<Send size={18} />}
              sx={{ borderRadius: '10px', fontWeight: 700 }}
            >
              Proceed to Disburse
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ApplicationReviewPage;

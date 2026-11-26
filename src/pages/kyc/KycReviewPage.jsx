import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  Building,
  User,
  CreditCard,
  Camera,
  Calendar,
  AlertTriangle,
  FileCheck,
  Phone,
  Mail,
  GraduationCap,
  Heart,
  IndianRupee,
  Briefcase,
  MapPin,
  Clock,
} from 'lucide-react';
import {
  Card,
  CardContent,
  Button,
  TextField,
  CircularProgress,
  Chip,
} from '@mui/material';
import { kycService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const KycReviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchKyc = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await kycService.getKycById(id);
      const kycData = res?.kyc ? res : (res?.data || res);
      setData(kycData);
      setAdminNotes(kycData.kyc?.adminNotes || '');
      setRejectionReason(kycData.kyc?.rejectionReason || '');
    } catch (err) {
      setError(err.message || 'Failed to fetch KYC records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKyc();
  }, [id]);

  const handleStepVerify = async (step, status) => {
    setError('');
    setSuccess('');
    try {
      await kycService.updateStep(id, { step, status });
      setSuccess(`Step "${step}" marked as ${status}!`);
      fetchKyc();
    } catch (err) {
      setError(err.message || `Failed to update ${step}`);
    }
  };

  const handleOverallDecision = async (overallStatus) => {
    setError('');
    setSuccess('');

    if (overallStatus === 'REJECTED' && !rejectionReason.trim()) {
      setError('Please provide a specific rejection reason for the borrower.');
      return;
    }

    try {
      setSubmitting(true);
      await kycService.updateDecision(id, {
        overallStatus,
        rejectionReason: overallStatus === 'REJECTED' ? rejectionReason : undefined,
        adminNotes,
      });

      setSuccess(`KYC overall status updated to ${overallStatus}!`);
      setTimeout(() => {
        navigate('/kyc');
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to record KYC decision');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading KYC identity dossier..." />;
  if (error && !data) return <AlertBanner severity="error" message={error} />;

  const kyc = data?.kyc || {};
  const user = kyc.user || {};
  const bankAccounts = data?.bankAccounts || [];

  const displayName = user.name || [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Borrower';
  const panDisplay = kyc.pan?.panNumber || user.panNumber || 'Not submitted';
  const aadhaarDisplay = kyc.aadhaar?.aadhaarNumber || kyc.aadhaar?.maskedNumber || user.aadhaarNumber || 'Not submitted';
  const verificationSource = kyc.verificationSource || 'NONE';

  const renderStepSourcePill = (step) => {
    const src = step?.verificationSource;
    if (!src) return null;
    const isSigncare = src === 'SIGNCARE';
    return (
      <span
        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
          isSigncare
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-amber-50 text-amber-700 border-amber-200'
        }`}
      >
        {isSigncare ? 'SignCare API' : 'Manual (Admin)'}
      </span>
    );
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title={`KYC Dossier: ${displayName}`}
        subtitle="Review Aadhaar, PAN card, live facial match, and bank account credentials"
        backUrl="/kyc"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'KYC Verifications', path: '/kyc' },
          { label: displayName },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      {/* Borrower Profile & Onboarding Summary */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-extrabold text-lg uppercase">
              {displayName.charAt(0)}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{displayName}</h2>
              <p className="text-xs text-slate-500">
                Phone: <strong className="text-slate-700">{user.phoneNumber || 'N/A'}</strong> | Email: {user.email || 'N/A'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Overall Status:</span>
            <StatusBadge status={kyc.overallStatus || 'PENDING'} size="medium" />
            <StatusBadge status={verificationSource} size="medium" />
          </div>
        </div>

        {/* SignCare vs Manual Verification Banner */}
        <div
          className={`mt-5 p-4 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            verificationSource === 'SIGNCARE'
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
              : verificationSource === 'MANUAL'
                ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                : verificationSource === 'MIXED'
                  ? 'bg-sky-50/70 border-sky-200 text-sky-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <ShieldCheck size={18} className="mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-sm">
                {verificationSource === 'SIGNCARE' && 'Verified via SignCare KYC API'}
                {verificationSource === 'MANUAL' && 'Manually Verified by Administrator'}
                {verificationSource === 'MIXED' && 'Hybrid Verification (SignCare API + Manual Admin)'}
                {verificationSource === 'NONE' && 'KYC Verification Pending (Not Yet Verified)'}
              </p>
              <p className="text-[11px] opacity-85 mt-0.5">
                {verificationSource === 'SIGNCARE' &&
                  'All completed KYC checks were authenticated automatically through SignCare verification endpoints.'}
                {verificationSource === 'MANUAL' &&
                  'Verification was approved manually via the Admin Panel without automated SignCare API completion.'}
                {verificationSource === 'MIXED' &&
                  'Some steps were verified via SignCare API and others were marked verified manually by an administrator.'}
                {verificationSource === 'NONE' &&
                  'Awaiting automated SignCare verification or manual compliance review.'}
              </p>
            </div>
          </div>
          {kyc.verifiedAt && (
            <div className="text-right flex-shrink-0">
              <span className="text-[10px] uppercase font-bold opacity-70 block">Verified On</span>
              <span className="font-semibold">{new Date(kyc.verifiedAt).toLocaleString('en-IN')}</span>
            </div>
          )}
        </div>

        {/* Detailed Onboarding & Profile Attributes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-xs">
          <div>
            <span className="text-slate-400 font-semibold uppercase block">PAN Card Number</span>
            <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">{panDisplay}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Aadhaar Number</span>
            <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">{aadhaarDisplay}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Father's Name</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">{user.fatherName || kyc.pan?.fatherName || 'Not specified'}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Date of Birth</span>
            <span className="font-semibold text-slate-700 text-sm mt-0.5 block">
              {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString('en-IN') : 'N/A'}
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-semibold uppercase block">Education</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">{user.education || 'Not specified'}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Marital Status</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">{user.maritalStatus || 'Not specified'}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Employment Type</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">{user.employmentType || 'Not specified'}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Monthly Income</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              ₹ {(user.monthlyIncome || 0).toLocaleString('en-IN')}
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-semibold uppercase block">Preferred Loan Amount</span>
            <span className="font-bold text-blue-700 text-sm mt-0.5 block">
              {user.preferredLoanAmount ? `₹ ${Number(user.preferredLoanAmount).toLocaleString('en-IN')}` : 'Not specified'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Approved Credit Limit</span>
            <span className="font-extrabold text-emerald-700 text-sm mt-0.5 block">
              ₹ {(user.creditLimit || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Onboarding Step</span>
            <span className="font-semibold text-purple-700 text-sm mt-0.5 block">{user.onboardingStep || 'N/A'}</span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Consents & Disclosures</span>
            <div className="flex flex-wrap gap-1 mt-1">
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${user.termsAccepted ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {user.termsAccepted ? '✓ Terms' : '✗ Terms'}
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${user.bureauConsent ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {user.bureauConsent ? '✓ Bureau' : '✗ Bureau'}
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${(kyc.pan?.nsdlConsent || user.panConsent) ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {(kyc.pan?.nsdlConsent || user.panConsent) ? '✓ NSDL' : '✗ NSDL'}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Verification Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Step 1: Aadhaar Card */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileCheck size={18} className="text-blue-600" /> 1. Aadhaar e-KYC Verification
              </h3>
              <div className="flex items-center gap-1.5">
                {renderStepSourcePill(kyc.aadhaar)}
                <StatusBadge status={kyc.aadhaar?.status || 'PENDING'} />
              </div>
            </div>
            <div className="mb-3 text-xs text-slate-600">
              <span className="text-slate-500 mr-2">Aadhaar Number:</span>
              <strong className="font-mono text-slate-900 font-bold text-sm tracking-wider bg-slate-100 px-2.5 py-1 rounded-md inline-block">
                {aadhaarDisplay}
              </strong>
            </div>
            {(kyc.aadhaar?.verifiedId || kyc.aadhaar?.fullName || kyc.aadhaar?.address) && (
              <div className="text-[11px] bg-slate-50 border border-slate-100 rounded-lg p-2.5 mb-2 space-y-1">
                {kyc.aadhaar?.verifiedId && (
                  <p className="font-mono text-slate-700">
                    <span className="text-slate-400">SignCare Verified ID:</span> {kyc.aadhaar.verifiedId}
                  </p>
                )}
                {kyc.aadhaar?.fullName && (
                  <p className="text-slate-700">
                    <span className="text-slate-400">UIDAI Name:</span> <strong>{kyc.aadhaar.fullName}</strong>
                    {kyc.aadhaar?.gender ? ` (${kyc.aadhaar.gender})` : ''}
                  </p>
                )}
                {kyc.aadhaar?.address && (
                  <p className="text-slate-600">
                    <span className="text-slate-400">Address:</span> {kyc.aadhaar.address}
                  </p>
                )}
              </div>
            )}
            {kyc.aadhaar?.signcareRequestId && (
              <p className="text-[11px] text-emerald-700 font-mono mb-1">
                SignCare Req: {kyc.aadhaar.signcareRequestId}
              </p>
            )}
            {kyc.aadhaar?.referenceId && (
              <p className="text-[11px] text-slate-400 font-mono mb-2">
                Ref: {kyc.aadhaar.referenceId}
              </p>
            )}
            {kyc.aadhaar?.verifiedAt && (
              <p className="text-[11px] text-slate-500 mb-2">
                Verified at: {new Date(kyc.aadhaar.verifiedAt).toLocaleString('en-IN')}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
            <button
              onClick={() => handleStepVerify('aadhaar', 'VERIFIED')}
              className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <CheckCircle size={14} /> Mark Verified
            </button>
            <button
              onClick={() => handleStepVerify('aadhaar', 'REJECTED')}
              className="text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <XCircle size={14} /> Mark Rejected
            </button>
          </div>
        </Card>

        {/* Step 2: PAN Card */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CreditCard size={18} className="text-blue-600" /> 2. PAN Card Verification
              </h3>
              <div className="flex items-center gap-1.5">
                {renderStepSourcePill(kyc.pan)}
                <StatusBadge status={kyc.pan?.status || 'PENDING'} />
              </div>
            </div>

            {/* Visual PAN Card Badge matching Mobile Verification flow */}
            <div className="p-3.5 mb-3 rounded-xl bg-gradient-to-r from-emerald-800 to-teal-900 text-white shadow-xs">
              <div className="flex items-center justify-between text-[10px] tracking-wider uppercase text-emerald-200 font-semibold mb-2">
                <span>Income Tax Dept • Govt. of India</span>
                <span className="bg-emerald-700/70 px-2 py-0.5 rounded text-white font-bold text-[9px]">NSDL</span>
              </div>
              <div className="font-mono text-base font-extrabold tracking-widest text-emerald-50 mb-1.5">
                {panDisplay}
              </div>
              <div className="flex items-center justify-between text-xs">
                <div>
                  <p className="text-[10px] text-emerald-300 font-medium">NAME AS PER PAN</p>
                  <p className="font-bold text-white uppercase text-xs">{kyc.pan?.fullName || user.panFullName || user.name || 'Not submitted'}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-emerald-300 font-medium">DOB</p>
                  <p className="font-bold text-white text-xs">
                    {kyc.pan?.dateOfBirth ? new Date(kyc.pan.dateOfBirth).toLocaleDateString('en-IN') : (user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString('en-IN') : 'N/A')}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mb-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-semibold block">Father's Name</span>
                <strong className="text-slate-800 font-bold block">{kyc.pan?.fatherName || user.fatherName || 'Not submitted'}</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-semibold block">NSDL / Protean Consent</span>
                <span className={`inline-flex items-center text-[11px] font-bold ${kyc.pan?.nsdlConsent || user.panConsent ? 'text-emerald-700' : 'text-amber-600'}`}>
                  {kyc.pan?.nsdlConsent || user.panConsent ? '✓ Authorized' : 'Pending Authorization'}
                </span>
              </div>
            </div>

            {(kyc.pan?.category || kyc.pan?.nameMatch !== null || kyc.pan?.aadhaarSeedingStatus) && (
              <div className="flex flex-wrap gap-1.5 mb-2 text-[10px] font-bold">
                {kyc.pan?.category && (
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 uppercase">
                    Category: {kyc.pan.category}
                  </span>
                )}
                {kyc.pan?.nameMatch !== null && kyc.pan?.nameMatch !== undefined && (
                  <span className={`px-2 py-0.5 rounded ${kyc.pan.nameMatch ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                    {kyc.pan.nameMatch ? '✓ Name Match' : '✗ Name Mismatch'}
                  </span>
                )}
                {kyc.pan?.dobMatch !== null && kyc.pan?.dobMatch !== undefined && (
                  <span className={`px-2 py-0.5 rounded ${kyc.pan.dobMatch ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                    {kyc.pan.dobMatch ? '✓ DOB Match' : '✗ DOB Mismatch'}
                  </span>
                )}
                {kyc.pan?.aadhaarSeedingStatus && (
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                    Aadhaar Seeded: {String(kyc.pan.aadhaarSeedingStatus).toUpperCase()}
                  </span>
                )}
              </div>
            )}

            {kyc.pan?.signcareRequestId && (
              <p className="text-[11px] text-emerald-700 font-mono mb-1">
                SignCare Req: {kyc.pan.signcareRequestId}
              </p>
            )}
            {kyc.pan?.referenceId && (
              <p className="text-[11px] text-slate-400 font-mono mb-2">
                Ref: {kyc.pan.referenceId}
              </p>
            )}
            {kyc.pan?.verifiedAt && (
              <p className="text-[11px] text-slate-500 mb-2">
                Verified at: {new Date(kyc.pan.verifiedAt).toLocaleString('en-IN')}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
            <button
              onClick={() => handleStepVerify('pan', 'VERIFIED')}
              className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <CheckCircle size={14} /> Mark Verified
            </button>
            <button
              onClick={() => handleStepVerify('pan', 'REJECTED')}
              className="text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <XCircle size={14} /> Mark Rejected
            </button>
          </div>
        </Card>

        {/* Step 3: Live Photo Match */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Camera size={18} className="text-blue-600" /> 3. Live Facial Liveness Match
              </h3>
              <div className="flex items-center gap-1.5">
                {renderStepSourcePill(kyc.livePhoto)}
                <StatusBadge status={kyc.livePhoto?.status || 'PENDING'} />
              </div>
            </div>
            <div className="flex items-center gap-4 mb-3">
              {kyc.livePhoto?.imageUrl ? (
                <img
                  src={kyc.livePhoto.imageUrl}
                  alt="Live Selfie"
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 shadow-2xs"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <Camera size={24} />
                </div>
              )}
              <div className="text-xs space-y-1">
                <p className="text-slate-500">
                  Biometric Match / Liveness Score:{' '}
                  <strong className="text-emerald-700 font-bold">
                    {kyc.livePhoto?.matchScore !== null && kyc.livePhoto?.matchScore !== undefined
                      ? `${kyc.livePhoto.matchScore}%`
                      : kyc.livePhoto?.livenessScore !== null && kyc.livePhoto?.livenessScore !== undefined
                        ? `${kyc.livePhoto.livenessScore}%`
                        : 'Pending Capture'}
                  </strong>
                </p>
                {kyc.livePhoto?.isLive !== null && kyc.livePhoto?.isLive !== undefined && (
                  <p className="text-slate-500">
                    SignCare Liveness:{' '}
                    <strong className={kyc.livePhoto.isLive ? 'text-emerald-700' : 'text-rose-700'}>
                      {kyc.livePhoto.isLive ? 'Live Person Confirmed' : 'Failed'}
                    </strong>
                  </p>
                )}
                {kyc.livePhoto?.signcareRequestId && (
                  <p className="text-emerald-700 text-[11px] font-mono">
                    SignCare Req: {kyc.livePhoto.signcareRequestId}
                  </p>
                )}
                {kyc.livePhoto?.referenceId && (
                  <p className="text-slate-400 text-[11px] font-mono">Ref: {kyc.livePhoto.referenceId}</p>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
            <button
              onClick={() => handleStepVerify('livePhoto', 'VERIFIED')}
              className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <CheckCircle size={14} /> Mark Verified
            </button>
            <button
              onClick={() => handleStepVerify('livePhoto', 'REJECTED')}
              className="text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <XCircle size={14} /> Mark Rejected
            </button>
          </div>
        </Card>

        {/* Step 4: Bank Penny Drop */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building size={18} className="text-blue-600" /> 4. Bank Penny Drop & Linking
              </h3>
              <div className="flex items-center gap-1.5">
                {renderStepSourcePill(kyc.bankLink)}
                <StatusBadge status={kyc.bankLink?.status || 'PENDING'} />
              </div>
            </div>
            <div className="space-y-1.5 text-xs mb-3">
              {bankAccounts.length > 0 ? (
                bankAccounts.map((b) => (
                  <div key={b._id} className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <p className="text-slate-800 font-bold">
                      {b.bankName} ({b.accountNumberMasked || `•••• ${b.accountNumberLast4 || ''}`})
                    </p>
                    <p className="text-slate-500 text-[11px]">
                      IFSC: <span className="font-mono font-semibold">{b.ifscCode}</span> | Status:{' '}
                      <span className="text-emerald-700 font-bold">{b.verificationStatus}</span>
                      {b.verificationSource && (
                        <> | Source: <span className="font-bold">{b.verificationSource}</span></>
                      )}
                    </p>
                    {(b.bankResponse || b.pennyDropReference) && (
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {b.bankResponse ? `${b.bankResponse} • ` : ''}Ref: {b.pennyDropReference || 'N/A'}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-slate-400">No bank linked yet</p>
              )}
              {kyc.bankLink?.signcareRequestId && (
                <p className="text-[11px] text-emerald-700 font-mono">
                  SignCare Req: {kyc.bankLink.signcareRequestId}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
            <button
              onClick={() => handleStepVerify('bankLink', 'VERIFIED')}
              className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <CheckCircle size={14} /> Mark Verified
            </button>
            <button
              onClick={() => handleStepVerify('bankLink', 'REJECTED')}
              className="text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <XCircle size={14} /> Mark Rejected
            </button>
          </div>
        </Card>
      </div>

      {/* Overall Decision Card */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-base font-bold text-slate-900">Overall KYC Decision & Limit Authorization</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Approve overall KYC to unlock credit facilities or reject with clear borrower communication
          </p>
        </div>

        <CardContent className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Admin Compliance Notes
            </label>
            <TextField
              fullWidth
              multiline
              rows={2}
              placeholder="Verified via UIDAI Aadhaar offline XML and Protean e-Gov PAN check..."
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Rejection Reason (Required ONLY if Rejecting KYC)
            </label>
            <TextField
              fullWidth
              multiline
              rows={2}
              placeholder="e.g. Blurred live selfie match, PAN mismatch with applicant name, or invalid bank statement..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="outlined"
              color="error"
              disabled={submitting}
              onClick={() => handleOverallDecision('REJECTED')}
              startIcon={<XCircle size={18} />}
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
            >
              Reject Overall KYC
            </Button>
            <Button
              variant="contained"
              color="success"
              disabled={submitting}
              onClick={() => handleOverallDecision('VERIFIED')}
              startIcon={<CheckCircle size={18} />}
              sx={{ borderRadius: '10px', fontWeight: 700, px: 3 }}
            >
              Approve & Authorize KYC
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default KycReviewPage;

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  Mail,
  CreditCard,
  Building,
  Calendar,
  MapPin,
  Briefcase,
  CheckCircle,
  XCircle,
  Edit2,
  FileText,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import {
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Grid,
} from '@mui/material';
import { userService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const UserDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUser = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await userService.getUserById(id);
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch user details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [id]);

  if (loading) return <LoadingScreen message="Loading borrower profile & facilities..." />;
  if (error) return <AlertBanner severity="error" message={error} />;

  const user = data?.user || {};
  const loans = data?.loans || [];
  const kyc = data?.kyc || null;
  const bankAccounts = data?.bankAccounts || [];
  const references = data?.references || [];
  const transactions = data?.transactions || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={user.name || 'Borrower Profile'}
        subtitle={`Member since ${new Date(user.createdAt).toLocaleDateString('en-IN')}`}
        backUrl="/users"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Users', path: '/users' },
          { label: user.name || 'Profile' },
        ]}
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<Edit2 size={16} />}
            onClick={() => navigate(`/users/${id}/edit`)}
            sx={{ borderRadius: '12px', fontWeight: 700 }}
          >
            Edit User Profile
          </Button>
        }
      />

      {/* Top Profile Summary Card */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-extrabold text-2xl uppercase shadow-md shadow-blue-500/20">
              {user.name ? user.name.charAt(0) : 'U'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900">{user.name || 'Unnamed Borrower'}</h2>
                <StatusBadge status={user.isActive ? 'ACTIVE_USER' : 'INACTIVE_USER'} />
                <StatusBadge status={user.kycVerificationSource || kyc?.verificationSource || 'NONE'} />
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Phone size={13} /> {user.phoneNumber}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Mail size={13} /> {user.email || 'No email'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Approved Credit Limit</p>
              <h3 className="text-2xl font-extrabold text-blue-700 mt-0.5">
                ₹ {(user.creditLimit || 0).toLocaleString('en-IN')}
              </h3>
              <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                {user.isEligible ? '✓ Eligible for instant loans' : '✗ Verification pending'}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Fields Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 pt-6 text-xs">
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">PAN Number</span>
            <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">
              {user.panNumber || 'Not submitted'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Name as per PAN</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block uppercase">
              {user.panFullName || user.name || 'Not submitted'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Father's Name</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {user.fatherName || 'Not submitted'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Aadhaar Card Number</span>
            <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">
              {user.aadhaarNumber || kyc?.aadhaar?.aadhaarNumber || kyc?.aadhaar?.maskedNumber || 'Not submitted'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Education</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {user.education || 'Not specified'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Marital Status</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {user.maritalStatus || 'Not specified'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Employment Type</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {user.employmentType || 'Not specified'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Declared Monthly Income</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              ₹ {(user.monthlyIncome || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Preferred Loan Amount</span>
            <span className="font-bold text-blue-700 text-sm mt-0.5 block">
              {user.preferredLoanAmount ? `₹ ${Number(user.preferredLoanAmount).toLocaleString('en-IN')}` : 'Not specified'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Date of Birth</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString('en-IN') : 'N/A'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Pincode</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {user.pincode || 'N/A'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Authorizations</span>
            <div className="flex flex-wrap gap-1 mt-1">
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${user.termsAccepted ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {user.termsAccepted ? '✓ Terms' : '✗ Terms'}
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${user.bureauConsent ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {user.bureauConsent ? '✓ Bureau' : '✗ Bureau'}
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${user.panConsent ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {user.panConsent ? '✓ NSDL' : '✗ NSDL'}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* KYC Summary Card */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck size={20} className="text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">KYC Verification Status</h3>
          </div>
          {kyc && (
            <button
              onClick={() => navigate(`/kyc/${kyc._id}/review`)}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              Open Full Verification Review <ArrowRight size={14} />
            </button>
          )}
        </div>

        {kyc ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Verification Method:</span>
                <StatusBadge status={kyc.verificationSource || user.kycVerificationSource || 'NONE'} />
                <StatusBadge status={kyc.overallStatus} />
              </div>
              {(kyc.verifiedAt || user.kycVerifiedAt) && (
                <span className="text-xs text-slate-500">
                  Verified on: <strong>{new Date(kyc.verifiedAt || user.kycVerifiedAt).toLocaleString('en-IN')}</strong>
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <div>
                <p className="text-xs font-medium text-slate-500">Overall KYC</p>
                <div className="mt-1">
                  <StatusBadge status={kyc.overallStatus} />
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Aadhaar e-KYC</p>
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  <StatusBadge status={kyc.aadhaar?.status || 'PENDING'} />
                </div>
                {kyc.aadhaar?.verificationSource && (
                  <p className={`text-[10px] font-bold mt-1 ${kyc.aadhaar.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    via {kyc.aadhaar.verificationSource === 'SIGNCARE' ? 'SignCare API' : 'Manual (Admin)'}
                  </p>
                )}
                {(user.aadhaarNumber || kyc.aadhaar?.aadhaarNumber || kyc.aadhaar?.maskedNumber) && (
                  <p className="font-mono text-[11px] font-bold text-slate-800 mt-1 bg-white px-2 py-0.5 rounded border border-slate-200/80 w-fit">
                    {user.aadhaarNumber || kyc.aadhaar?.aadhaarNumber || kyc.aadhaar?.maskedNumber}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">PAN Verification</p>
                <div className="mt-1">
                  <StatusBadge status={kyc.pan?.status || 'PENDING'} />
                </div>
                {kyc.pan?.verificationSource && (
                  <p className={`text-[10px] font-bold mt-1 ${kyc.pan.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    via {kyc.pan.verificationSource === 'SIGNCARE' ? 'SignCare API' : 'Manual (Admin)'}
                  </p>
                )}
                {kyc.pan?.signcareRequestId && (
                  <p className="font-mono text-[10px] text-slate-400 mt-0.5 truncate" title={kyc.pan.signcareRequestId}>
                    Req: {kyc.pan.signcareRequestId.slice(0, 12)}...
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Live Selfie Match</p>
                <div className="mt-1">
                  <StatusBadge status={kyc.livePhoto?.status || 'PENDING'} />
                </div>
                {kyc.livePhoto?.verificationSource && (
                  <p className={`text-[10px] font-bold mt-1 ${kyc.livePhoto.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    via {kyc.livePhoto.verificationSource === 'SIGNCARE' ? 'SignCare API' : 'Manual (Admin)'}
                  </p>
                )}
                {kyc.livePhoto?.livenessScore !== null && kyc.livePhoto?.livenessScore !== undefined && (
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Liveness: <strong>{kyc.livePhoto.livenessScore}%</strong>
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Bank Penny Drop</p>
                <div className="mt-1">
                  <StatusBadge status={kyc.bankLink?.status || 'PENDING'} />
                </div>
                {kyc.bankLink?.verificationSource && (
                  <p className={`text-[10px] font-bold mt-1 ${kyc.bankLink.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    via {kyc.bankLink.verificationSource === 'SIGNCARE' ? 'SignCare API' : 'Manual (Admin)'}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400">No KYC profile initiated yet.</p>
        )}
      </Card>

      {/* User Loans Section */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Associated Loans & Applications</h3>
              <p className="text-xs text-slate-500">Total facilities associated with this borrower</p>
            </div>
          </div>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Reference Number</TableCell>
                  <TableCell>Facility Amount</TableCell>
                  <TableCell>Monthly EMI</TableCell>
                  <TableCell>Tenure</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Outstanding</TableCell>
                  <TableCell align="right">Manage</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loans.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" className="py-6 text-slate-400 text-xs">
                      No loan records associated with this account
                    </TableCell>
                  </TableRow>
                ) : (
                  loans.map((loan) => (
                    <TableRow key={loan._id} hover>
                      <TableCell className="font-mono text-xs font-bold text-slate-800">
                        {loan.referenceNumber || 'N/A'}
                      </TableCell>
                      <TableCell className="font-bold text-xs text-slate-900">
                        ₹ {(loan.amount || 0).toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-slate-700">
                        ₹ {(loan.monthlyEmi || 0).toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">{loan.tenureMonths} Months</TableCell>
                      <TableCell>
                        <StatusBadge status={loan.status} />
                      </TableCell>
                      <TableCell className="font-bold text-xs text-rose-600">
                        ₹ {(loan.outstandingAmount || 0).toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell align="right">
                        <button
                          onClick={() => navigate(`/loans/${loan._id}`)}
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg"
                        >
                          View Facility
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Linked Bank Accounts & References Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Linked Banks */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Building size={18} className="text-slate-500" />
            Verified Bank Accounts ({bankAccounts.length})
          </h3>
          {bankAccounts.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No bank accounts linked</p>
          ) : (
            <div className="space-y-3">
              {bankAccounts.map((bank) => (
                <div key={bank._id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-slate-800">{bank.bankName}</p>
                      {bank.isPrimary && (
                        <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      {bank.accountNumberMasked || `•••• ${bank.accountNumberLast4}`} (IFSC: {bank.ifscCode})
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{bank.accountHolderName}</p>
                  </div>
                  <StatusBadge status={bank.verificationStatus} />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Emergency References */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <User size={18} className="text-slate-500" />
            Emergency Contacts / References ({references.length})
          </h3>
          {references.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No references submitted</p>
          ) : (
            <div className="space-y-3">
              {references.map((ref) => (
                <div key={ref._id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800">{ref.name}</p>
                    <p className="text-xs text-blue-600 font-semibold">{ref.relation}</p>
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-600">
                    {ref.phoneNumber}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default UserDetailPage;

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  User,
  Calendar,
  Building,
  CheckCircle,
  FileText,
  Clock,
  ArrowRight,
  Receipt,
  Send,
  AlertTriangle,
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
} from '@mui/material';
import { loanService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const LoanDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLoan = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await loanService.getLoanById(id);
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch loan details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoan();
  }, [id]);

  if (loading) return <LoadingScreen message="Loading loan facility details..." />;
  if (error) return <AlertBanner severity="error" message={error} />;

  const loan = data?.loan || {};
  const user = loan.user || {};
  const kyc = data?.kyc || {};
  const bank = loan.bankAccount || {};
  const agreement = loan.agreement || {};
  const schedule = loan.repaymentSchedule || [];
  const transactions = data?.transactions || [];

  const isDisbursed = ['DISBURSED', 'ACTIVE', 'CLOSED'].includes(loan.status);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Loan Facility: ${loan.referenceNumber || 'N/A'}`}
        subtitle={`Created on ${new Date(loan.createdAt).toLocaleDateString('en-IN')}`}
        backUrl="/loans"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Loans', path: '/loans' },
          { label: loan.referenceNumber || 'Facility' },
        ]}
        action={
          <div className="flex items-center gap-2">
            {!isDisbursed && (
              <Button
                variant="contained"
                color="success"
                startIcon={<Send size={16} />}
                onClick={() => navigate(`/loans/${loan.id}/disburse`)}
                sx={{ borderRadius: '10px', fontWeight: 700 }}
              >
                Disburse Loan
              </Button>
            )}
            <Button
              variant="contained"
              color="primary"
              startIcon={<Receipt size={16} />}
              onClick={() => navigate(`/loans/${loan.id}/schedule`)}
              sx={{ borderRadius: '10px', fontWeight: 700 }}
            >
              Repayment Schedule ({schedule.length})
            </Button>
          </div>
        }
      />

      {/* Facility Overview Banner */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xl font-extrabold text-slate-900">{loan.referenceNumber}</span>
              <StatusBadge status={loan.status} />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Borrower: <span className="font-bold text-slate-700">{user.name}</span> ({user.phoneNumber})
            </p>
          </div>

          <div className="flex items-center gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Facility Amount</p>
              <h2 className="text-2xl font-extrabold text-blue-700 mt-0.5">
                ₹ {(loan.amount || 0).toLocaleString('en-IN')}
              </h2>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Outstanding Balance</p>
              <h2 className="text-2xl font-extrabold text-rose-600 mt-0.5">
                ₹ {(loan.outstandingAmount || 0).toLocaleString('en-IN')}
              </h2>
            </div>
          </div>
        </div>

        {/* Financial Quote Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-6 text-xs">
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Monthly EMI</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              ₹ {(loan.monthlyEmi || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Tenure Duration</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {loan.tenureMonths} Months
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Interest Rate</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              {((loan.interestRateMonthly || 0) * 100).toFixed(1)}% p.m. ({((loan.interestRateAnnual || 0) * 100).toFixed(1)}% p.a.)
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Total Interest</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              ₹ {(loan.totalInterest || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase tracking-wider block">Total Repayment</span>
            <span className="font-bold text-slate-800 text-sm mt-0.5 block">
              ₹ {(loan.totalRepayment || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </Card>

      {/* Grid: Borrower Info, Bank Info, Agreement Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Borrower Card */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <User size={16} className="text-blue-600" /> Borrower Profile
            </h3>
            {user._id && (
              <button
                onClick={() => navigate(`/users/${user._id}`)}
                className="text-xs font-bold text-blue-600 hover:text-blue-800"
              >
                View Profile
              </button>
            )}
          </div>
          <div className="space-y-2 text-xs">
            <div>
              <span className="text-slate-400 block">Name:</span>
              <span className="font-bold text-slate-800">{user.name || 'Unnamed'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Mobile:</span>
              <span className="font-mono font-semibold text-slate-800">{user.phoneNumber}</span>
            </div>
            <div>
              <span className="text-slate-400 block">PAN:</span>
              <span className="font-mono font-semibold text-slate-800">{user.panNumber || 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Aadhaar Card:</span>
              <span className="font-mono font-semibold text-slate-800">
                {user.aadhaarNumber || kyc?.aadhaar?.aadhaarNumber || kyc?.aadhaar?.maskedNumber || 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Employment:</span>
              <span className="font-semibold text-slate-800">{user.employmentType || 'N/A'}</span>
            </div>
          </div>
        </Card>

        {/* Bank Card */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Building size={16} className="text-blue-600" /> Disbursement Bank Account
          </h3>
          <div className="space-y-2 text-xs">
            <div>
              <span className="text-slate-400 block">Bank Name:</span>
              <span className="font-bold text-slate-800">
                {loan.disbursedTo?.bankName || bank.bankName || 'Not selected'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Account Number:</span>
              <span className="font-mono font-semibold text-slate-800">
                {loan.disbursedTo?.accountNumberMasked || bank.accountNumberMasked || 'Pending'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Disbursed Date:</span>
              <span className="font-semibold text-slate-800">
                {loan.disbursedAt ? new Date(loan.disbursedAt).toLocaleString('en-IN') : 'Not yet disbursed'}
              </span>
            </div>
          </div>
        </Card>

        {/* Agreement Card */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <FileText size={16} className="text-blue-600" /> Lending Agreement & NBFC
          </h3>
          <div className="space-y-2 text-xs">
            <div>
              <span className="text-slate-400 block">NBFC Partner:</span>
              <span className="font-bold text-slate-800">{agreement.lenderNbfc || 'Krazybee Services Pvt Ltd'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Digital Signature:</span>
              <span className="font-semibold text-emerald-700">
                {agreement.digitalSignatureStatus || 'Signed via Aadhaar e-Sign'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Next Payment Due:</span>
              <span className="font-bold text-rose-600">
                {loan.nextDueDate ? new Date(loan.nextDueDate).toLocaleDateString('en-IN') : 'None'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Repayment Schedule Preview Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Repayment Schedule Overview</h3>
              <p className="text-xs text-slate-500">First 5 monthly installments (full schedule on separate page)</p>
            </div>
            <button
              onClick={() => navigate(`/loans/${loan.id}/schedule`)}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              Open Full {schedule.length}-Month Schedule <ArrowRight size={14} />
            </button>
          </div>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Installment #</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Principal</TableCell>
                  <TableCell>Interest</TableCell>
                  <TableCell>Remaining Principal</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {schedule.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" className="py-6 text-slate-400 text-xs">
                      Schedule generated automatically upon loan disbursement
                    </TableCell>
                  </TableRow>
                ) : (
                  schedule.slice(0, 5).map((entry) => (
                    <TableRow key={entry.installmentNumber} hover>
                      <TableCell className="font-bold text-xs">#{entry.installmentNumber}</TableCell>
                      <TableCell className="text-xs font-medium">
                        {new Date(entry.dueDate).toLocaleDateString('en-IN')}
                      </TableCell>
                      <TableCell className="font-extrabold text-xs text-slate-900">
                        ₹ {entry.amount.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">
                        ₹ {entry.principalComponent.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">
                        ₹ {entry.interestComponent.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="text-xs font-mono">
                        ₹ {entry.outstandingPrincipal.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={entry.status} />
                      </TableCell>
                      <TableCell align="right">
                        {entry.status !== 'PAID' && (
                          <button
                            onClick={() =>
                              navigate(
                                `/repayments/${loan.id}/record?installment=${entry.installmentNumber}&amount=${entry.amount}`
                              )
                            }
                            className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-md"
                          >
                            Record Pay
                          </button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoanDetailPage;

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  DollarSign,
  Receipt,
  CheckCircle,
  Calendar,
  Building,
  User,
  Save,
  CreditCard,
} from 'lucide-react';
import {
  Card,
  CardContent,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import { repaymentService, loanService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingScreen from '../../components/common/LoadingScreen';

export const RecordRepaymentPage = () => {
  const { loanId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [loan, setLoan] = useState(null);
  const [installmentNumber, setInstallmentNumber] = useState(searchParams.get('installment') || '1');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [transactionRef, setTransactionRef] = useState(`UPI-${Date.now().toString().slice(-6)}`);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchLoan = async () => {
      try {
        setLoading(true);
        const res = await loanService.getLoanById(loanId);
        setLoan(res.loan);
      } catch (err) {
        setError(err.message || 'Failed to load loan data');
      } finally {
        setLoading(false);
      }
    };
    fetchLoan();
  }, [loanId]);

  const currentInstallment = loan?.repaymentSchedule?.find(
    (e) => String(e.installmentNumber) === String(installmentNumber)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setRecording(true);

    try {
      await repaymentService.recordPayment(loanId, {
        installmentNumber: Number(installmentNumber),
        paymentMethod,
        transactionRef,
        notes,
      });

      setSuccess('Repayment recorded successfully! Ledger and outstanding amounts updated.');
      setTimeout(() => {
        navigate(`/loans/${loanId}/schedule`);
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to record repayment');
    } finally {
      setRecording(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading loan facility schedule..." />;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader
        title={`Record EMI Repayment: ${loan?.referenceNumber || 'Facility'}`}
        subtitle="Manually confirm borrower collection, update amortization, and generate transaction receipt"
        backUrl={`/loans/${loanId}/schedule`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Repayments', path: '/repayments' },
          { label: loan?.referenceNumber || 'Loan', path: `/loans/${loanId}` },
          { label: 'Record Payment' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      {/* Installment Summary Banner */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block">
              Borrower: {loan?.user?.name || 'Borrower'}
            </span>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Installment #{installmentNumber}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Due Date: {currentInstallment?.dueDate ? new Date(currentInstallment.dueDate).toLocaleDateString('en-IN') : 'N/A'}
            </p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-right">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Due Amount</span>
            <span className="text-2xl font-extrabold text-emerald-600 block">
              ₹ {(currentInstallment?.amount || loan?.monthlyEmi || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </Card>

      {/* Payment Entry Form */}
      <form onSubmit={handleSubmit}>
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-base font-bold text-slate-900">Payment Collection Details</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Specify the payment gateway, transaction reference, and settlement notes
            </p>
          </div>

          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Installment # *
                </label>
                <FormControl fullWidth size="small">
                  <Select
                    value={installmentNumber}
                    onChange={(e) => setInstallmentNumber(e.target.value)}
                  >
                    {loan?.repaymentSchedule?.map((e) => (
                      <MenuItem key={e.installmentNumber} value={String(e.installmentNumber)}>
                        Installment #{e.installmentNumber} — Due ₹ {e.amount.toLocaleString('en-IN')} ({e.status})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Payment Method / Rail *
                </label>
                <FormControl fullWidth size="small">
                  <Select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <MenuItem value="UPI">UPI Auto-Pay / QR</MenuItem>
                    <MenuItem value="BANK_TRANSFER">Direct Bank Transfer / NEFT / IMPS</MenuItem>
                    <MenuItem value="NETBANKING">Net Banking Portal</MenuItem>
                    <MenuItem value="DEBIT_CARD">Debit Card e-Mandate</MenuItem>
                    <MenuItem value="NACH_MANDATE">NACH Automated Mandate</MenuItem>
                    <MenuItem value="MANUAL_ADMIN">Manual Cash / Cheque / Admin Collection</MenuItem>
                  </Select>
                </FormControl>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Transaction / Gateway Reference Number *
              </label>
              <TextField
                fullWidth
                placeholder="e.g. UPI-REF-99281729 or UTR1829012938"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Administrative Notes
              </label>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Recorded following automated webhook notification or manual bank statement reconciliation..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
              <Button
                variant="outlined"
                onClick={() => navigate(`/loans/${loanId}/schedule`)}
                sx={{ borderRadius: '10px', textTransform: 'none', px: 3 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="success"
                disabled={recording}
                startIcon={recording ? <CircularProgress size={18} color="inherit" /> : <CheckCircle size={18} />}
                sx={{ borderRadius: '10px', fontWeight: 700, px: 4 }}
              >
                {recording ? 'Recording...' : 'Confirm & Record Payment'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default RecordRepaymentPage;

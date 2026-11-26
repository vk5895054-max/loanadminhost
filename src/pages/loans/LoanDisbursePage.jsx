import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Send,
  Building,
  CheckCircle,
  FileCheck,
  ShieldCheck,
  DollarSign,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import {
  Card,
  CardContent,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import { loanService, userService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const LoanDisbursePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [selectedBankId, setSelectedBankId] = useState('');
  const [lenderNbfc, setLenderNbfc] = useState('Krazybee Services Pvt Ltd');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [disbursing, setDisbursing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await loanService.getLoanById(id);
        setLoan(res.loan);

        // Fetch user's bank accounts
        if (res.loan?.user?._id) {
          const userRes = await userService.getUserById(res.loan.user._id);
          const banks = userRes.bankAccounts || [];
          setBankAccounts(banks);
          const primary = banks.find((b) => b.isPrimary) || banks[0];
          if (primary) setSelectedBankId(primary._id);
        }
      } catch (err) {
        setError(err.message || 'Failed to load loan data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleDisburse = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setDisbursing(true);

    try {
      await loanService.disburseLoan(id, {
        bankAccountId: selectedBankId || undefined,
        lenderNbfc,
        notes,
      });

      setSuccess('Loan successfully disbursed! Generating schedule and ledger entries...');
      setTimeout(() => {
        navigate(`/loans/${id}`);
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to disburse loan facility');
    } finally {
      setDisbursing(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading disbursement parameters..." />;

  const isAlreadyDisbursed = ['DISBURSED', 'ACTIVE', 'CLOSED'].includes(loan?.status);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title={`Execute Loan Disbursement: ${loan?.referenceNumber || 'Facility'}`}
        subtitle="Review lender agreement, verify disbursement bank, and fund borrower account"
        backUrl={`/loans/${id}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Loans', path: '/loans' },
          { label: loan?.referenceNumber || 'Facility', path: `/loans/${id}` },
          { label: 'Disburse' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      {isAlreadyDisbursed && (
        <AlertBanner
          severity="warning"
          message="This loan facility has already been disbursed and active. Re-disbursement is prohibited."
        />
      )}

      {/* Facility Review Card */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
        <h3 className="text-base font-bold text-slate-900 mb-4">Facility Underwriting Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs">
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Principal Amount</span>
            <span className="text-lg font-extrabold text-blue-700 mt-0.5 block">
              ₹ {(loan?.amount || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Tenure Duration</span>
            <span className="text-base font-bold text-slate-800 mt-0.5 block">
              {loan?.tenureMonths} Months
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Monthly EMI</span>
            <span className="text-base font-bold text-slate-800 mt-0.5 block">
              ₹ {(loan?.monthlyEmi || 0).toLocaleString('en-IN')}/mo
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Total Repayment</span>
            <span className="text-base font-bold text-slate-800 mt-0.5 block">
              ₹ {(loan?.totalRepayment || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            Borrower: <strong className="text-slate-800">{loan?.user?.name}</strong> ({loan?.user?.phoneNumber})
          </span>
          <div className="flex items-center gap-4 text-slate-500">
            <span>
              PAN: <strong className="font-mono text-slate-800">{loan?.user?.panNumber || 'N/A'}</strong>
            </span>
            {loan?.user?.aadhaarNumber && (
              <span>
                Aadhaar: <strong className="font-mono text-slate-800">{loan?.user?.aadhaarNumber}</strong>
              </span>
            )}
          </div>
        </div>
      </Card>

      {/* Disbursement Execution Form */}
      <form onSubmit={handleDisburse}>
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-base font-bold text-slate-900">Disbursement & Settlement Destination</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Confirm receiving bank account and lender partner details
            </p>
          </div>

          <CardContent className="p-6 space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Target Bank Account for Funds Transfer *
              </label>
              {bankAccounts.length === 0 ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                  <AlertCircle size={18} />
                  <span>
                    No verified bank accounts found for this borrower. Disbursement requires an active bank account.
                  </span>
                </div>
              ) : (
                <FormControl fullWidth size="small">
                  <Select
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    required
                  >
                    {bankAccounts.map((b) => (
                      <MenuItem key={b._id} value={b._id}>
                        {b.bankName} — {b.accountNumberMasked || `•••• ${b.accountNumberLast4}`} (IFSC: {b.ifscCode}){' '}
                        {b.isPrimary ? '— [Primary Verified]' : ''}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Lending Partner / NBFC Facility
                </label>
                <TextField
                  fullWidth
                  value={lenderNbfc}
                  onChange={(e) => setLenderNbfc(e.target.value)}
                  placeholder="Krazybee Services Pvt Ltd"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Processing Fee Policy
                </label>
                <TextField
                  fullWidth
                  disabled
                  value="₹ 0 (Zero Fee Promotional Offer)"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Administrative Approval & Disbursement Notes
              </label>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Disbursement approved following identity verification, bank penny-drop, and income underwriting..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
              <Button
                variant="outlined"
                onClick={() => navigate(`/loans/${id}`)}
                sx={{ borderRadius: '10px', textTransform: 'none', px: 3 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="success"
                disabled={disbursing || isAlreadyDisbursed || bankAccounts.length === 0}
                startIcon={disbursing ? <CircularProgress size={18} color="inherit" /> : <Send size={18} />}
                sx={{ borderRadius: '10px', fontWeight: 700, px: 4 }}
              >
                {disbursing ? 'Executing Disbursement...' : 'Execute & Disburse Funds'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default LoanDisbursePage;

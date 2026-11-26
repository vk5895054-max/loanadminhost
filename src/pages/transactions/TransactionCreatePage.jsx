import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  CircularProgress,
} from '@mui/material';
import { Save } from 'lucide-react';
import { transactionService, userService, loanService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';

export const TransactionCreatePage = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [formData, setFormData] = useState({
    userId: '',
    loanId: '',
    type: 'EMI_REPAYMENT',
    amount: '',
    paymentMethod: 'BANK_TRANSFER',
    referenceNumber: '',
    status: 'SUCCESS',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true);
        const [usersRes, loansRes] = await Promise.all([
          userService.getUsers({ limit: 100 }),
          loanService.getLoans({ limit: 100 }),
        ]);
        setUsers(usersRes.users || []);
        setLoans(loansRes.loans || []);
        if (usersRes.users?.length > 0) {
          setFormData((prev) => ({ ...prev, userId: usersRes.users[0].id }));
        }
      } catch (err) {
        setError(err.message || 'Failed to load options');
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await transactionService.createTransaction({
        ...formData,
        amount: Number(formData.amount),
        loanId: formData.loanId || undefined,
      });

      setSuccess('Manual transaction logged successfully!');
      setTimeout(() => navigate('/transactions'), 1000);
    } catch (err) {
      setError(err.message || 'Failed to record transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader
        title="Record Manual Transaction"
        subtitle="Log manual bank transfers, offline repayments, disbursements, or adjustments"
        backUrl="/transactions"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Transactions', path: '/transactions' },
          { label: 'Record Transaction' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit}>
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-base font-bold text-slate-900">Transaction Entry Parameters</h3>
          </div>

          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Borrower Account *</label>
                <FormControl fullWidth size="small">
                  <Select
                    value={formData.userId}
                    onChange={handleChange('userId')}
                    required
                  >
                    {users.map((u) => (
                      <MenuItem key={u.id} value={u.id}>
                        {u.name || 'Unnamed'} ({u.phoneNumber})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Linked Loan Facility (Optional)</label>
                <FormControl fullWidth size="small">
                  <Select
                    value={formData.loanId}
                    onChange={handleChange('loanId')}
                  >
                    <MenuItem value="">None / General Settlement</MenuItem>
                    {loans.map((l) => (
                      <MenuItem key={l.id} value={l.id}>
                        {l.referenceNumber} — ₹ {(l.amount || 0).toLocaleString('en-IN')}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Transaction Type *</label>
                <FormControl fullWidth size="small">
                  <Select value={formData.type} onChange={handleChange('type')}>
                    <MenuItem value="EMI_REPAYMENT">EMI Repayment</MenuItem>
                    <MenuItem value="DISBURSEMENT">Loan Disbursement</MenuItem>
                    <MenuItem value="PENNY_DROP">Penny Drop Check</MenuItem>
                    <MenuItem value="REFUND">Refund / Excess Reversal</MenuItem>
                  </Select>
                </FormControl>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹) *</label>
                <TextField
                  fullWidth
                  type="number"
                  placeholder="5000"
                  value={formData.amount}
                  onChange={handleChange('amount')}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment Rail *</label>
                <FormControl fullWidth size="small">
                  <Select value={formData.paymentMethod} onChange={handleChange('paymentMethod')}>
                    <MenuItem value="BANK_TRANSFER">Bank Transfer / NEFT / IMPS</MenuItem>
                    <MenuItem value="UPI">UPI Transfer</MenuItem>
                    <MenuItem value="NETBANKING">Net Banking</MenuItem>
                    <MenuItem value="DEBIT_CARD">Debit Card</MenuItem>
                    <MenuItem value="MANUAL_ADMIN">Manual Cash / Cheque</MenuItem>
                  </Select>
                </FormControl>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bank / Gateway Reference Number</label>
                <TextField
                  fullWidth
                  placeholder="e.g. UTR8912389102"
                  value={formData.referenceNumber}
                  onChange={handleChange('referenceNumber')}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                <FormControl fullWidth size="small">
                  <Select value={formData.status} onChange={handleChange('status')}>
                    <MenuItem value="SUCCESS">Success / Confirmed</MenuItem>
                    <MenuItem value="PENDING">Pending Settlement</MenuItem>
                    <MenuItem value="FAILED">Failed</MenuItem>
                  </Select>
                </FormControl>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Administrative Notes</label>
              <TextField
                fullWidth
                multiline
                rows={2}
                placeholder="Notes describing this manual transaction or bank reconciliation..."
                value={formData.notes}
                onChange={handleChange('notes')}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
              <Button
                variant="outlined"
                onClick={() => navigate('/transactions')}
                sx={{ borderRadius: '10px', textTransform: 'none', px: 3 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Save size={18} />}
                sx={{ borderRadius: '10px', fontWeight: 700, px: 4 }}
              >
                {loading ? 'Recording...' : 'Record Transaction'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default TransactionCreatePage;

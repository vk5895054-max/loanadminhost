import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign,
  Search,
  Plus,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Filter,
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
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
} from '@mui/material';
import { transactionService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const TransactionsListPage = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [type, setType] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTransactions = async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await transactionService.getTransactions({
        type: type !== 'ALL' ? type : undefined,
        status: status !== 'ALL' ? status : undefined,
        search,
        page,
        limit: 15,
      });
      setTransactions(res.transactions || []);
      setPagination(res.pagination || { page: 1, limit: 15, total: 0, pages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(1);
  }, [type, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTransactions(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions Ledger"
        subtitle="Auditable record of all fund disbursements, EMI collections, and penny drop verification"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Transactions' },
        ]}
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<Plus size={18} />}
            onClick={() => navigate('/transactions/create')}
            sx={{ borderRadius: '12px', fontWeight: 700 }}
          >
            Record Manual Transaction
          </Button>
        }
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />

      {/* Filter and Search Bar */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-6">
              <TextField
                fullWidth
                size="small"
                placeholder="Search by transaction ID, reference #, or borrower..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={18} className="text-slate-400" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </div>

            <div className="sm:col-span-2">
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select value={type} label="Type" onChange={(e) => setType(e.target.value)}>
                  <MenuItem value="ALL">All Types</MenuItem>
                  <MenuItem value="DISBURSEMENT">Disbursement</MenuItem>
                  <MenuItem value="EMI_REPAYMENT">EMI Repayment</MenuItem>
                  <MenuItem value="PENNY_DROP">Penny Drop</MenuItem>
                  <MenuItem value="REFUND">Refund</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="sm:col-span-2">
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select value={status} label="Status" onChange={(e) => setStatus(e.target.value)}>
                  <MenuItem value="ALL">All Statuses</MenuItem>
                  <MenuItem value="SUCCESS">Success</MenuItem>
                  <MenuItem value="PENDING">Pending</MenuItem>
                  <MenuItem value="FAILED">Failed</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="sm:col-span-2">
              <Button
                type="submit"
                variant="outlined"
                fullWidth
                sx={{ borderRadius: '10px', height: '40px', fontWeight: 600 }}
              >
                Filter
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
        {loading ? (
          <LoadingScreen message="Loading transactions ledger..." />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Txn ID</TableCell>
                    <TableCell>Borrower</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Payment Rail</TableCell>
                    <TableCell>Reference No.</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Timestamp</TableCell>
                    <TableCell align="right">Receipt</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" className="py-12 text-slate-400 text-sm">
                        No transactions found matching filter criteria
                      </TableCell>
                    </TableRow>
                  ) : (
                    transactions.map((tx) => (
                      <TableRow key={tx.id} hover>
                        <TableCell className="font-mono text-xs font-bold text-slate-800">
                          {tx.transactionId}
                        </TableCell>
                        <TableCell>
                          <p className="font-bold text-xs text-slate-800">{tx.user?.name || 'Borrower'}</p>
                          <p className="text-[11px] text-slate-400">{tx.user?.phoneNumber || ''}</p>
                        </TableCell>
                        <TableCell>
                          <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md uppercase">
                            {tx.type?.replace(/_/g, ' ')}
                          </span>
                        </TableCell>
                        <TableCell className="font-extrabold text-xs text-slate-900">
                          ₹ {(tx.amount || 0).toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className="text-xs text-slate-600 font-medium">
                          {tx.paymentMethod?.replace(/_/g, ' ')}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-slate-500">
                          {tx.referenceNumber || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={tx.status} />
                        </TableCell>
                        <TableCell className="text-xs text-slate-500">
                          {new Date(tx.createdAt).toLocaleDateString('en-IN')}
                        </TableCell>
                        <TableCell align="right">
                          <button
                            onClick={() => navigate(`/transactions/${tx.id}`)}
                            className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs transition-colors flex items-center gap-1"
                          >
                            <Eye size={14} /> Receipt
                          </button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing {transactions.length} of {pagination.total} transaction records
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="small"
                  variant="outlined"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchTransactions(pagination.page - 1)}
                  startIcon={<ChevronLeft size={16} />}
                  sx={{ borderRadius: '8px', textTransform: 'none' }}
                >
                  Previous
                </Button>
                <span className="font-semibold text-slate-700 px-2">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <Button
                  size="small"
                  variant="outlined"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => fetchTransactions(pagination.page + 1)}
                  endIcon={<ChevronRight size={16} />}
                  sx={{ borderRadius: '8px', textTransform: 'none' }}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default TransactionsListPage;

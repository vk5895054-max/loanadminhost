import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Receipt,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  DollarSign,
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
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
} from '@mui/material';
import { repaymentService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const RepaymentsListPage = () => {
  const navigate = useNavigate();
  const [repayments, setRepayments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRepayments = async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await repaymentService.getRepayments({
        status: status !== 'ALL' ? status : undefined,
        search,
        page,
        limit: 15,
      });
      setRepayments(res.repayments || []);
      setPagination(res.pagination || { page: 1, limit: 15, total: 0, pages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to fetch repayment schedule entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepayments(1);
  }, [status]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRepayments(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="EMI & Repayment Ledger"
        subtitle="Track upcoming, settled, and overdue loan repayment installments"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Repayments' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />

      {/* Filter and Search Bar */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-7">
              <TextField
                fullWidth
                size="small"
                placeholder="Search by loan reference or borrower name/phone..."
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

            <div className="sm:col-span-3">
              <FormControl fullWidth size="small">
                <InputLabel>EMI Installment Status</InputLabel>
                <Select
                  value={status}
                  label="EMI Installment Status"
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <MenuItem value="ALL">All Installments</MenuItem>
                  <MenuItem value="PENDING">Pending Due</MenuItem>
                  <MenuItem value="PAID">Settled / Paid</MenuItem>
                  <MenuItem value="OVERDUE">Overdue / Default</MenuItem>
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

      {/* Repayments Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
        {loading ? (
          <LoadingScreen message="Loading repayment ledger..." />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Loan Reference</TableCell>
                    <TableCell>Borrower</TableCell>
                    <TableCell>Installment #</TableCell>
                    <TableCell>Due Date</TableCell>
                    <TableCell>EMI Amount</TableCell>
                    <TableCell>Principal / Interest</TableCell>
                    <TableCell>Installment Status</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {repayments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" className="py-12 text-slate-400 text-sm">
                        No repayment installments found matching the filter
                      </TableCell>
                    </TableRow>
                  ) : (
                    repayments.map((emi, idx) => (
                      <TableRow key={`${emi.loanId}-${emi.installmentNumber}-${idx}`} hover>
                        <TableCell className="font-mono text-xs font-bold text-slate-800">
                          {emi.referenceNumber}
                        </TableCell>
                        <TableCell>
                          <p className="font-bold text-xs text-slate-800">{emi.user?.name || 'Borrower'}</p>
                          <p className="text-[11px] text-slate-400">{emi.user?.phoneNumber || ''}</p>
                        </TableCell>
                        <TableCell className="font-bold text-xs">#{emi.installmentNumber}</TableCell>
                        <TableCell className="text-xs font-medium text-slate-700">
                          {new Date(emi.dueDate).toLocaleDateString('en-IN')}
                        </TableCell>
                        <TableCell className="font-extrabold text-xs text-slate-900">
                          ₹ {emi.amount.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className="text-xs text-slate-500">
                          P: ₹ {emi.principalComponent.toLocaleString('en-IN')} | I: ₹ {emi.interestComponent.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={emi.status} />
                        </TableCell>
                        <TableCell align="right">
                          {emi.status !== 'PAID' ? (
                            <button
                              onClick={() =>
                                navigate(
                                  `/repayments/${emi.loanId}/record?installment=${emi.installmentNumber}&amount=${emi.amount}&ref=${emi.referenceNumber}&borrower=${encodeURIComponent(emi.user?.name || '')}`
                                )
                              }
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs transition-colors"
                            >
                              Record Payment
                            </button>
                          ) : (
                            <span className="text-xs font-semibold text-emerald-600 flex items-center justify-end gap-1">
                              <CheckCircle size={14} /> Paid
                            </span>
                          )}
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
                Showing {repayments.length} of {pagination.total} entries
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="small"
                  variant="outlined"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchRepayments(pagination.page - 1)}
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
                  onClick={() => fetchRepayments(pagination.page + 1)}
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

export default RepaymentsListPage;

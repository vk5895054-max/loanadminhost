import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Search,
  Filter,
  Eye,
  Calendar,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  InputAdornment,
} from '@mui/material';
import { loanService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const LoansListPage = () => {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLoans = async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await loanService.getLoans({
        search,
        status: status !== 'ALL' ? status : undefined,
        page,
        limit: 10,
      });
      setLoans(res.loans || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, pages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to fetch loans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans(1);
  }, [status]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchLoans(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loan Management"
        subtitle="Comprehensive ledger of all disbursed, active, and completed loan facilities"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Loans' },
        ]}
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
                placeholder="Search by loan reference (e.g. 24FIN-...) or borrower name/phone..."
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

            <div className="sm:col-span-4">
              <FormControl fullWidth size="small">
                <InputLabel>Loan Facility Status</InputLabel>
                <Select
                  value={status}
                  label="Loan Facility Status"
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <MenuItem value="ALL">All Statuses</MenuItem>
                  <MenuItem value="DISBURSED">Disbursed Facilities</MenuItem>
                  <MenuItem value="ACTIVE">Active Facilities</MenuItem>
                  <MenuItem value="CLOSED">Closed / Repaid</MenuItem>
                  <MenuItem value="REJECTED">Rejected</MenuItem>
                  <MenuItem value="KYC_PENDING">KYC Pending</MenuItem>
                  <MenuItem value="APPLICATION_CREATED">Application Created</MenuItem>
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

      {/* Loans Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
        {loading ? (
          <LoadingScreen message="Loading loan records..." />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Reference No.</TableCell>
                    <TableCell>Borrower Info</TableCell>
                    <TableCell>Principal Amount</TableCell>
                    <TableCell>Monthly EMI</TableCell>
                    <TableCell>Tenure</TableCell>
                    <TableCell>Facility Status</TableCell>
                    <TableCell>Outstanding</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" className="py-12 text-slate-400 text-sm">
                        No loans found matching the criteria
                      </TableCell>
                    </TableRow>
                  ) : (
                    loans.map((loan) => (
                      <TableRow key={loan.id} hover className="transition-colors">
                        <TableCell className="font-mono text-xs font-bold text-slate-800">
                          {loan.referenceNumber}
                        </TableCell>
                        <TableCell>
                          <p className="font-bold text-xs text-slate-800">{loan.user?.name || 'Borrower'}</p>
                          <p className="text-[11px] text-slate-400">{loan.user?.phoneNumber || ''}</p>
                        </TableCell>
                        <TableCell className="font-extrabold text-xs text-slate-900">
                          ₹ {(loan.amount || 0).toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-slate-700">
                          ₹ {(loan.monthlyEmi || 0).toLocaleString('en-IN')}/mo
                        </TableCell>
                        <TableCell className="text-xs text-slate-600 font-medium">
                          {loan.tenureMonths} Months
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={loan.status} />
                        </TableCell>
                        <TableCell className="font-bold text-xs text-rose-600">
                          ₹ {(loan.outstandingAmount || 0).toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell align="right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => navigate(`/loans/${loan.id}`)}
                              className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs transition-colors flex items-center gap-1"
                              title="View Details"
                            >
                              <Eye size={14} /> View
                            </button>
                            <button
                              onClick={() => navigate(`/loans/${loan.id}/schedule`)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold text-xs transition-colors"
                              title="Repayment Schedule"
                            >
                              Schedule
                            </button>
                          </div>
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
                Showing {loans.length} of {pagination.total} facilities
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="small"
                  variant="outlined"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchLoans(pagination.page - 1)}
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
                  onClick={() => fetchLoans(pagination.page + 1)}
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

export default LoansListPage;

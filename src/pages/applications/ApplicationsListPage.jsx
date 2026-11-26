import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileCheck2,
  Search,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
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
  InputAdornment,
} from '@mui/material';
import { loanService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const ApplicationsListPage = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplications = async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await loanService.getLoans({
        search,
        isApplication: true,
        page,
        limit: 10,
      });
      setApplications(res.loans || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, pages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to fetch loan applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications(1);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchApplications(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loan Applications Review"
        subtitle="Manage pending credit applications, review documents, and approve facilities"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Applications' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />

      {/* Search Toolbar */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="flex-1 w-full">
              <TextField
                fullWidth
                size="small"
                placeholder="Search applications by reference number or applicant name/phone..."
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
            <Button
              type="submit"
              variant="outlined"
              sx={{ borderRadius: '10px', height: '40px', fontWeight: 600, px: 3 }}
            >
              Filter
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Applications Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
        {loading ? (
          <LoadingScreen message="Loading pending loan applications..." />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Application ID</TableCell>
                    <TableCell>Applicant Name</TableCell>
                    <TableCell>Requested Amount</TableCell>
                    <TableCell>Tenure</TableCell>
                    <TableCell>Estimated EMI</TableCell>
                    <TableCell>Application Stage</TableCell>
                    <TableCell>Submitted On</TableCell>
                    <TableCell align="right">Decision</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {applications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" className="py-12 text-slate-400 text-sm">
                        No pending loan applications awaiting review
                      </TableCell>
                    </TableRow>
                  ) : (
                    applications.map((app) => (
                      <TableRow key={app.id} hover className="transition-colors">
                        <TableCell className="font-mono text-xs font-bold text-slate-800">
                          {app.referenceNumber}
                        </TableCell>
                        <TableCell>
                          <p className="font-bold text-xs text-slate-800">{app.user?.name || 'Applicant'}</p>
                          <p className="text-[11px] text-slate-400">{app.user?.phoneNumber || ''}</p>
                        </TableCell>
                        <TableCell className="font-extrabold text-xs text-slate-900">
                          ₹ {(app.amount || 0).toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className="text-xs text-slate-600 font-medium">
                          {app.tenureMonths} Months
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-slate-700">
                          ₹ {(app.monthlyEmi || 0).toLocaleString('en-IN')}/mo
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={app.status} />
                        </TableCell>
                        <TableCell className="text-xs text-slate-500">
                          {new Date(app.createdAt).toLocaleDateString('en-IN')}
                        </TableCell>
                        <TableCell align="right">
                          <button
                            onClick={() => navigate(`/applications/${app.id}/review`)}
                            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors"
                          >
                            Review & Decide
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
                Showing {applications.length} of {pagination.total} pending applications
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="small"
                  variant="outlined"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchApplications(pagination.page - 1)}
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
                  onClick={() => fetchApplications(pagination.page + 1)}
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

export default ApplicationsListPage;

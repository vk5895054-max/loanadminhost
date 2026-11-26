import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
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
import { kycService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const KycListPage = () => {
  const navigate = useNavigate();
  const [kycs, setKycs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [status, setStatus] = useState('ALL');
  const [verificationSource, setVerificationSource] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchKycs = async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await kycService.getKycList({
        status: status !== 'ALL' ? status : undefined,
        verificationSource: verificationSource !== 'ALL' ? verificationSource : undefined,
        search,
        page,
        limit: 10,
      });
      const list = res?.kycs || res?.data?.kycs || [];
      const pag = res?.pagination || res?.data?.pagination || { page: 1, limit: 10, total: list.length, pages: 1 };
      setKycs(list);
      setPagination(pag);
    } catch (err) {
      setError(err.message || 'Failed to fetch KYC records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKycs(1);
  }, [status, verificationSource]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchKycs(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="KYC & Identity Verification"
        subtitle="Authenticate borrower credentials, Aadhaar e-Sign, PAN cards, and facial match scores"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'KYC Verifications' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />

      {/* Filter and Search Bar */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-5">
              <TextField
                fullWidth
                size="small"
                placeholder="Search by borrower name, phone, or PAN..."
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
                <InputLabel>Overall KYC Status</InputLabel>
                <Select
                  value={status}
                  label="Overall KYC Status"
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <MenuItem value="ALL">All Statuses</MenuItem>
                  <MenuItem value="PENDING">Pending Review</MenuItem>
                  <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                  <MenuItem value="VERIFIED">Verified & Approved</MenuItem>
                  <MenuItem value="REJECTED">Rejected</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="sm:col-span-2">
              <FormControl fullWidth size="small">
                <InputLabel>Verification Source</InputLabel>
                <Select
                  value={verificationSource}
                  label="Verification Source"
                  onChange={(e) => setVerificationSource(e.target.value)}
                >
                  <MenuItem value="ALL">All Sources</MenuItem>
                  <MenuItem value="SIGNCARE">SignCare API</MenuItem>
                  <MenuItem value="MANUAL">Manual (Admin)</MenuItem>
                  <MenuItem value="MIXED">SignCare + Manual</MenuItem>
                  <MenuItem value="NONE">Unverified</MenuItem>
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

      {/* KYC Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
        {loading ? (
          <LoadingScreen message="Loading KYC records..." />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Borrower</TableCell>
                    <TableCell>Aadhaar e-KYC</TableCell>
                    <TableCell>PAN Verification</TableCell>
                    <TableCell>Live Face Match</TableCell>
                    <TableCell>Bank Penny Drop</TableCell>
                    <TableCell>Overall Status</TableCell>
                    <TableCell>Verification Source</TableCell>
                    <TableCell align="right">Decision</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {kycs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" className="py-12 text-slate-400 text-sm">
                        No KYC verification records found matching criteria
                      </TableCell>
                    </TableRow>
                  ) : (
                    kycs.map((item) => (
                      <TableRow key={item.id} hover className="transition-colors">
                        <TableCell>
                          <p className="font-bold text-xs text-slate-800">{item.user?.name || 'Borrower'}</p>
                          <p className="text-[11px] text-slate-400">{item.user?.phoneNumber || ''}</p>
                          <span className="font-mono text-[10px] text-slate-500 font-semibold">
                            PAN: {item.user?.panNumber || 'N/A'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={item.aadhaar?.status || 'PENDING'} />
                          {item.aadhaar?.verificationSource && (
                            <span className={`block mt-1 text-[10px] font-bold ${item.aadhaar.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                              via {item.aadhaar.verificationSource === 'SIGNCARE' ? 'SignCare' : 'Manual'}
                            </span>
                          )}
                          {(item.aadhaar?.aadhaarNumber || item.aadhaar?.maskedNumber || item.user?.aadhaarNumber) && (
                            <p className="font-mono text-[11px] font-bold text-slate-800 mt-1 bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                              {item.aadhaar?.aadhaarNumber || item.aadhaar?.maskedNumber || item.user?.aadhaarNumber}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={item.pan?.status || 'PENDING'} />
                          {item.pan?.verificationSource && (
                            <span className={`block mt-1 text-[10px] font-bold ${item.pan.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                              via {item.pan.verificationSource === 'SIGNCARE' ? 'SignCare' : 'Manual'}
                            </span>
                          )}
                          {(item.pan?.panNumber || item.user?.panNumber) && (
                            <p className="font-mono text-[11px] font-bold text-slate-800 mt-1 bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                              {item.pan?.panNumber || item.user?.panNumber}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={item.livePhoto?.status || 'PENDING'} />
                          {item.livePhoto?.verificationSource && (
                            <span className={`block mt-1 text-[10px] font-bold ${item.livePhoto.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                              via {item.livePhoto.verificationSource === 'SIGNCARE' ? 'SignCare' : 'Manual'}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={item.bankLink?.status || 'PENDING'} />
                          {item.bankLink?.verificationSource && (
                            <span className={`block mt-1 text-[10px] font-bold ${item.bankLink.verificationSource === 'SIGNCARE' ? 'text-emerald-700' : 'text-amber-700'}`}>
                              via {item.bankLink.verificationSource === 'SIGNCARE' ? 'SignCare' : 'Manual'}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={item.overallStatus} />
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={item.verificationSource || 'NONE'} />
                          {item.verifiedAt && (
                            <p className="text-[10px] text-slate-400 mt-1">
                              {new Date(item.verifiedAt).toLocaleDateString('en-IN')}
                            </p>
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <button
                            onClick={() => navigate(`/kyc/${item.id}/review`)}
                            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors"
                          >
                            Inspect & Verify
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
                Showing {kycs.length} of {pagination.total} KYC profiles
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="small"
                  variant="outlined"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchKycs(pagination.page - 1)}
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
                  onClick={() => fetchKycs(pagination.page + 1)}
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

export default KycListPage;

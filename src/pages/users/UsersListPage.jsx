import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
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
import { userService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const UsersListPage = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [isActive, setIsActive] = useState('');
  const [verificationSource, setVerificationSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchUsers = async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const res = await userService.getUsers({
        search,
        role: role || undefined,
        isActive: isActive !== '' ? isActive : undefined,
        verificationSource: verificationSource || undefined,
        page,
        limit: 10,
      });
      setUsers(res.users || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, pages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1);
  }, [role, isActive, verificationSource]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Borrower & User Management"
        subtitle="Manage all registered platform users, risk ratings, and credit limits"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Users' },
        ]}
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<UserPlus size={18} />}
            onClick={() => navigate('/users/create')}
            sx={{ borderRadius: '12px', fontWeight: 700 }}
          >
            Onboard New User
          </Button>
        }
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={actionSuccess} onClose={() => setActionSuccess('')} />

      {/* Search & Filter Toolbar */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-4">
              <TextField
                fullWidth
                size="small"
                placeholder="Search by name, phone, email, PAN..."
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
                <InputLabel>Role Filter</InputLabel>
                <Select
                  value={role}
                  label="Role Filter"
                  onChange={(e) => setRole(e.target.value)}
                >
                  <MenuItem value="">All Roles</MenuItem>
                  <MenuItem value="USER">User (Borrower)</MenuItem>
                  <MenuItem value="ADMIN">Administrator</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="sm:col-span-2">
              <FormControl fullWidth size="small">
                <InputLabel>Account Status</InputLabel>
                <Select
                  value={isActive}
                  label="Account Status"
                  onChange={(e) => setIsActive(e.target.value)}
                >
                  <MenuItem value="">All Statuses</MenuItem>
                  <MenuItem value="true">Active Only</MenuItem>
                  <MenuItem value="false">Inactive Only</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="sm:col-span-2">
              <FormControl fullWidth size="small">
                <InputLabel>KYC Verification</InputLabel>
                <Select
                  value={verificationSource}
                  label="KYC Verification"
                  onChange={(e) => setVerificationSource(e.target.value)}
                >
                  <MenuItem value="">All KYC Sources</MenuItem>
                  <MenuItem value="SIGNCARE">SignCare Verified</MenuItem>
                  <MenuItem value="MANUAL">Manually Verified</MenuItem>
                  <MenuItem value="MIXED">SignCare + Manual</MenuItem>
                  <MenuItem value="NONE">Not Verified</MenuItem>
                </Select>
              </FormControl>
            </div>

            <div className="sm:col-span-2 flex gap-2">
              <Button
                type="submit"
                variant="outlined"
                fullWidth
                sx={{ borderRadius: '10px', height: '40px', fontWeight: 600 }}
              >
                Search
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
        {loading ? (
          <LoadingScreen message="Loading users from database..." />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Borrower Name</TableCell>
                    <TableCell>Contact Details</TableCell>
                    <TableCell>Identity (PAN / Aadhaar)</TableCell>
                    <TableCell>KYC Verification</TableCell>
                    <TableCell>Employment / Income</TableCell>
                    <TableCell>Credit Limit</TableCell>
                    <TableCell>Account Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" className="py-12 text-slate-400 text-sm">
                        No users match the search criteria
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user) => (
                      <TableRow key={user.id} hover className="transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
                              {user.name ? user.name.charAt(0) : user.phoneNumber?.slice(-2)}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-slate-800">{user.name || 'Unnamed Borrower'}</p>
                              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                                {user.role}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-xs font-semibold text-slate-800">{user.phoneNumber}</p>
                          <p className="text-[11px] text-slate-400">{user.email || 'No email registered'}</p>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md block w-fit">
                            PAN: {user.panNumber || 'NOT PROVIDED'}
                          </span>
                          {user.aadhaarNumber && user.aadhaarNumber !== 'N/A' && (
                            <span className="font-mono text-[11px] font-bold text-slate-800 block mt-1 bg-slate-50 px-2 py-0.5 rounded border border-slate-200/60 w-fit">
                              UID: {user.aadhaarNumber}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <StatusBadge status={user.kycStatus || 'PENDING'} />
                            <StatusBadge status={user.kycVerificationSource || 'NONE'} />
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-xs font-bold text-slate-700">{user.employmentType || 'N/A'}</p>
                          <p className="text-[11px] text-slate-400">
                            {user.monthlyIncome ? `₹ ${user.monthlyIncome.toLocaleString('en-IN')}/mo` : 'Income not set'}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="text-xs font-extrabold text-blue-700">
                            ₹ {(user.creditLimit || 0).toLocaleString('en-IN')}
                          </p>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {user.isEligible ? 'Pre-Approved' : 'Standard'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={user.isActive ? 'ACTIVE_USER' : 'INACTIVE_USER'} />
                        </TableCell>
                        <TableCell align="right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => navigate(`/users/${user.id}`)}
                              className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                              title="View Full Profile"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => navigate(`/users/${user.id}/edit`)}
                              className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                              title="Edit User"
                            >
                              <Edit2 size={16} />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination Controls */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing {users.length} of {pagination.total} registered users
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="small"
                  variant="outlined"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchUsers(pagination.page - 1)}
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
                  onClick={() => fetchUsers(pagination.page + 1)}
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

export default UsersListPage;

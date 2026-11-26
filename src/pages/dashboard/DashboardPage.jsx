import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CreditCard,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  ArrowUpRight,
  ShieldCheck,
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
  Button,
} from '@mui/material';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { dashboardService, kycService } from '../../services/adminServices';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

const PIE_COLORS = ['#2563eb', '#10b981', '#f59e0b', '#dc2626', '#8b5cf6'];

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [recentKycs, setRecentKycs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const [statsRes, kycRes] = await Promise.all([
        dashboardService.getStats(),
        kycService.getKycList({ limit: 5 }),
      ]);
      setData(statsRes);
      const kycs = kycRes?.kycs || kycRes?.data?.kycs || [];
      setRecentKycs(kycs);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) return <LoadingScreen message="Loading live operational metrics..." />;

  const metrics = data?.metrics || {};
  const monthlyTrends = data?.monthlyTrends || [];
  const loanStatusData = (data?.loanStatusDistribution || []).map((item) => ({
    name: item._id ? item._id.replace(/_/g, ' ') : 'Unknown',
    value: item.count,
  }));
  const recentLoans = data?.recentLoans || [];
  const recentTransactions = data?.recentTransactions || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Admin Overview & Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time portfolio visibility, automated borrower risk scoring, and loan disbursements.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outlined"
            size="small"
            onClick={() => navigate('/applications')}
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, fontSize: '0.8125rem' }}
          >
            Review Applications ({metrics.pendingApplicationsCount || 0})
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => navigate('/kyc')}
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, fontSize: '0.8125rem' }}
          >
            Verify KYC ({metrics.pendingKycs || 0})
          </Button>
          <Button
            variant="contained"
            size="small"
            onClick={() => navigate('/repayments')}
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, fontSize: '0.8125rem', boxShadow: 'none' }}
          >
            Manage Repayments
          </Button>
        </div>
      </div>

      <AlertBanner severity="error" message={error} />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Total Registered Borrowers"
          value={metrics.totalUsers?.toLocaleString('en-IN') || '0'}
          subtitle={`${metrics.activeUsers || 0} active accounts`}
          icon={Users}
          color="blue"
          onClick={() => navigate('/users')}
        />
        <StatCard
          title="Total Disbursed Volume"
          value={`₹ ${(metrics.totalDisbursedAmount || 0).toLocaleString('en-IN')}`}
          subtitle={`${metrics.activeLoansCount || 0} active loans funded`}
          icon={TrendingUp}
          color="emerald"
          onClick={() => navigate('/loans')}
        />
        <StatCard
          title="Collections Received"
          value={`₹ ${(metrics.totalCollectedAmount || 0).toLocaleString('en-IN')}`}
          subtitle={`${metrics.paidEmisCount || 0} installments collected`}
          icon={DollarSign}
          color="purple"
          onClick={() => navigate('/repayments')}
        />
        <StatCard
          title="Outstanding Portfolio"
          value={`₹ ${(metrics.totalOutstandingAmount || 0).toLocaleString('en-IN')}`}
          subtitle={`${metrics.overdueEmisCount || 0} overdue installments`}
          icon={CreditCard}
          color="amber"
          onClick={() => navigate('/loans')}
        />
      </div>

      {/* Secondary Operational Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => navigate('/applications')}
          className="card-hover p-4 rounded-2xl bg-white border border-slate-200/80 cursor-pointer flex items-center justify-between shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Pending Applications</p>
              <h4 className="text-xl font-bold text-slate-900">{metrics.pendingApplicationsCount || 0}</h4>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400" />
        </div>

        <div
          onClick={() => navigate('/kyc')}
          className="card-hover p-4 rounded-2xl bg-white border border-slate-200/80 cursor-pointer flex items-center justify-between shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Pending KYC Review</p>
              <h4 className="text-xl font-bold text-slate-900">{metrics.pendingKycs || 0}</h4>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400" />
        </div>

        <div
          onClick={() => navigate('/repayments')}
          className="card-hover p-4 rounded-2xl bg-white border border-slate-200/80 cursor-pointer flex items-center justify-between shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
              <AlertCircle size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Overdue Repayments</p>
              <h4 className="text-xl font-bold text-slate-900">{metrics.overdueEmisCount || 0}</h4>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400" />
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Volume Bar Chart */}
        <Card className="lg:col-span-2 border border-slate-200/80 bg-white shadow-xs rounded-2xl">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Monthly Disbursements & Repayments</h3>
                <p className="text-xs text-slate-500">Funded principal volume vs recovered collections</p>
              </div>
              <button
                onClick={() => navigate('/reports')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                Full Analytics <ChevronRight size={14} />
              </button>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrends}>
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    formatter={(val) => `₹ ${Number(val).toLocaleString('en-IN')}`}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="amount" name="Disbursements (₹)" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="repayments" name="Repayments (₹)" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Loan Portfolio Status Distribution */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900">Portfolio Distribution</h3>
              <p className="text-xs text-slate-500">Distribution of all active and pending facilities</p>
            </div>
            <div className="h-64 w-full flex items-center justify-center">
              {loanStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={loanStatusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {loanStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs text-slate-400">No active facilities recorded</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Operational Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Recent Applications & Loans</h3>
                <p className="text-xs text-slate-500">Latest loan applications across all statuses</p>
              </div>
              <button
                onClick={() => navigate('/loans')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                View All <ChevronRight size={14} />
              </button>
            </div>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Reference</TableCell>
                    <TableCell>Borrower</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentLoans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" className="py-6 text-slate-400 text-xs">
                        No loans found
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentLoans.map((loan) => (
                      <TableRow key={loan._id} hover className="transition-colors">
                        <TableCell className="font-mono text-xs font-semibold text-slate-700">
                          {loan.referenceNumber || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <p className="font-semibold text-xs text-slate-800">{loan.user?.name || 'Borrower'}</p>
                          <p className="text-[11px] text-slate-400">{loan.user?.phoneNumber || ''}</p>
                        </TableCell>
                        <TableCell className="font-bold text-xs text-slate-900">
                          ₹ {(loan.amount || 0).toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={loan.status} />
                        </TableCell>
                        <TableCell align="right">
                          <button
                            onClick={() =>
                              loan.status.includes('PENDING') || loan.status.includes('CREATED')
                                ? navigate(`/applications/${loan._id}/review`)
                                : navigate(`/loans/${loan._id}`)
                            }
                            className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100 transition-colors"
                          >
                            Manage
                          </button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Recent Transactions</h3>
                <p className="text-xs text-slate-500">Live disbursements and repayment ledger</p>
              </div>
              <button
                onClick={() => navigate('/transactions')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                View Ledger <ChevronRight size={14} />
              </button>
            </div>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Txn ID</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Detail</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" className="py-6 text-slate-400 text-xs">
                        No transactions recorded
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentTransactions.map((tx) => (
                      <TableRow key={tx._id} hover className="transition-colors">
                        <TableCell className="font-mono text-xs font-semibold text-slate-700">
                          {tx.transactionId}
                        </TableCell>
                        <TableCell>
                          <span className="text-[11px] font-bold text-slate-600 uppercase">
                            {tx.type?.replace(/_/g, ' ')}
                          </span>
                        </TableCell>
                        <TableCell className="font-bold text-xs text-slate-900">
                          ₹ {(tx.amount || 0).toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={tx.status} />
                        </TableCell>
                        <TableCell align="right">
                          <button
                            onClick={() => navigate(`/transactions/${tx._id}`)}
                            className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg transition-colors"
                          >
                            Receipt
                          </button>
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

      {/* KYC Verification Section */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">KYC Verification Section</h3>
                <p className="text-xs text-slate-500">Live borrower identity dossiers, PAN cards, and compliance approval</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/kyc')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 self-start sm:self-auto"
            >
              View All KYC Verifications <ChevronRight size={14} />
            </button>
          </div>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Borrower</TableCell>
                  <TableCell>PAN Details</TableCell>
                  <TableCell>Aadhaar e-KYC</TableCell>
                  <TableCell>Employment & Income</TableCell>
                  <TableCell>Overall Status</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentKycs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" className="py-8 text-slate-400 text-xs">
                      No KYC verification records found
                    </TableCell>
                  </TableRow>
                ) : (
                  recentKycs.map((item) => (
                    <TableRow key={item.id} hover className="transition-colors">
                      <TableCell>
                        <p className="font-bold text-xs text-slate-800">{item.user?.name || 'Borrower'}</p>
                        <p className="text-[11px] text-slate-400">{item.user?.phoneNumber || ''}</p>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                          {item.pan?.panNumber || item.user?.panNumber || 'Not submitted'}
                        </span>
                        <div className="mt-1">
                          <StatusBadge status={item.pan?.status || 'PENDING'} />
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={item.aadhaar?.status || 'PENDING'} />
                        {(item.aadhaar?.aadhaarNumber || item.user?.aadhaarNumber) && (
                          <p className="font-mono text-[11px] font-bold text-slate-700 mt-1">
                            {item.aadhaar?.aadhaarNumber || item.user?.aadhaarNumber}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-semibold text-slate-700">{item.user?.employmentType || 'N/A'}</p>
                        <p className="text-[11px] text-slate-500">
                          ₹ {(item.user?.monthlyIncome || 0).toLocaleString('en-IN')}/mo
                        </p>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={item.overallStatus} />
                      </TableCell>
                      <TableCell align="right">
                        <button
                          onClick={() => navigate(`/kyc/${item.id}/review`)}
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-lg border border-blue-100 transition-colors"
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
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;

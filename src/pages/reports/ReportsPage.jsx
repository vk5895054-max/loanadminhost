import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  PieChart as PieIcon,
  Users,
  Printer,
  Download,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react';
import {
  Card,
  CardContent,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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
import { reportService, dashboardService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#dc2626', '#8b5cf6'];

export const ReportsPage = () => {
  const [reportData, setReportData] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError('');
      const [rRes, dRes] = await Promise.all([
        reportService.getReports(),
        dashboardService.getStats(),
      ]);
      setReportData(rRes);
      setDashboardData(dRes);
    } catch (err) {
      setError(err.message || 'Failed to generate operational reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  if (loading) return <LoadingScreen message="Aggregating lending portfolio reports..." />;

  const summary = reportData?.summary || {};
  const kycStats = (reportData?.kycStats || []).map((s) => ({
    name: s._id ? s._id.replace(/_/g, ' ') : 'Pending',
    value: s.count,
  }));
  const employmentStats = reportData?.employmentStats || [];
  const monthlyTrends = dashboardData?.monthlyTrends || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Portfolio Reports & Deep Analytics"
        subtitle="Executive summary of lending disbursement performance, NPL ratios, and KYC conversion"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Reports' },
        ]}
        action={
          <Button
            variant="outlined"
            startIcon={<Printer size={16} />}
            onClick={() => window.print()}
            sx={{ borderRadius: '10px' }}
          >
            Print Executive Report
          </Button>
        }
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />

      {/* High-Level Financial Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Disbursed Principal"
          value={`₹ ${(summary.totalDisbursedPrincipal || 0).toLocaleString('en-IN')}`}
          subtitle={`${summary.totalDisbursedLoans || 0} loans funded`}
          icon={TrendingUp}
          color="blue"
        />
        <StatCard
          title="Interest Income Generated"
          value={`₹ ${(summary.totalInterestGenerated || 0).toLocaleString('en-IN')}`}
          subtitle="Portfolio yield"
          icon={DollarSign}
          color="emerald"
        />
        <StatCard
          title="Total Recovered Repayments"
          value={`₹ ${(summary.totalRepaymentsCollected || 0).toLocaleString('en-IN')}`}
          subtitle={`Recovery Rate: ${summary.recoveryRate || '0%'}`}
          icon={ShieldCheck}
          color="purple"
        />
        <StatCard
          title="Total Overdue Amount"
          value={`₹ ${(summary.totalOverdueAmount || 0).toLocaleString('en-IN')}`}
          subtitle="Monitored collections"
          icon={BarChart3}
          color="rose"
        />
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-1">Disbursements vs Collections (Monthly)</h3>
          <p className="text-xs text-slate-500 mb-4">Capital deployed vs incoming borrower EMI flows</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrends}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(val) => `₹ ${Number(val).toLocaleString('en-IN')}`}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="amount" name="Disbursements" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="repayments" name="Collections" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* KYC Verification Distribution */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-1">KYC Pipeline Funnel</h3>
          <p className="text-xs text-slate-500 mb-4">Status of identity and bank verification submissions</p>
          <div className="h-64 w-full flex items-center justify-center">
            {kycStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={kycStats}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                  >
                    {kycStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-400">No KYC records</p>
            )}
          </div>
        </Card>
      </div>

      {/* Demographics & Underwriting Breakdown */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
        <h3 className="text-base font-bold text-slate-900 mb-1">Borrower Employment & Income Segments</h3>
        <p className="text-xs text-slate-500 mb-4">Risk concentration categorized by borrower employment profile</p>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Employment Category</TableCell>
                <TableCell>Active Borrowers</TableCell>
                <TableCell>Average Declared Monthly Income</TableCell>
                <TableCell>Underwriting Profile</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employmentStats.map((emp) => (
                <TableRow key={emp._id || 'unknown'} hover>
                  <TableCell className="font-bold text-xs text-slate-800">
                    {emp._id ? emp._id.replace(/_/g, ' ') : 'Unspecified'}
                  </TableCell>
                  <TableCell className="text-xs font-semibold">{emp.count} Users</TableCell>
                  <TableCell className="font-bold text-xs text-slate-900">
                    ₹ {Math.round(emp.avgIncome || 0).toLocaleString('en-IN')}/mo
                  </TableCell>
                  <TableCell className="text-xs text-slate-600">
                    {emp._id === 'SALARIED' ? 'Prime Salaried Tier (Lowest Default)' : 'Self-Employed / Business Tier'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </div>
  );
};

export default ReportsPage;

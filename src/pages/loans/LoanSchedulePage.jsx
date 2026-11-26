import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Receipt,
  Calendar,
  DollarSign,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowLeft,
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
  Button,
} from '@mui/material';
import { loanService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const LoanSchedulePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLoan = async () => {
      try {
        setLoading(true);
        const res = await loanService.getLoanById(id);
        setLoan(res.loan);
      } catch (err) {
        setError(err.message || 'Failed to fetch repayment schedule');
      } finally {
        setLoading(false);
      }
    };
    fetchLoan();
  }, [id]);

  if (loading) return <LoadingScreen message="Loading complete amortization schedule..." />;
  if (error) return <AlertBanner severity="error" message={error} />;

  const schedule = loan?.repaymentSchedule || [];
  const paidCount = schedule.filter((s) => s.status === 'PAID').length;
  const overdueCount = schedule.filter((s) => s.status === 'OVERDUE').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Amortization Schedule: ${loan.referenceNumber || 'Loan'}`}
        subtitle={`Complete ${loan.tenureMonths}-month EMI breakdown for borrower ${loan.user?.name || ''}`}
        backUrl={`/loans/${id}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Loans', path: '/loans' },
          { label: loan.referenceNumber || 'Facility', path: `/loans/${id}` },
          { label: 'Repayment Schedule' },
        ]}
      />

      {/* Progress Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="border border-slate-200/80 bg-white p-4 rounded-xl shadow-xs">
          <p className="text-xs text-slate-500 font-semibold uppercase">Total Installments</p>
          <h3 className="text-xl font-bold text-slate-900 mt-1">{schedule.length} Months</h3>
        </Card>
        <Card className="border border-slate-200/80 bg-white p-4 rounded-xl shadow-xs">
          <p className="text-xs text-slate-500 font-semibold uppercase">Paid Installments</p>
          <h3 className="text-xl font-bold text-emerald-600 mt-1">{paidCount} Paid</h3>
        </Card>
        <Card className="border border-slate-200/80 bg-white p-4 rounded-xl shadow-xs">
          <p className="text-xs text-slate-500 font-semibold uppercase">Pending Installments</p>
          <h3 className="text-xl font-bold text-amber-600 mt-1">{schedule.length - paidCount} Remaining</h3>
        </Card>
        <Card className="border border-slate-200/80 bg-white p-4 rounded-xl shadow-xs">
          <p className="text-xs text-slate-500 font-semibold uppercase">Outstanding Balance</p>
          <h3 className="text-xl font-bold text-rose-600 mt-1">₹ {(loan.outstandingAmount || 0).toLocaleString('en-IN')}</h3>
        </Card>
      </div>

      {/* Schedule Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>EMI #</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Total EMI Amount</TableCell>
                <TableCell>Principal Component</TableCell>
                <TableCell>Interest Component</TableCell>
                <TableCell>Remaining Principal</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Payment Date</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {schedule.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" className="py-12 text-slate-400 text-sm">
                    No schedule generated for this loan facility yet
                  </TableCell>
                </TableRow>
              ) : (
                schedule.map((entry) => (
                  <TableRow key={entry.installmentNumber} hover>
                    <TableCell className="font-extrabold text-xs text-slate-900">
                      #{entry.installmentNumber}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-700">
                      {new Date(entry.dueDate).toLocaleDateString('en-IN')}
                    </TableCell>
                    <TableCell className="font-bold text-xs text-slate-900">
                      ₹ {entry.amount.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      ₹ {entry.principalComponent.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      ₹ {entry.interestComponent.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-xs font-mono font-semibold text-slate-800">
                      ₹ {entry.outstandingPrincipal.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={entry.status} />
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {entry.paidAt ? new Date(entry.paidAt).toLocaleDateString('en-IN') : '—'}
                    </TableCell>
                    <TableCell align="right">
                      {entry.status !== 'PAID' ? (
                        <button
                          onClick={() =>
                            navigate(
                              `/repayments/${loan._id}/record?installment=${entry.installmentNumber}&amount=${entry.amount}`
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs transition-colors"
                        >
                          Record Payment
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-600 font-semibold flex items-center justify-end gap-1">
                          <CheckCircle size={14} /> Settled
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </div>
  );
};

export default LoanSchedulePage;

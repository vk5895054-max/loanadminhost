import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DollarSign,
  Receipt,
  User,
  CreditCard,
  Calendar,
  CheckCircle,
  Building,
  Printer,
  ArrowLeft,
} from 'lucide-react';
import { Card, CardContent, Button } from '@mui/material';
import { transactionService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const TransactionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tx, setTx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTx = async () => {
      try {
        setLoading(true);
        const res = await transactionService.getTransactionById(id);
        setTx(res);
      } catch (err) {
        setError(err.message || 'Failed to fetch transaction record');
      } finally {
        setLoading(false);
      }
    };
    fetchTx();
  }, [id]);

  if (loading) return <LoadingScreen message="Loading transaction receipt..." />;
  if (error) return <AlertBanner severity="error" message={error} />;

  const user = tx?.user || {};
  const loan = tx?.loan || {};

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader
        title={`Transaction: ${tx?.transactionId || 'Receipt'}`}
        subtitle={`Recorded on ${new Date(tx?.createdAt).toLocaleString('en-IN')}`}
        backUrl="/transactions"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Transactions', path: '/transactions' },
          { label: tx?.transactionId || 'Receipt' },
        ]}
        action={
          <Button
            variant="outlined"
            startIcon={<Printer size={16} />}
            onClick={() => window.print()}
            sx={{ borderRadius: '10px' }}
          >
            Print Receipt
          </Button>
        }
      />

      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between pb-6 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Official Receipt</span>
            <h2 className="text-2xl font-mono font-extrabold text-slate-900 mt-1">{tx?.transactionId}</h2>
          </div>
          <StatusBadge status={tx?.status} size="medium" />
        </div>

        {/* Transaction Amount Highlight */}
        <div className="my-6 p-6 rounded-2xl bg-slate-50 border border-slate-100 text-center">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            {tx?.type?.replace(/_/g, ' ')} AMOUNT
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            ₹ {(tx?.amount || 0).toLocaleString('en-IN')}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Payment Rail: <strong className="text-slate-800">{tx?.paymentMethod?.replace(/_/g, ' ')}</strong>
          </p>
        </div>

        {/* Details Grid */}
        <div className="space-y-4 text-xs">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Transaction Reference No.:</span>
            <span className="font-mono font-bold text-slate-800">{tx?.referenceNumber || 'N/A'}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Borrower Account:</span>
            <span className="font-bold text-slate-800">{user.name || 'Borrower'} ({user.phoneNumber})</span>
          </div>
          {loan._id && (
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Linked Loan Facility:</span>
              <button
                onClick={() => navigate(`/loans/${loan._id}`)}
                className="font-mono font-bold text-blue-600 hover:text-blue-800"
              >
                {loan.referenceNumber} (₹ {(loan.amount || 0).toLocaleString('en-IN')})
              </button>
            </div>
          )}
          {tx?.installmentNumber && (
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">EMI Installment Covered:</span>
              <span className="font-bold text-slate-800">Installment #{tx.installmentNumber}</span>
            </div>
          )}
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Timestamp:</span>
            <span className="font-medium text-slate-800">{new Date(tx?.createdAt).toLocaleString('en-IN')}</span>
          </div>
          {tx?.notes && (
            <div className="py-2">
              <span className="text-slate-500 block mb-1">Administrative Notes:</span>
              <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                {tx.notes}
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default TransactionDetailPage;

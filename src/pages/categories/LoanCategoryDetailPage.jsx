import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Layers,
  Edit2,
  Trash2,
  DollarSign,
  Calendar,
  Percent,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent, Button } from '@mui/material';
import { categoryService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const LoanCategoryDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        setLoading(true);
        const res = await categoryService.getCategoryById(id);
        setCategory(res);
      } catch (err) {
        setError(err.message || 'Failed to fetch category details');
      } finally {
        setLoading(false);
      }
    };
    fetchCategory();
  }, [id]);

  if (loading) return <LoadingScreen message="Loading category specification..." />;
  if (error) return <AlertBanner severity="error" message={error} />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title={category?.name || 'Loan Category'}
        subtitle={`Product Code: ${category?.code}`}
        backUrl="/loan-categories"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Loan Categories', path: '/loan-categories' },
          { label: category?.name || 'Category' },
        ]}
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<Edit2 size={16} />}
            onClick={() => navigate(`/loan-categories/${id}/edit`)}
            sx={{ borderRadius: '10px', fontWeight: 700 }}
          >
            Edit Category
          </Button>
        }
      />

      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
        <div className="flex items-center justify-between pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-900">{category?.name}</h2>
              {category?.badge && (
                <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full">
                  {category?.badge}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">{category?.description}</p>
          </div>
          <StatusBadge status={category?.isActive ? 'ACTIVE_USER' : 'INACTIVE_USER'} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 text-xs">
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Minimum Amount</span>
            <span className="text-base font-bold text-slate-900 mt-1 block">
              ₹ {(category?.minAmount || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Maximum Amount</span>
            <span className="text-base font-bold text-slate-900 mt-1 block">
              ₹ {(category?.maxAmount || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Monthly Interest</span>
            <span className="text-base font-extrabold text-blue-700 mt-1 block">
              {((category?.monthlyInterestRate || 0) * 100).toFixed(2)}% p.m.
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Annual Interest</span>
            <span className="text-base font-bold text-slate-900 mt-1 block">
              {((category?.annualInterestRate || 0) * 100).toFixed(1)}% p.a.
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Processing Fee</span>
            <span className="text-base font-bold text-slate-900 mt-1 block">
              {category?.processingFeePercent ? `${category.processingFeePercent}%` : 'Zero Fee Offer'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold uppercase block">Supported Tenures</span>
            <span className="text-base font-bold text-slate-900 mt-1 block">
              {category?.allowedTenures?.join(', ')} Months
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default LoanCategoryDetailPage;

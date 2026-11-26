import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  Plus,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Tag,
  DollarSign,
  Calendar,
} from 'lucide-react';
import {
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
} from '@mui/material';
import { categoryService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const LoanCategoriesListPage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await categoryService.getCategories();
      setCategories(res || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch loan categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loan Categories & Products"
        subtitle="Configure loan product offerings, tenure parameters, and commercial interest rates"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Loan Categories' },
        ]}
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<Plus size={18} />}
            onClick={() => navigate('/loan-categories/create')}
            sx={{ borderRadius: '12px', fontWeight: 700 }}
          >
            Create Loan Category
          </Button>
        }
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingScreen message="Loading loan categories & products..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat) => (
            <Card
              key={cat.id}
              className="card-hover border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 relative overflow-hidden"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{cat.name}</h3>
                    {cat.badge && (
                      <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        {cat.badge}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-400 uppercase">
                    CODE: {cat.code}
                  </span>
                </div>
                <StatusBadge status={cat.isActive ? 'ACTIVE_USER' : 'INACTIVE_USER'} />
              </div>

              <p className="text-xs text-slate-500 mt-2 line-clamp-2">{cat.description}</p>

              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 mt-4 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Facility Range</span>
                  <span className="font-bold text-slate-800 text-xs mt-0.5 block">
                    ₹ {(cat.minAmount || 0).toLocaleString('en-IN')} - ₹ {(cat.maxAmount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Interest Rate</span>
                  <span className="font-extrabold text-blue-700 text-xs mt-0.5 block">
                    {((cat.monthlyInterestRate || 0) * 100).toFixed(1)}% p.m.
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Allowed Tenures</span>
                  <span className="font-bold text-slate-800 text-xs mt-0.5 block">
                    {cat.allowedTenures?.join(', ')} Mos
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-slate-100">
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => navigate(`/loan-categories/${cat.id}`)}
                  sx={{ borderRadius: '8px', textTransform: 'none' }}
                >
                  View Details
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => navigate(`/loan-categories/${cat.id}/edit`)}
                  sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
                >
                  Edit Category
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default LoanCategoriesListPage;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { Save } from 'lucide-react';
import { categoryService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';

export const LoanCategoryCreatePage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    minAmount: 10000,
    maxAmount: 500000,
    monthlyInterestRate: 0.012,
    annualInterestRate: 0.144,
    processingFeePercent: 0,
    allowedTenuresStr: '12, 24, 36, 48',
    badge: 'Popular',
    isActive: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const allowedTenures = formData.allowedTenuresStr
        .split(',')
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !isNaN(n));

      await categoryService.createCategory({
        ...formData,
        minAmount: Number(formData.minAmount),
        maxAmount: Number(formData.maxAmount),
        monthlyInterestRate: Number(formData.monthlyInterestRate),
        annualInterestRate: Number(formData.annualInterestRate),
        processingFeePercent: Number(formData.processingFeePercent),
        allowedTenures,
      });

      setSuccess('Loan category product created successfully!');
      setTimeout(() => navigate('/loan-categories'), 1000);
    } catch (err) {
      setError(err.message || 'Failed to create loan category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Create Loan Category Product"
        subtitle="Define new commercial loan tier, allowable tenures, and interest rates"
        backUrl="/loan-categories"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Loan Categories', path: '/loan-categories' },
          { label: 'Create' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit}>
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Product Specifications</h3>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  color="primary"
                />
              }
              label={<span className="text-xs font-bold text-slate-700">Product Active</span>}
            />
          </div>

          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Name *</label>
                <TextField
                  fullWidth
                  placeholder="e.g. Wedding & Event Loan"
                  value={formData.name}
                  onChange={handleChange('name')}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Code *</label>
                <TextField
                  fullWidth
                  placeholder="e.g. WEDDING_LOAN"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
              <TextField
                fullWidth
                multiline
                rows={2}
                placeholder="Product description and borrower qualification notes..."
                value={formData.description}
                onChange={handleChange('description')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Min Facility (₹) *</label>
                <TextField
                  fullWidth
                  type="number"
                  value={formData.minAmount}
                  onChange={handleChange('minAmount')}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Max Facility (₹) *</label>
                <TextField
                  fullWidth
                  type="number"
                  value={formData.maxAmount}
                  onChange={handleChange('maxAmount')}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Allowed Tenures (Months) *</label>
                <TextField
                  fullWidth
                  placeholder="12, 24, 36, 48"
                  value={formData.allowedTenuresStr}
                  onChange={handleChange('allowedTenuresStr')}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Monthly Interest (0.012 = 1.2%)</label>
                <TextField
                  fullWidth
                  type="number"
                  step="0.001"
                  value={formData.monthlyInterestRate}
                  onChange={handleChange('monthlyInterestRate')}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Annual Interest (0.144 = 14.4%)</label>
                <TextField
                  fullWidth
                  type="number"
                  step="0.001"
                  value={formData.annualInterestRate}
                  onChange={handleChange('annualInterestRate')}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Processing Fee (%)</label>
                <TextField
                  fullWidth
                  type="number"
                  step="0.1"
                  value={formData.processingFeePercent}
                  onChange={handleChange('processingFeePercent')}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Display Badge</label>
              <TextField
                fullWidth
                placeholder="e.g. Low APR, Zero Fee, Instant Disbursal"
                value={formData.badge}
                onChange={handleChange('badge')}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
              <Button
                variant="outlined"
                onClick={() => navigate('/loan-categories')}
                sx={{ borderRadius: '10px', textTransform: 'none', px: 3 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Save size={18} />}
                sx={{ borderRadius: '10px', fontWeight: 700, px: 4 }}
              >
                {loading ? 'Creating Product...' : 'Create Loan Category'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default LoanCategoryCreatePage;

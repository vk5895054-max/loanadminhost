import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  Card,
  CardContent,
  CircularProgress,
} from '@mui/material';
import { Save } from 'lucide-react';
import { configService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingScreen from '../../components/common/LoadingScreen';

export const LoanConfigEditPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);
        const res = await configService.getConfig();
        setFormData({
          minAmount: res.minAmount || 10000,
          maxAmount: res.maxAmount || 500000,
          allowedTenuresStr: (res.allowedTenures || [12, 24, 36, 48]).join(', '),
          defaultTenure: res.defaultTenure || 48,
          monthlyInterestRate: res.monthlyInterestRate || 0.012,
          annualInterestRate: res.annualInterestRate || 0.144,
          interestRateLabel: res.interestRateLabel || '1.2% p.m. (14.4% p.a.)',
          annualInterestRateLabel: res.annualInterestRateLabel || '14.0% p.a.',
          processingFee: res.processingFee || 0,
          processingFeeLabel: res.processingFeeLabel || '₹ 0 (Zero Fee Offer)',
          lenderNbfc: res.lenderNbfc || 'Krazybee Services Pvt Ltd',
          minMonthlyIncome: res.minMonthlyIncome || 15000,
          incomeMultiplier: res.incomeMultiplier || 20,
          penaltyRateDaily: res.penaltyRateDaily || 0.001,
          gracePeriodDays: res.gracePeriodDays || 3,
        });
      } catch (err) {
        setError(err.message || 'Failed to fetch loan configuration');
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const allowedTenures = formData.allowedTenuresStr
        .split(',')
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !isNaN(n));

      await configService.updateConfig({
        ...formData,
        minAmount: Number(formData.minAmount),
        maxAmount: Number(formData.maxAmount),
        defaultTenure: Number(formData.defaultTenure),
        monthlyInterestRate: Number(formData.monthlyInterestRate),
        annualInterestRate: Number(formData.annualInterestRate),
        processingFee: Number(formData.processingFee),
        minMonthlyIncome: Number(formData.minMonthlyIncome),
        incomeMultiplier: Number(formData.incomeMultiplier),
        penaltyRateDaily: Number(formData.penaltyRateDaily),
        gracePeriodDays: Number(formData.gracePeriodDays),
        allowedTenures,
      });

      setSuccess('Global loan configuration updated successfully!');
      setTimeout(() => navigate('/loan-config'), 1000);
    } catch (err) {
      setError(err.message || 'Failed to update configuration');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading configuration parameters..." />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Edit Global Loan Configuration"
        subtitle="Modify platform-wide rates, tenures, and NBFC partner parameters"
        backUrl="/loan-config"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Loan Configuration', path: '/loan-config' },
          { label: 'Edit' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit}>
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-base font-bold text-slate-900">Commercial & Underwriting Parameters</h3>
          </div>

          <CardContent className="p-6 space-y-6">
            <div>
              <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-4">
                1. Interest Rates & Labels
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Monthly Interest Rate</label>
                  <TextField
                    fullWidth
                    type="number"
                    step="0.001"
                    value={formData.monthlyInterestRate}
                    onChange={handleChange('monthlyInterestRate')}
                    helperText="e.g. 0.012 for 1.2% per month"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Annual Interest Rate (APR)</label>
                  <TextField
                    fullWidth
                    type="number"
                    step="0.001"
                    value={formData.annualInterestRate}
                    onChange={handleChange('annualInterestRate')}
                    helperText="e.g. 0.144 for 14.4% per annum"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Interest Rate Display Label</label>
                  <TextField fullWidth value={formData.interestRateLabel} onChange={handleChange('interestRateLabel')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Processing Fee Display Label</label>
                  <TextField fullWidth value={formData.processingFeeLabel} onChange={handleChange('processingFeeLabel')} />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-4">
                2. Facility Range & Permitted Tenures
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Min Loan Facility (₹)</label>
                  <TextField fullWidth type="number" value={formData.minAmount} onChange={handleChange('minAmount')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Max Loan Facility (₹)</label>
                  <TextField fullWidth type="number" value={formData.maxAmount} onChange={handleChange('maxAmount')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Permitted Tenures (Months)</label>
                  <TextField fullWidth value={formData.allowedTenuresStr} onChange={handleChange('allowedTenuresStr')} />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-4">
                3. Partner NBFC & Underwriting Rules
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">NBFC Lending Partner Name</label>
                  <TextField fullWidth value={formData.lenderNbfc} onChange={handleChange('lenderNbfc')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Min Monthly Income (₹)</label>
                  <TextField fullWidth type="number" value={formData.minMonthlyIncome} onChange={handleChange('minMonthlyIncome')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Income Multiplier (x)</label>
                  <TextField fullWidth type="number" value={formData.incomeMultiplier} onChange={handleChange('incomeMultiplier')} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
              <Button
                variant="outlined"
                onClick={() => navigate('/settings/loan-config')}
                sx={{ borderRadius: '10px', textTransform: 'none', px: 3 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={saving}
                startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <Save size={18} />}
                sx={{ borderRadius: '10px', fontWeight: 700, px: 4 }}
              >
                {saving ? 'Updating...' : 'Save Configuration'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default LoanConfigEditPage;

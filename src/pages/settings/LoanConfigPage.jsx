import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sliders,
  Edit2,
  Percent,
  Calendar,
  Building,
  DollarSign,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent, Button } from '@mui/material';
import { configService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const LoanConfigPage = () => {
  const navigate = useNavigate();
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchConfig = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await configService.getConfig();
      setConfig(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch global loan configuration');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  if (loading) return <LoadingScreen message="Loading global lending configuration..." />;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="Global Loan & Interest Rate Configuration"
        subtitle="System-wide defaults for loan quotes, tenure brackets, APR, and underwriting criteria"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Loan Configuration' },
        ]}
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<Edit2 size={16} />}
            onClick={() => navigate('/loan-config/edit')}
            sx={{ borderRadius: '10px', fontWeight: 700 }}
          >
            Edit Configuration
          </Button>
        }
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />

      {/* Grid of config sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Commercial Rates */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Percent size={18} className="text-blue-600" /> Commercial Interest & Fee Structure
          </h3>
          <div className="space-y-4 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Monthly Interest Rate:</span>
              <span className="font-extrabold text-blue-700">
                {((config?.monthlyInterestRate || 0) * 100).toFixed(2)}% per month
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Annual Percentage Rate (APR):</span>
              <span className="font-bold text-slate-800">
                {((config?.annualInterestRate || 0) * 100).toFixed(1)}% per annum
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Interest Display Label:</span>
              <span className="font-semibold text-slate-700">{config?.interestRateLabel}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Processing Fee:</span>
              <span className="font-bold text-slate-800">{config?.processingFeeLabel}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Daily Penalty Rate for Overdue:</span>
              <span className="font-bold text-rose-600">
                {((config?.penaltyRateDaily || 0) * 100).toFixed(2)}% per day
              </span>
            </div>
          </div>
        </Card>

        {/* Facility Limits & Tenures */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <DollarSign size={18} className="text-blue-600" /> Facility Limits & Permitted Tenures
          </h3>
          <div className="space-y-4 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Minimum Permitted Amount:</span>
              <span className="font-bold text-slate-800">
                ₹ {(config?.minAmount || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Maximum Permitted Amount:</span>
              <span className="font-bold text-slate-800">
                ₹ {(config?.maxAmount || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Permitted Tenures:</span>
              <span className="font-bold text-slate-800">
                {config?.allowedTenures?.join(', ')} Months
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Default Tenure Selected:</span>
              <span className="font-bold text-slate-800">{config?.defaultTenure} Months</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Grace Period for Payments:</span>
              <span className="font-bold text-slate-800">{config?.gracePeriodDays || 3} Days</span>
            </div>
          </div>
        </Card>

        {/* Partner NBFC & Compliance */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Building size={18} className="text-blue-600" /> Regulatory Partner & NBFC Facility
          </h3>
          <div className="space-y-4 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Lender NBFC Partner:</span>
              <span className="font-bold text-slate-800">{config?.lenderNbfc}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Regulatory Oversight:</span>
              <span className="font-semibold text-emerald-700">RBI Regulated NBFC</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Digital Agreement Flow:</span>
              <span className="font-semibold text-slate-700">Aadhaar e-Sign Compliant</span>
            </div>
          </div>
        </Card>

        {/* Underwriting Rules */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <ShieldCheck size={18} className="text-blue-600" /> Underwriting Eligibility Multipliers
          </h3>
          <div className="space-y-4 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Minimum Monthly Income Required:</span>
              <span className="font-bold text-slate-800">
                ₹ {(config?.minMonthlyIncome || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Pre-Approved Income Multiplier:</span>
              <span className="font-bold text-blue-700">{config?.incomeMultiplier}x Monthly Income</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Automated Risk Score:</span>
              <span className="font-semibold text-slate-700">Enabled (CIBIL / Experian Proxy)</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoanConfigPage;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  CircularProgress,
} from '@mui/material';
import { UserPlus, ArrowLeft, Save } from 'lucide-react';
import { userService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';

export const UserCreatePage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    email: '',
    password: '',
    panNumber: '',
    aadhaarNumber: '',
    employmentType: 'SALARIED',
    monthlyIncome: '',
    creditLimit: '200000',
    pincode: '',
    role: 'USER',
    isEligible: true,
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
      const created = await userService.createUser(formData);
      setSuccess('User successfully onboarded! Redirecting to user profile...');
      setTimeout(() => {
        navigate(`/users/${created.user.id}`);
      }, 1000);
    } catch (err) {
      setError(err.message || 'Failed to onboard user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Onboard New Borrower"
        subtitle="Manually register a borrower or administrator in the lending platform"
        backUrl="/users"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Users', path: '/users' },
          { label: 'Onboard User' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit}>
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-base font-bold text-slate-900">Borrower Registration Details</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Fill in all mandatory identity and financial eligibility criteria
            </p>
          </div>

          <CardContent className="p-6 space-y-6">
            {/* Identity Information */}
            <div>
              <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-4">
                1. Basic Identity
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <TextField
                    fullWidth
                    placeholder="e.g. Vikramaditya Rao"
                    value={formData.name}
                    onChange={handleChange('name')}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number (10 Digits) *
                  </label>
                  <TextField
                    fullWidth
                    placeholder="9876543210"
                    value={formData.phoneNumber}
                    onChange={handleChange('phoneNumber')}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <TextField
                    fullWidth
                    type="email"
                    placeholder="borrower@example.com"
                    value={formData.email}
                    onChange={handleChange('email')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Initial Password (Optional for mobile login)
                  </label>
                  <TextField
                    fullWidth
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange('password')}
                  />
                </div>
              </div>
            </div>

            {/* Financial & Underwriting */}
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-4">
                2. Credit & Financial Parameters
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">PAN Number *</label>
                  <TextField
                    fullWidth
                    placeholder="ABCDE1234F"
                    value={formData.panNumber}
                    onChange={(e) => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Aadhaar Card Number (12 Digits)</label>
                  <TextField
                    fullWidth
                    placeholder="5894 7281 9012"
                    value={formData.aadhaarNumber}
                    onChange={handleChange('aadhaarNumber')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Employment Type</label>
                  <FormControl fullWidth size="small">
                    <Select value={formData.employmentType} onChange={handleChange('employmentType')}>
                      <MenuItem value="SALARIED">Salaried Employee</MenuItem>
                      <MenuItem value="SELF_EMPLOYED">Self-Employed / Business</MenuItem>
                    </Select>
                  </FormControl>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Declared Monthly Income (₹)</label>
                  <TextField
                    fullWidth
                    type="number"
                    placeholder="50000"
                    value={formData.monthlyIncome}
                    onChange={handleChange('monthlyIncome')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Approved Credit Limit (₹)</label>
                  <TextField
                    fullWidth
                    type="number"
                    placeholder="200000"
                    value={formData.creditLimit}
                    onChange={handleChange('creditLimit')}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Residential Pincode</label>
                  <TextField
                    fullWidth
                    placeholder="560001"
                    value={formData.pincode}
                    onChange={handleChange('pincode')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">System Role</label>
                  <FormControl fullWidth size="small">
                    <Select value={formData.role} onChange={handleChange('role')}>
                      <MenuItem value="USER">User (Standard Borrower)</MenuItem>
                      <MenuItem value="ADMIN">System Administrator</MenuItem>
                    </Select>
                  </FormControl>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
              <Button
                variant="outlined"
                onClick={() => navigate('/users')}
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
                {loading ? 'Creating...' : 'Create & Onboard User'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default UserCreatePage;

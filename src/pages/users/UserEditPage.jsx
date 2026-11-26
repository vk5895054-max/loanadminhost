import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  Switch,
  FormControlLabel,
} from '@mui/material';
import { Save, ArrowLeft } from 'lucide-react';
import { userService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingScreen from '../../components/common/LoadingScreen';

export const UserEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const res = await userService.getUserById(id);
        const u = res.user;
        setFormData({
          name: u.name || '',
          fatherName: u.fatherName || '',
          phoneNumber: u.phoneNumber || '',
          email: u.email || '',
          panNumber: u.panNumber || '',
          aadhaarNumber: u.aadhaarNumber || '',
          education: u.education || '',
          maritalStatus: u.maritalStatus || '',
          preferredLoanAmount: u.preferredLoanAmount || 0,
          employmentType: u.employmentType || 'SALARIED',
          monthlyIncome: u.monthlyIncome || 0,
          creditLimit: u.creditLimit || 0,
          pincode: u.pincode || '',
          role: u.role || 'USER',
          isEligible: !!u.isEligible,
          isActive: !!u.isActive,
        });
      } catch (err) {
        setError(err.message || 'Failed to fetch user details');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSwitchChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await userService.updateUser(id, formData);
      setSuccess('User profile successfully updated!');
      setTimeout(() => {
        navigate(`/users/${id}`);
      }, 1000);
    } catch (err) {
      setError(err.message || 'Failed to update user profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading user details for editing..." />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title={`Edit User: ${formData?.name || 'Borrower'}`}
        subtitle="Update identity records, limit allocation, or system access permissions"
        backUrl={`/users/${id}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Users', path: '/users' },
          { label: formData?.name || 'User', path: `/users/${id}` },
          { label: 'Edit' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit}>
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Modify Account & Credit Parameters</h3>
              <p className="text-xs text-slate-500 mt-0.5">Ensure all changes adhere to risk guidelines</p>
            </div>
            <div className="flex items-center gap-4">
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={handleSwitchChange('isActive')}
                    color="primary"
                  />
                }
                label={<span className="text-xs font-bold text-slate-700">Account Active</span>}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isEligible}
                    onChange={handleSwitchChange('isEligible')}
                    color="success"
                  />
                }
                label={<span className="text-xs font-bold text-slate-700">Eligible</span>}
              />
            </div>
          </div>

          <CardContent className="p-6 space-y-6">
            <div>
              <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-4">
                Personal Identity
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <TextField fullWidth value={formData.name} onChange={handleChange('name')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Father's Name</label>
                  <TextField fullWidth value={formData.fatherName} onChange={handleChange('fatherName')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
                  <TextField fullWidth value={formData.phoneNumber} onChange={handleChange('phoneNumber')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <TextField fullWidth type="email" value={formData.email} onChange={handleChange('email')} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Education</label>
                  <FormControl fullWidth size="small">
                    <Select value={formData.education} onChange={handleChange('education')}>
                      <MenuItem value=""><em>Not specified</em></MenuItem>
                      <MenuItem value="Post Graduate">Post Graduate</MenuItem>
                      <MenuItem value="Graduate">Graduate</MenuItem>
                      <MenuItem value="Undergraduate">Undergraduate</MenuItem>
                      <MenuItem value="High School">High School</MenuItem>
                    </Select>
                  </FormControl>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Marital Status</label>
                  <FormControl fullWidth size="small">
                    <Select value={formData.maritalStatus} onChange={handleChange('maritalStatus')}>
                      <MenuItem value=""><em>Not specified</em></MenuItem>
                      <MenuItem value="Single">Single</MenuItem>
                      <MenuItem value="Married">Married</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Residential Pincode</label>
                  <TextField fullWidth value={formData.pincode} onChange={handleChange('pincode')} />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-4">
                Credit & Risk Underwriting
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">PAN Number</label>
                  <TextField
                    fullWidth
                    value={formData.panNumber}
                    onChange={(e) => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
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
                      <MenuItem value="SELF_EMPLOYED">Self-Employed</MenuItem>
                      <MenuItem value="BUSINESS">Business</MenuItem>
                    </Select>
                  </FormControl>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Monthly Income (₹)</label>
                  <TextField
                    fullWidth
                    type="number"
                    value={formData.monthlyIncome}
                    onChange={handleChange('monthlyIncome')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Loan Amount (₹)</label>
                  <TextField
                    fullWidth
                    type="number"
                    value={formData.preferredLoanAmount}
                    onChange={handleChange('preferredLoanAmount')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Approved Credit Limit (₹)</label>
                  <TextField
                    fullWidth
                    type="number"
                    value={formData.creditLimit}
                    onChange={handleChange('creditLimit')}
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
                onClick={() => navigate(`/users/${id}`)}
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
                {saving ? 'Saving Changes...' : 'Save User Changes'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default UserEditPage;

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
  Switch,
  FormControlLabel,
} from '@mui/material';
import { Send, ArrowLeft } from 'lucide-react';
import { announcementService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';

export const AnnouncementCreatePage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'INFO',
    targetAudience: 'ALL',
    priority: 'MEDIUM',
    actionUrl: '',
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
      await announcementService.createAnnouncement(formData);
      setSuccess('Announcement broadcast published successfully!');
      setTimeout(() => navigate('/notifications'), 1000);
    } catch (err) {
      setError(err.message || 'Failed to publish announcement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader
        title="Create Broadcast Announcement"
        subtitle="Broadcast notices, special promotional interest offers, or policy advisories"
        backUrl="/notifications"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Announcements', path: '/notifications' },
          { label: 'Create' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit}>
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Announcement Details</h3>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  color="primary"
                />
              }
              label={<span className="text-xs font-bold text-slate-700">Publish Immediately</span>}
            />
          </div>

          <CardContent className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Headline / Subject *</label>
              <TextField
                fullWidth
                placeholder="e.g. Special Festive Offer: 0% Processing Fee on all Personal Loans"
                value={formData.title}
                onChange={handleChange('title')}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Notice Type</label>
                <FormControl fullWidth size="small">
                  <Select value={formData.type} onChange={handleChange('type')}>
                    <MenuItem value="INFO">Information</MenuItem>
                    <MenuItem value="PROMOTION">Promotional Offer</MenuItem>
                    <MenuItem value="ALERT">Critical Alert</MenuItem>
                    <MenuItem value="UPDATE">System Update</MenuItem>
                  </Select>
                </FormControl>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Audience</label>
                <FormControl fullWidth size="small">
                  <Select value={formData.targetAudience} onChange={handleChange('targetAudience')}>
                    <MenuItem value="ALL">All Borrowers</MenuItem>
                    <MenuItem value="ACTIVE_BORROWERS">Active Borrowers Only</MenuItem>
                    <MenuItem value="PENDING_KYC">Pending KYC Users</MenuItem>
                    <MenuItem value="SALARIED">Salaried Professionals</MenuItem>
                  </Select>
                </FormControl>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Priority</label>
                <FormControl fullWidth size="small">
                  <Select value={formData.priority} onChange={handleChange('priority')}>
                    <MenuItem value="LOW">Low</MenuItem>
                    <MenuItem value="MEDIUM">Medium</MenuItem>
                    <MenuItem value="HIGH">High / Urgent</MenuItem>
                  </Select>
                </FormControl>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Announcement Body *</label>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Enter full notice copy to be displayed in borrower notifications..."
                value={formData.message}
                onChange={handleChange('message')}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Action URL / Deeplink (Optional)</label>
              <TextField
                fullWidth
                placeholder="e.g. /loans/apply or https://24finance.com/promotions"
                value={formData.actionUrl}
                onChange={handleChange('actionUrl')}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
              <Button
                variant="outlined"
                onClick={() => navigate('/notifications')}
                sx={{ borderRadius: '10px', textTransform: 'none', px: 3 }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Send size={18} />}
                sx={{ borderRadius: '10px', fontWeight: 700, px: 4 }}
              >
                {loading ? 'Publishing...' : 'Publish Announcement'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default AnnouncementCreatePage;

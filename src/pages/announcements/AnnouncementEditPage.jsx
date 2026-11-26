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
import { Save } from 'lucide-react';
import { announcementService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingScreen from '../../components/common/LoadingScreen';

export const AnnouncementEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchAnnouncement = async () => {
      try {
        setLoading(true);
        const res = await announcementService.getAnnouncementById(id);
        setFormData({
          title: res.title || '',
          message: res.message || '',
          type: res.type || 'INFO',
          targetAudience: res.targetAudience || 'ALL',
          priority: res.priority || 'MEDIUM',
          actionUrl: res.actionUrl || '',
          isActive: !!res.isActive,
        });
      } catch (err) {
        setError(err.message || 'Failed to fetch announcement');
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncement();
  }, [id]);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await announcementService.updateAnnouncement(id, formData);
      setSuccess('Announcement updated successfully!');
      setTimeout(() => navigate('/notifications'), 1000);
    } catch (err) {
      setError(err.message || 'Failed to update announcement');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading announcement..." />;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader
        title={`Edit Announcement: ${formData?.title || 'Notice'}`}
        subtitle="Update broadcasting parameters, target borrower group, or notice copy"
        backUrl={`/notifications/${id}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Announcements', path: '/notifications' },
          { label: formData?.title || 'Notice', path: `/notifications/${id}` },
          { label: 'Edit' },
        ]}
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit}>
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Modify Broadcast Details</h3>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  color="primary"
                />
              }
              label={<span className="text-xs font-bold text-slate-700">Notice Active</span>}
            />
          </div>

          <CardContent className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Headline / Subject *</label>
              <TextField
                fullWidth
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
                value={formData.message}
                onChange={handleChange('message')}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Action URL</label>
              <TextField
                fullWidth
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
                disabled={saving}
                startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <Save size={18} />}
                sx={{ borderRadius: '10px', fontWeight: 700, px: 4 }}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default AnnouncementEditPage;

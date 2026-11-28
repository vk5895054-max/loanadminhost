import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TextField,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControlLabel,
  Switch,
  MenuItem,
} from '@mui/material';
import { Save, ArrowLeft } from 'lucide-react';
import { appVersionService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import AlertBanner from '../../components/common/AlertBanner';
import LoadingScreen from '../../components/common/LoadingScreen';

export const AppVersionConfigEditPage = () => {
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
        const res = await appVersionService.getConfig('ALL');
        const data = res.data || res;
        setFormData({
          platform: data.platform || 'ALL',
          latestVersion: data.latestVersion || '1.0.0',
          latestBuildNumber: data.latestBuildNumber || 1,
          minSupportedVersion: data.minSupportedVersion || '1.0.0',
          minSupportedBuild: data.minSupportedBuild || 1,
          isForceUpdate: Boolean(data.isForceUpdate),
          isBlocked: Boolean(data.isBlocked),
          blockReason: data.blockReason || '',
          downloadUrl: data.downloadUrl || 'https://play.google.com/store/apps/details?id=com.example.loan',
          releaseNotes: data.releaseNotes || 'Performance improvements and automated disbursal upgrades.',
          blockedVersionsStr: Array.isArray(data.blockedVersions) ? data.blockedVersions.join(', ') : '',
        });
      } catch (err) {
        setError(err.message || 'Failed to fetch app version configuration');
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const blockedVersions = formData.blockedVersionsStr
        ? formData.blockedVersionsStr.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      await appVersionService.updateConfig({
        platform: formData.platform,
        latestVersion: formData.latestVersion.trim(),
        latestBuildNumber: Number(formData.latestBuildNumber),
        minSupportedVersion: formData.minSupportedVersion.trim(),
        minSupportedBuild: Number(formData.minSupportedBuild),
        isForceUpdate: Boolean(formData.isForceUpdate),
        isBlocked: Boolean(formData.isBlocked),
        blockReason: formData.blockReason.trim(),
        downloadUrl: formData.downloadUrl.trim(),
        releaseNotes: formData.releaseNotes.trim(),
        blockedVersions,
      });

      setSuccess('App version & release configuration updated successfully!');
      setTimeout(() => navigate('/app-config'), 1000);
    } catch (err) {
      setError(err.message || 'Failed to update configuration');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading app version settings..." />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Edit App Version Control"
        subtitle="Configure live release parameters, minimum supported version, and update enforcement"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'App Version Control', path: '/app-config' },
          { label: 'Edit' },
        ]}
        action={
          <Button
            variant="outlined"
            startIcon={<ArrowLeft size={16} />}
            onClick={() => navigate('/app-config')}
            sx={{ borderRadius: '10px' }}
          >
            Back
          </Button>
        }
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />
      <AlertBanner severity="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          {/* Release & Build Numbers */}
          <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                Release Versions & Build Numbers
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Target Platform"
                  select
                  fullWidth
                  size="small"
                  value={formData.platform}
                  onChange={handleChange('platform')}
                >
                  <MenuItem value="ALL">ALL (Cross-platform)</MenuItem>
                  <MenuItem value="ANDROID">ANDROID</MenuItem>
                  <MenuItem value="IOS">IOS</MenuItem>
                  <MenuItem value="WEB">WEB</MenuItem>
                </TextField>

                <div />

                <TextField
                  label="Latest Release Version"
                  placeholder="e.g. 1.0.0"
                  fullWidth
                  size="small"
                  value={formData.latestVersion}
                  onChange={handleChange('latestVersion')}
                  helperText="Current published release version"
                  required
                />

                <TextField
                  label="Latest Build Number"
                  placeholder="e.g. 1"
                  type="number"
                  fullWidth
                  size="small"
                  value={formData.latestBuildNumber}
                  onChange={handleChange('latestBuildNumber')}
                  helperText="Incremental build number of latest release"
                  required
                />

                <TextField
                  label="Minimum Supported Version"
                  placeholder="e.g. 1.0.0"
                  fullWidth
                  size="small"
                  value={formData.minSupportedVersion}
                  onChange={handleChange('minSupportedVersion')}
                  helperText="Clients below this version will be forced to update"
                  required
                />

                <TextField
                  label="Minimum Supported Build"
                  placeholder="e.g. 1"
                  type="number"
                  fullWidth
                  size="small"
                  value={formData.minSupportedBuild}
                  onChange={handleChange('minSupportedBuild')}
                  helperText="Clients with build below this number must update"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Update Policies & Restrictions */}
          <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                Update Enforcement & Access Control
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.isForceUpdate}
                        onChange={handleChange('isForceUpdate')}
                        color="error"
                      />
                    }
                    label={
                      <div>
                        <p className="font-bold text-slate-900 text-sm">Force Update Required</p>
                        <p className="text-xs text-slate-500">
                          When enabled, users with outdated builds cannot dismiss the update dialog.
                        </p>
                      </div>
                    }
                  />
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.isBlocked}
                        onChange={handleChange('isBlocked')}
                        color="error"
                      />
                    }
                    label={
                      <div>
                        <p className="font-bold text-slate-900 text-sm">Block Global App Access</p>
                        <p className="text-xs text-slate-500">
                          Emergency shutdown or maintenance mode lock across client apps.
                        </p>
                      </div>
                    }
                  />
                </div>
              </div>

              {formData.isBlocked && (
                <TextField
                  label="Block / Maintenance Message"
                  fullWidth
                  multiline
                  rows={2}
                  size="small"
                  value={formData.blockReason}
                  onChange={handleChange('blockReason')}
                  placeholder="e.g. 24Finance is undergoing scheduled banking server maintenance. Please try again shortly."
                  helperText="Displayed inside the blocked version dialog"
                />
              )}

              <TextField
                label="Blocked Specific Versions (comma separated)"
                placeholder="e.g. 0.9.0, 1.0.0-beta"
                fullWidth
                size="small"
                value={formData.blockedVersionsStr}
                onChange={handleChange('blockedVersionsStr')}
                helperText="Separate specific version strings that should be blocked immediately"
              />
            </CardContent>
          </Card>

          {/* Distribution & Release Notes */}
          <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                Store Links & Release Notes
              </h3>

              <TextField
                label="Store / Direct Download URL"
                placeholder="https://play.google.com/store/apps/details?id=com.example.loan"
                fullWidth
                size="small"
                value={formData.downloadUrl}
                onChange={handleChange('downloadUrl')}
                helperText="The link opened when the user taps 'Update Now'"
                required
              />

              <TextField
                label="Release Notes & What's New"
                fullWidth
                multiline
                rows={4}
                value={formData.releaseNotes}
                onChange={handleChange('releaseNotes')}
                placeholder="e.g. • Instant bank disbursal improvements&#10;• Faster KYC verification and performance enhancements"
                helperText="Changelog displayed inside the update prompt"
              />
            </CardContent>
          </Card>

          {/* Action Bar */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outlined"
              onClick={() => navigate('/app-config')}
              disabled={saving}
              sx={{ borderRadius: '10px' }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={saving}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}
              sx={{ borderRadius: '10px', fontWeight: 700 }}
            >
              {saving ? 'Saving...' : 'Save Configuration'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AppVersionConfigEditPage;

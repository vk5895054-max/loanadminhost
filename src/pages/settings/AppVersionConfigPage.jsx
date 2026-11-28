import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Smartphone,
  Edit2,
  ShieldCheck,
  AlertTriangle,
  Download,
  FileText,
  ExternalLink,
  Ban,
  CheckCircle2,
} from 'lucide-react';
import { Card, Button, Chip } from '@mui/material';
import { appVersionService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const AppVersionConfigPage = () => {
  const navigate = useNavigate();
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchConfig = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await appVersionService.getConfig('ALL');
      setConfig(res.data || res);
    } catch (err) {
      setError(err.message || 'Failed to fetch app version configuration');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  if (loading) return <LoadingScreen message="Loading app version & release configuration..." />;

  const isForceUpdate = Boolean(config?.isForceUpdate);
  const isBlocked = Boolean(config?.isBlocked);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="Mobile App Version & Release Control"
        subtitle="Manage live app versions, force updates, minimum supported releases, and store URLs"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'App Version Control' },
        ]}
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<Edit2 size={16} />}
            onClick={() => navigate('/app-config/edit')}
            sx={{ borderRadius: '10px', fontWeight: 700 }}
          >
            Edit App Config
          </Button>
        }
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Release Version Info */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Smartphone size={18} className="text-emerald-600" /> Active Release Information
          </h3>
          <div className="space-y-4 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Target Platform:</span>
              <span className="font-bold text-slate-800">{config?.platform || 'ALL'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Latest Live App Version:</span>
              <span className="font-extrabold text-emerald-700 text-sm">
                v{config?.latestVersion || '1.0.0'}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Latest Build Number:</span>
              <span className="font-bold text-slate-800">{config?.latestBuildNumber || 1}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">Minimum Supported Version:</span>
              <span className="font-semibold text-slate-700">
                v{config?.minSupportedVersion || '1.0.0'}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Minimum Supported Build:</span>
              <span className="font-bold text-slate-800">{config?.minSupportedBuild || 1}</span>
            </div>
          </div>
        </Card>

        {/* Update & Enforcement Policy */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <ShieldCheck size={18} className="text-indigo-600" /> Update & Restriction Policy
          </h3>
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-500">Force Update Required:</span>
              <Chip
                icon={isForceUpdate ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
                label={isForceUpdate ? 'FORCE UPDATE ACTIVE' : 'OPTIONAL UPDATE'}
                color={isForceUpdate ? 'error' : 'success'}
                size="small"
                sx={{ fontWeight: 800, fontSize: '10.5px' }}
              />
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-500">Global App Access:</span>
              <Chip
                icon={isBlocked ? <Ban size={14} /> : <CheckCircle2 size={14} />}
                label={isBlocked ? 'ACCESS BLOCKED' : 'NORMAL ACCESS'}
                color={isBlocked ? 'error' : 'primary'}
                size="small"
                sx={{ fontWeight: 800, fontSize: '10.5px' }}
              />
            </div>
            <div className="flex flex-col py-2 border-b border-slate-100 gap-1">
              <span className="text-slate-500">Block Reason / Shutdown Notice:</span>
              <span className="font-medium text-slate-700 italic">
                {config?.blockReason || 'None (Service is fully operational)'}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Blocked Specific Versions:</span>
              <span className="font-mono text-slate-600">
                {config?.blockedVersions?.length > 0
                  ? config.blockedVersions.join(', ')
                  : 'None'}
              </span>
            </div>
          </div>
        </Card>

        {/* Store Download Links */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 md:col-span-2">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Download size={18} className="text-blue-600" /> Store & Distribution URL
          </h3>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/60">
            <div className="flex-1 mr-4 overflow-hidden">
              <p className="text-xs text-slate-500 mb-1 font-medium">Download / App Store Target URL:</p>
              <p className="text-sm font-mono text-slate-800 truncate">{config?.downloadUrl || 'N/A'}</p>
            </div>
            {config?.downloadUrl && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<ExternalLink size={14} />}
                href={config.downloadUrl}
                target="_blank"
                rel="noreferrer"
                sx={{ borderRadius: '8px', textTransform: 'none' }}
              >
                Test Link
              </Button>
            )}
          </div>
        </Card>

        {/* Release Notes */}
        <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 md:col-span-2">
          <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <FileText size={18} className="text-amber-600" /> Release Notes & In-App Changelog
          </h3>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
            {config?.releaseNotes || 'No release notes provided.'}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AppVersionConfigPage;

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Tag,
  Users,
  AlertCircle,
  Info,
} from 'lucide-react';
import { Card, CardContent, Button, Chip } from '@mui/material';
import { announcementService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const AnnouncementsListPage = () => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await announcementService.getAnnouncements();
      setAnnouncements(res || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Broadcasts & Announcements"
        subtitle="Publish app-wide announcements, policy updates, and borrower promotional notifications"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Announcements' },
        ]}
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<Plus size={18} />}
            onClick={() => navigate('/notifications/create')}
            sx={{ borderRadius: '12px', fontWeight: 700 }}
          >
            Create Announcement
          </Button>
        }
      />

      <AlertBanner severity="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingScreen message="Loading announcements..." />
      ) : (
        <div className="space-y-4">
          {announcements.length === 0 ? (
            <Card className="border border-slate-200/80 bg-white p-8 text-center text-slate-400 text-sm rounded-2xl">
              No active announcements found. Create one to inform borrowers.
            </Card>
          ) : (
            announcements.map((item) => (
              <Card
                key={item.id}
                className="card-hover border border-slate-200/80 bg-white shadow-xs rounded-2xl p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 mt-0.5">
                      <Bell size={20} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 uppercase">
                          {item.type}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 uppercase">
                          Target: {item.targetAudience}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 uppercase">
                          Priority: {item.priority}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.message}</p>
                      <p className="text-[11px] text-slate-400 mt-2">
                        Published by {item.createdBy?.name || 'Administrator'} •{' '}
                        {new Date(item.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate(`/notifications/${item.id}`)}
                      sx={{ borderRadius: '8px', textTransform: 'none' }}
                    >
                      View
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => navigate(`/notifications/${item.id}/edit`)}
                      sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
                    >
                      Edit
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AnnouncementsListPage;

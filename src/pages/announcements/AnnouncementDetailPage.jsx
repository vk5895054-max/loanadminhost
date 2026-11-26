import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Bell,
  Edit2,
  Trash2,
  Calendar,
  Users,
  Shield,
  Tag,
  ArrowLeft,
} from 'lucide-react';
import { Card, CardContent, Button } from '@mui/material';
import { announcementService } from '../../services/adminServices';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import AlertBanner from '../../components/common/AlertBanner';

export const AnnouncementDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnnouncement = async () => {
      try {
        setLoading(true);
        const res = await announcementService.getAnnouncementById(id);
        setAnnouncement(res);
      } catch (err) {
        setError(err.message || 'Failed to fetch announcement');
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncement();
  }, [id]);

  if (loading) return <LoadingScreen message="Loading announcement..." />;
  if (error) return <AlertBanner severity="error" message={error} />;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader
        title={announcement?.title || 'Announcement'}
        subtitle={`Published on ${new Date(announcement?.createdAt).toLocaleDateString('en-IN')}`}
        backUrl="/notifications"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Announcements', path: '/notifications' },
          { label: announcement?.title || 'Notice' },
        ]}
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<Edit2 size={16} />}
            onClick={() => navigate(`/notifications/${id}/edit`)}
            sx={{ borderRadius: '10px', fontWeight: 700 }}
          >
            Edit Announcement
          </Button>
        }
      />

      <Card className="border border-slate-200/80 bg-white shadow-xs rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 uppercase">
            Type: {announcement?.type}
          </span>
          <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 uppercase">
            Audience: {announcement?.targetAudience}
          </span>
          <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 uppercase">
            Priority: {announcement?.priority}
          </span>
          <StatusBadge status={announcement?.isActive ? 'ACTIVE_USER' : 'INACTIVE_USER'} />
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-4">{announcement?.title}</h2>

        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap mb-6">
          {announcement?.message}
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs border-t border-slate-100 pt-4">
          <div>
            <span className="text-slate-400 block font-medium">Author</span>
            <span className="font-bold text-slate-700 block mt-0.5">
              {announcement?.createdBy?.name || 'Administrator'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Creation Date</span>
            <span className="font-semibold text-slate-700 block mt-0.5">
              {new Date(announcement?.createdAt).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AnnouncementDetailPage;

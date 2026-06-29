import React, { useEffect, useState } from 'react';
import { Calendar, Users, FileCheck, Landmark, Edit2, Upload, Shield } from 'lucide-react';
import api from '../services/api';

const Dashboard: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [club, setClub] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [venues, setVenues] = useState<any[]>([]);
  const [isEditingClub, setIsEditingClub] = useState(false);
  const [clubName, setClubName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [error, setError] = useState('');

  const fetchClubDetails = async (clubId: number) => {
    try {
      const response = await api.get('/clubs/');
      const currentClub = response.data.find((c: any) => c.id === clubId);
      if (currentClub) {
        setClub(currentClub);
        setClubName(currentClub.name);
        setCollegeName(currentClub.college_name);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadData = async () => {
    try {
      const userRes = await api.get('/auth/me');
      setUser(userRes.data);
      
      const eventsRes = await api.get('/events/');
      setEvents(eventsRes.data);

      if (userRes.data.role === 'ADMIN') {
        const clubsRes = await api.get('/clubs/');
        setClubs(clubsRes.data);
        const venuesRes = await api.get('/venues/');
        setVenues(venuesRes.data);
      } else if (userRes.data.club_id) {
        await fetchClubDetails(userRes.data.club_id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!club) return;
    try {
      const res = await api.put(`/clubs/${club.id}`, {
        name: clubName,
        college_name: collegeName
      });
      setClub(res.data);
      setIsEditingClub(false);
      alert('Club details updated successfully!');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update club');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'college-logo') => {
    if (!e.target.files || e.target.files.length === 0 || !club) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    
    const endpoint = type === 'logo' ? `/clubs/${club.id}/logo` : `/clubs/${club.id}/college-logo`;
    try {
      await api.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert(`${type === 'logo' ? 'Club logo' : 'College logo'} uploaded successfully!`);
      await fetchClubDetails(club.id);
    } catch (err) {
      alert('Failed to upload logo');
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  // Analytics helper calculations
  const totalEvents = events.length;
  const totalParticipants = events.reduce((sum, e) => sum + (e.total_participants || 0), 0);
  const eventsWithResourcePerson = events.filter(e => e.resource_person).length;
  const avgParticipants = totalEvents > 0 ? Math.round(totalParticipants / totalEvents) : 0;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1>{isAdmin ? 'System Admin Dashboard' : 'Club Dashboard'}</h1>
          <p>{isAdmin ? 'Global overview of college clubs, venues, and events.' : 'Real-time metrics for your college club and events.'}</p>
        </div>
        {user && (
          <div className="card" style={{ padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={16} /> Role: <strong>{user.role}</strong>
          </div>
        )}
      </div>

      {!isAdmin && club && (
        <div className="card mb-6 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-4 mb-2">
              {club.logo_path && (
                <img 
                  src={`http://localhost:8000/${club.logo_path}`} 
                  alt="Club Logo" 
                  style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.2)' }} 
                />
              )}
              {club.college_logo_path && (
                <img 
                  src={`http://localhost:8000/${club.college_logo_path}`} 
                  alt="College Logo" 
                  style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.2)' }} 
                />
              )}
              <div>
                <h2>{club.name}</h2>
                <p style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Landmark size={14} /> {club.college_name}
                </p>
              </div>
            </div>
          </div>
          
          <div>
            <button onClick={() => setIsEditingClub(!isEditingClub)} className="btn btn-outline">
              <Edit2 size={16} /> Edit Club Details
            </button>
          </div>
        </div>
      )}

      {isEditingClub && !isAdmin && club && (
        <div className="card mb-6">
          <h3>Edit Club Settings</h3>
          {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
          <form onSubmit={handleUpdateClub} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="grid-analytics">
              <div className="form-group">
                <label className="form-label">Club Name</label>
                <input type="text" className="form-input" value={clubName} onChange={e => setClubName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">College Name</label>
                <input type="text" className="form-input" value={collegeName} onChange={e => setCollegeName(e.target.value)} required />
              </div>
            </div>
            
            <div className="grid-analytics" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
              <div>
                <label className="form-label">Upload Club Logo</label>
                <input type="file" onChange={e => handleLogoUpload(e, 'logo')} />
              </div>
              <div>
                <label className="form-label">Upload College Logo</label>
                <input type="file" onChange={e => handleLogoUpload(e, 'college-logo')} />
              </div>
            </div>
            
            <div className="flex gap-4">
              <button type="submit" className="btn btn-primary">Save Changes</button>
              <button type="button" onClick={() => setIsEditingClub(false)} className="btn btn-outline">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {isAdmin ? (
        <div className="grid-analytics">
          <div className="card metric-card">
            <Users size={24} style={{ margin: '0 auto', color: 'var(--accent-primary)' }} />
            <div className="metric-value">{clubs.length}</div>
            <p>Total Clubs Managed</p>
          </div>
          
          <div className="card metric-card">
            <Calendar size={24} style={{ margin: '0 auto', color: 'var(--accent-secondary)' }} />
            <div className="metric-value">{totalEvents}</div>
            <p>Total College Events</p>
          </div>
          
          <div className="card metric-card">
            <Landmark size={24} style={{ margin: '0 auto', color: '#10B981' }} />
            <div className="metric-value">{venues.length}</div>
            <p>Venues Managed</p>
          </div>
        </div>
      ) : (
        <div className="grid-analytics">
          <div className="card metric-card">
            <Calendar size={24} style={{ margin: '0 auto', color: 'var(--accent-primary)' }} />
            <div className="metric-value">{totalEvents}</div>
            <p>Total Events</p>
          </div>
          
          <div className="card metric-card">
            <Users size={24} style={{ margin: '0 auto', color: 'var(--accent-secondary)' }} />
            <div className="metric-value">{totalParticipants}</div>
            <p>Total Participant Reach</p>
          </div>
          
          <div className="card metric-card">
            <FileCheck size={24} style={{ margin: '0 auto', color: '#10B981' }} />
            <div className="metric-value">{avgParticipants}</div>
            <p>Average Attendance</p>
          </div>
        </div>
      )}

      <div className="card mt-6">
        <h2>{isAdmin ? 'System Performance & Resource Metrics' : 'Event Resource Metric & Performance'}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
          <div>
            <div className="flex justify-between mb-1" style={{ fontSize: '0.9rem' }}>
              <span>Resource Person Engagement</span>
              <span>{totalEvents > 0 ? Math.round((eventsWithResourcePerson / totalEvents) * 100) : 0}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${totalEvents > 0 ? (eventsWithResourcePerson / totalEvents) * 100 : 0}%`, 
                height: '100%', 
                background: 'var(--accent-gradient)',
                transition: 'var(--transition)'
              }}></div>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between mb-1" style={{ fontSize: '0.9rem' }}>
              <span>Active Events with Reports</span>
              <span>{events.filter(e => e.generated_whatsapp_report).length} / {totalEvents}</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${totalEvents > 0 ? (events.filter(e => e.generated_whatsapp_report).length / totalEvents) * 100 : 0}%`, 
                height: '100%', 
                background: '#10B981',
                transition: 'var(--transition)'
              }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

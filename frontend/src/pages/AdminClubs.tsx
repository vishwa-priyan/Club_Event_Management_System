import React, { useEffect, useState } from 'react';
import { Landmark, Plus, Upload, Save, Edit } from 'lucide-react';
import api from '../services/api';

const AdminClubs: React.FC = () => {
  const [clubs, setClubs] = useState<any[]>([]);
  const [newClubName, setNewClubName] = useState('');
  const [newCollegeName, setNewCollegeName] = useState('');
  const [editingClub, setEditingClub] = useState<any | null>(null);
  const [editClubName, setEditClubName] = useState('');
  const [editCollegeName, setEditCollegeName] = useState('');

  const fetchClubs = async () => {
    try {
      const response = await api.get('/clubs/');
      setClubs(response.data);
    } catch (err) {
      console.error('Failed to fetch clubs', err);
    }
  };

  useEffect(() => {
    fetchClubs();
  }, []);

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/clubs/', {
        name: newClubName,
        college_name: newCollegeName,
      });
      setNewClubName('');
      setNewCollegeName('');
      alert('Club created successfully!');
      fetchClubs();
    } catch (err) {
      alert('Failed to create club');
    }
  };

  const handleStartEdit = (club: any) => {
    setEditingClub(club);
    setEditClubName(club.name);
    setEditCollegeName(club.college_name);
  };

  const handleUpdateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClub) return;
    try {
      await api.put(`/clubs/${editingClub.id}`, {
        name: editClubName,
        college_name: editCollegeName,
      });
      setEditingClub(null);
      alert('Club updated successfully!');
      fetchClubs();
    } catch (err) {
      alert('Failed to update club');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>, clubId: number, type: 'logo' | 'college-logo') => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    
    const endpoint = type === 'logo' ? `/clubs/${clubId}/logo` : `/clubs/${clubId}/college-logo`;
    try {
      await api.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Logo uploaded successfully!');
      fetchClubs();
    } catch (err) {
      alert('Failed to upload logo');
    }
  };

  return (
    <div>
      <h1>Club Management (Admin Panel)</h1>
      <p className="mb-6">Create, modify, and configure clubs, college details, and logos.</p>

      <div className="grid-analytics mb-6" style={{ gridTemplateColumns: '1fr 2fr' }}>
        {/* Create Club Form */}
        <div className="card">
          <h2>Create New Club</h2>
          <form onSubmit={handleCreateClub} style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Club Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={newClubName} 
                onChange={e => setNewClubName(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">College Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={newCollegeName} 
                onChange={e => setNewCollegeName(e.target.value)} 
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary w-full">
              <Plus size={16} /> Create Club
            </button>
          </form>
        </div>

        {/* Edit Club details */}
        {editingClub && (
          <div className="card">
            <h2>Edit Club: {editingClub.name}</h2>
            <form onSubmit={handleUpdateClub} style={{ marginTop: '1rem' }}>
              <div className="grid-analytics">
                <div className="form-group">
                  <label className="form-label">Club Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={editClubName} 
                    onChange={e => setEditClubName(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">College Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={editCollegeName} 
                    onChange={e => setEditCollegeName(e.target.value)} 
                    required 
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <button type="submit" className="btn btn-primary">
                  <Save size={16} /> Update Details
                </button>
                <button type="button" onClick={() => setEditingClub(null)} className="btn btn-outline">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Existing Clubs</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          {clubs.map(club => (
            <div key={club.id} className="activity-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
              <div className="flex justify-between items-center w-full">
                <div className="flex items-center gap-4">
                  {club.logo_path && (
                    <img 
                      src={`http://localhost:8000/${club.logo_path}`} 
                      alt="Club Logo" 
                      style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} 
                    />
                  )}
                  {club.college_logo_path && (
                    <img 
                      src={`http://localhost:8000/${club.college_logo_path}`} 
                      alt="College Logo" 
                      style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} 
                    />
                  )}
                  <div>
                    <h3>{club.name}</h3>
                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}>
                      <Landmark size={12} /> {club.college_name}
                    </p>
                  </div>
                </div>
                <button onClick={() => handleStartEdit(club)} className="btn btn-outline">
                  <Edit size={16} /> Edit Details
                </button>
              </div>

              {/* Upload settings for logos */}
              <div className="flex gap-6" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}>
                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Upload Club Logo</label>
                  <input type="file" onChange={e => handleLogoUpload(e, club.id, 'logo')} />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Upload College Logo</label>
                  <input type="file" onChange={e => handleLogoUpload(e, club.id, 'college-logo')} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminClubs;

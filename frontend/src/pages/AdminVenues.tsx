import React, { useEffect, useState } from 'react';
import { Landmark, Plus, Trash2 } from 'lucide-react';
import api from '../services/api';

const AdminVenues: React.FC = () => {
  const [venues, setVenues] = useState<any[]>([]);
  const [newVenueName, setNewVenueName] = useState('');
  const [newCapacity, setNewCapacity] = useState<number | ''>('');
  const [newLocation, setNewLocation] = useState('');

  const fetchVenues = async () => {
    try {
      const response = await api.get('/venues/');
      setVenues(response.data);
    } catch (err) {
      console.error('Failed to fetch venues', err);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/venues/', {
        name: newVenueName,
        capacity: newCapacity === '' ? null : newCapacity,
        location: newLocation || null
      });
      setNewVenueName('');
      setNewCapacity('');
      setNewLocation('');
      alert('Venue created successfully!');
      fetchVenues();
    } catch (err) {
      alert('Failed to create venue');
    }
  };

  const handleDeleteVenue = async (venueId: number) => {
    if (!confirm('Are you sure you want to delete this venue?')) return;
    try {
      await api.delete(`/venues/${venueId}`);
      alert('Venue deleted!');
      fetchVenues();
    } catch (err) {
      alert('Failed to delete venue');
    }
  };

  return (
    <div>
      <h1>Venue Management (Admin Panel)</h1>
      <p className="mb-6">Create, view, and delete college venues available for events.</p>

      <div className="grid-analytics mb-6" style={{ gridTemplateColumns: '1fr 2fr' }}>
        {/* Create Venue Form */}
        <div className="card">
          <h2>Create New Venue</h2>
          <form onSubmit={handleCreateVenue} style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Venue Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={newVenueName} 
                onChange={e => setNewVenueName(e.target.value)} 
                required 
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Capacity (optional)</label>
              <input 
                type="number" 
                className="form-input" 
                value={newCapacity} 
                onChange={e => setNewCapacity(e.target.value === '' ? '' : parseInt(e.target.value))} 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Location (optional)</label>
              <input 
                type="text" 
                className="form-input" 
                value={newLocation} 
                onChange={e => setNewLocation(e.target.value)} 
              />
            </div>

            <button type="submit" className="btn btn-primary w-full">
              <Plus size={16} /> Create Venue
            </button>
          </form>
        </div>

        {/* Existing Venues */}
        <div className="card">
          <h2>Existing Venues</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {venues.map(v => (
              <div key={v.id} className="activity-item">
                <div className="flex items-center gap-4">
                  <Landmark size={24} style={{ color: 'var(--accent-primary)' }} />
                  <div>
                    <h3>{v.name}</h3>
                    <p style={{ fontSize: '0.85rem' }}>
                      Capacity: <strong>{v.capacity || 'N/A'}</strong> | Location: <strong>{v.location || 'N/A'}</strong>
                    </p>
                  </div>
                </div>
                <button onClick={() => handleDeleteVenue(v.id)} className="btn btn-outline" style={{ padding: '0.5rem 1rem', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#EF4444' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminVenues;

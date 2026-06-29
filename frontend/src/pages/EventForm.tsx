import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const EventForm: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    date_time: '',
    venue: '',
    venue_id: '',
    resource_person: '',
    organizers: '',
    faculty_coordinator: '',
  });
  const [venues, setVenues] = useState<any[]>([]);

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const res = await api.get('/venues/');
        setVenues(res.data);
        if (res.data.length > 0) {
          setFormData(prev => ({
            ...prev,
            venue: res.data[0].name,
            venue_id: res.data[0].id.toString()
          }));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchVenues();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (e.target.name === 'venue_id') {
      const selectedVenueId = e.target.value;
      const selectedVenueName = venues.find(v => v.id.toString() === selectedVenueId)?.name || '';
      setFormData(prev => ({
        ...prev,
        venue_id: selectedVenueId,
        venue: selectedVenueName
      }));
    } else {
      setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        venue_id: formData.venue_id === '' ? null : parseInt(formData.venue_id)
      };
      const response = await api.post('/events/', payload);
      navigate(`/events/${response.data.id}`);
    } catch (err) {
      console.error('Failed to create event', err);
      alert('Failed to create event');
    }
  };

  return (
    <div>
      <h1 className="mb-6">Create New Event</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="grid-cards">
            <div className="form-group">
              <label className="form-label">Event Title</label>
              <input type="text" className="form-input" name="title" value={formData.title} onChange={handleChange} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Date & Time</label>
              <input type="datetime-local" className="form-input" name="date_time" value={formData.date_time} onChange={handleChange} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Venue</label>
              {venues.length > 0 ? (
                <select className="form-input" name="venue_id" value={formData.venue_id} onChange={handleChange} required>
                  {venues.map(v => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              ) : (
                <input type="text" className="form-input" name="venue" value={formData.venue} onChange={handleChange} placeholder="No venues available. Type here..." required />
              )}
            </div>
            
            <div className="form-group">
              <label className="form-label">Resource Person</label>
              <input type="text" className="form-input" name="resource_person" value={formData.resource_person} onChange={handleChange} />
            </div>
            
            <div className="form-group">
              <label className="form-label">Organizers</label>
              <input type="text" className="form-input" name="organizers" value={formData.organizers} onChange={handleChange} />
            </div>
            
            <div className="form-group">
              <label className="form-label">Faculty Coordinator</label>
              <input type="text" className="form-input" name="faculty_coordinator" value={formData.faculty_coordinator} onChange={handleChange} />
            </div>
          </div>
          
          <div className="mt-4 flex gap-4">
            <button type="submit" className="btn btn-primary">Create Event</button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/events')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventForm;


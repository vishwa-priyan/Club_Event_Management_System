import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import api from '../services/api';

const EventList: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events/');
        setEvents(response.data);
      } catch (err) {
        console.error('Failed to fetch events', err);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1>Events</h1>
        <Link to="/events/new" className="btn btn-primary">
          <Plus size={18} /> Create Event
        </Link>
      </div>

      <div className="card">
        {events.length === 0 ? (
          <p>No events found. Create one to get started!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {events.map((event) => (
              <div key={event.id} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                <div className="flex justify-between items-center">
                  <div>
                    <h3 style={{ marginBottom: '0.25rem' }}>{event.title}</h3>
                    <p style={{ fontSize: '0.875rem' }}>
                      {new Date(event.date_time).toLocaleString()} | {event.venue}
                    </p>
                  </div>
                  <Link to={`/events/${event.id}`} className="btn btn-outline">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventList;

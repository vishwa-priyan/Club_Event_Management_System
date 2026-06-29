import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, Save } from 'lucide-react';
import api from '../services/api';

const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiType, setAiType] = useState<string | null>(null);
  
  // Custom file field state
  const [customFieldName, setCustomFieldName] = useState('');
  const [customFileFields, setCustomFileFields] = useState<string[]>([]);
  
  // Post-event details editing state
  const [totalParticipants, setTotalParticipants] = useState<number>(0);
  const [isUpdatingParticipants, setIsUpdatingParticipants] = useState(false);

  const fetchEventDetails = async () => {
    try {
      const response = await api.get(`/events/${id}`);
      setEvent(response.data);
      setTotalParticipants(response.data.total_participants || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('doc_type', docType);
    
    try {
      await api.post(`/events/${id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert(`File uploaded successfully for "${docType}"!`);
      fetchEventDetails();
    } catch (err) {
      alert('File upload failed');
    }
  };

  const handleGenerateAI = async (docType: string) => {
    setLoadingAi(true);
    setAiType(docType);
    setAiResponse(null);
    try {
      const response = await api.post('/ai/generate', {
        event_id: parseInt(id || '0'),
        doc_type: docType
      });
      setAiResponse(response.data.content);
      fetchEventDetails(); // Reload to capture cached content
    } catch (err) {
      alert('AI Generation failed');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleUpdateParticipants = async () => {
    setIsUpdatingParticipants(true);
    try {
      await api.put(`/events/${id}`, {
        total_participants: totalParticipants
      });
      alert('Participants count updated!');
      fetchEventDetails();
    } catch (err) {
      alert('Failed to update participant count');
    } finally {
      setIsUpdatingParticipants(false);
    }
  };

  const addCustomField = () => {
    if (!customFieldName.trim()) return;
    if (customFileFields.includes(customFieldName)) return;
    setCustomFileFields([...customFileFields, customFieldName]);
    setCustomFieldName('');
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading Event details...</div>;
  if (!event) return <div style={{ padding: '2rem' }}>Event not found.</div>;

  const posterDoc = event.documents?.find((d: any) => d.doc_type === 'poster');

  return (
    <div>
      <Link to="/events" className="btn btn-outline" style={{ marginBottom: '1.5rem' }}>&larr; Back to Events</Link>
      
      {posterDoc ? (
        <div className="card mb-6" style={{ 
          backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.9)), url(http://localhost:8000/${posterDoc.file_path})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: '4rem 2rem',
          position: 'relative'
        }}>
          <h1 style={{ marginBottom: '0.5rem', background: 'none', webkitTextFillColor: 'initial', color: '#fff' }}>{event.title}</h1>
          <p style={{ color: 'var(--text-primary)' }}>{new Date(event.date_time).toLocaleString()} | {event.venue}</p>
        </div>
      ) : (
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1>{event.title}</h1>
            <p>{new Date(event.date_time).toLocaleString()} | {event.venue}</p>
          </div>
        </div>
      )}

      <div className="grid-analytics mb-6" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          <h2>Event Information</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            <p><strong>Resource Person:</strong> {event.resource_person || 'N/A'}</p>
            <p><strong>Organizers:</strong> {event.organizers || 'N/A'}</p>
            <p><strong>Faculty Coordinator:</strong> {event.faculty_coordinator || 'N/A'}</p>
            <p><strong>Created At:</strong> {new Date(event.created_at).toLocaleDateString()}</p>
          </div>

          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
            <h3>Post-Event Details</h3>
            <div className="flex items-center gap-4 mt-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Total Participants</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={totalParticipants} 
                  onChange={e => setTotalParticipants(parseInt(e.target.value) || 0)} 
                  style={{ width: '120px' }}
                />
              </div>
              <button 
                onClick={handleUpdateParticipants} 
                className="btn btn-primary" 
                style={{ marginTop: '1.5rem' }}
                disabled={isUpdatingParticipants}
              >
                <Save size={16} /> Save Count
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Uploads & Documents</h2>
          
          <div className="file-list">
            <h3>Documents List</h3>
            {event.documents && event.documents.filter((d: any) => d.doc_type !== 'pictures').length === 0 ? (
              <p style={{ fontStyle: 'italic', fontSize: '0.85rem' }}>No documents uploaded yet.</p>
            ) : (
              event.documents && event.documents.filter((d: any) => d.doc_type !== 'pictures').map((doc: any) => (
                <div key={doc.id} className="file-item">
                  <div>
                    <strong style={{ fontSize: '0.85rem', textTransform: 'capitalize' }}>{doc.doc_type.replace('_', ' ')}</strong>
                  </div>
                  <a href={`http://localhost:8000/${doc.file_path}`} target="_blank" rel="noopener noreferrer" className="file-link">
                    View
                  </a>
                </div>
              ))
            )}
          </div>

          <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
            <h3>Event Pictures Gallery</h3>
            {event.documents && event.documents.filter((d: any) => d.doc_type === 'pictures').length === 0 ? (
              <p style={{ fontStyle: 'italic', fontSize: '0.85rem', marginTop: '0.5rem' }}>No pictures uploaded yet.</p>
            ) : (
              <div className="image-grid">
                {event.documents && event.documents.filter((d: any) => d.doc_type === 'pictures').map((doc: any) => (
                  <a key={doc.id} href={`http://localhost:8000/${doc.file_path}`} target="_blank" rel="noopener noreferrer">
                    <img src={`http://localhost:8000/${doc.file_path}`} alt="Event" className="image-preview" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
            <h3>Upload Core Files</h3>
            <div className="flex-col gap-4 mt-2">
              <div>
                <label className="form-label">Event Circular</label>
                <input type="file" onChange={(e) => handleFileUpload(e, 'circular')} />
              </div>
              <div>
                <label className="form-label">Event Poster</label>
                <input type="file" onChange={(e) => handleFileUpload(e, 'poster')} />
              </div>
              <div>
                <label className="form-label">Permission Letter</label>
                <input type="file" onChange={(e) => handleFileUpload(e, 'permission_letter')} />
              </div>
              <div>
                <label className="form-label">Attendance Sheet</label>
                <input type="file" onChange={(e) => handleFileUpload(e, 'attendance')} />
              </div>
              <div>
                <label className="form-label">Sample Certificate</label>
                <input type="file" onChange={(e) => handleFileUpload(e, 'sample_certificate')} />
              </div>
              <div>
                <label className="form-label">Event Report</label>
                <input type="file" onChange={(e) => handleFileUpload(e, 'report')} />
              </div>
              <div>
                <label className="form-label">Event Bill</label>
                <input type="file" onChange={(e) => handleFileUpload(e, 'bill')} />
              </div>
              <div>
                <label className="form-label">Additional Paper Documents</label>
                <input type="file" onChange={(e) => handleFileUpload(e, 'additional_paper')} />
              </div>
              <div>
                <label className="form-label">Upload Event Picture (Upload multiple times to accumulate)</label>
                <input type="file" onChange={(e) => handleFileUpload(e, 'pictures')} />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
            <h3>Add Dynamic File Field</h3>
            <div className="flex gap-2 mt-2">
              <input 
                type="text" 
                placeholder="Field name (e.g. Budget)" 
                className="form-input" 
                value={customFieldName}
                onChange={e => setCustomFieldName(e.target.value)}
              />
              <button onClick={addCustomField} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                <Plus size={16} />
              </button>
            </div>
            
            <div className="flex-col gap-4 mt-4">
              {customFileFields.map(field => (
                <div key={field} style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem' }}>
                  <label className="form-label">{field}</label>
                  <input type="file" onChange={(e) => handleFileUpload(e, field)} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>


      <div className="card">
        <h2>AI Document Workspace (Cached)</h2>
        <p className="mb-4">Content is automatically saved in the database once generated to avoid repeated API charges.</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
            <h3>WhatsApp Report</h3>
            {event.generated_whatsapp_report ? (
              <div style={{ color: '#10B981', marginBottom: '0.5rem', fontSize: '0.85rem' }}>✓ Cached in DB</div>
            ) : (
              <div style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Not Generated</div>
            )}
            <button className="btn btn-outline w-full" onClick={() => handleGenerateAI('whatsapp_report')}>
              {event.generated_whatsapp_report ? 'View / Regenerate' : 'Generate'}
            </button>
          </div>

          <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
            <h3>Permission Letter</h3>
            {event.generated_permission_letter ? (
              <div style={{ color: '#10B981', marginBottom: '0.5rem', fontSize: '0.85rem' }}>✓ Cached in DB</div>
            ) : (
              <div style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Not Generated</div>
            )}
            <button className="btn btn-outline w-full" onClick={() => handleGenerateAI('permission_letter')}>
              {event.generated_permission_letter ? 'View / Regenerate' : 'Generate'}
            </button>
          </div>

          <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
            <h3>Official Circular</h3>
            {event.generated_circular ? (
              <div style={{ color: '#10B981', marginBottom: '0.5rem', fontSize: '0.85rem' }}>✓ Cached in DB</div>
            ) : (
              <div style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Not Generated</div>
            )}
            <button className="btn btn-outline w-full" onClick={() => handleGenerateAI('circular')}>
              {event.generated_circular ? 'View / Regenerate' : 'Generate'}
            </button>
          </div>
        </div>

        {loadingAi && <p className="mb-4">Querying Gemini AI Model...</p>}

        {/* Display Workspace Content */}
        {event.generated_whatsapp_report && (
          <div className="mb-6">
            <h3>WhatsApp Report Content</h3>
            <textarea 
              readOnly 
              className="form-input" 
              value={event.generated_whatsapp_report} 
              style={{ minHeight: '150px', background: 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', marginTop: '0.5rem' }} 
            />
          </div>
        )}

        {event.generated_permission_letter && (
          <div className="mb-6">
            <h3>Permission Letter Content</h3>
            <textarea 
              readOnly 
              className="form-input" 
              value={event.generated_permission_letter} 
              style={{ minHeight: '200px', background: 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', marginTop: '0.5rem' }} 
            />
          </div>
        )}

        {event.generated_circular && (
          <div className="mb-6">
            <h3>Official Circular Content</h3>
            <textarea 
              readOnly 
              className="form-input" 
              value={event.generated_circular} 
              style={{ minHeight: '150px', background: 'rgba(0,0,0,0.2)', color: 'var(--text-primary)', marginTop: '0.5rem' }} 
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetail;

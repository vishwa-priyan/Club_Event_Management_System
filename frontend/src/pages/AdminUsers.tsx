import React, { useEffect, useState } from 'react';
import { Users, UserPlus, Save, Edit, Trash2 } from 'lucide-react';
import api from '../services/api';

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('CLUB_MEMBER');
  const [newClubId, setNewClubId] = useState<number | ''>('');

  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editRole, setEditRole] = useState('CLUB_MEMBER');
  const [editClubId, setEditClubId] = useState<number | ''>('');

  const loadData = async () => {
    try {
      const usersRes = await api.get('/auth/users');
      setUsers(usersRes.data);
      const clubsRes = await api.get('/clubs/');
      setClubs(clubsRes.data);
    } catch (err) {
      console.error('Failed to load data', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/users', {
        username: newUsername,
        password: newPassword,
        role: newRole,
        club_id: newClubId === '' ? null : newClubId,
      });
      setNewUsername('');
      setNewPassword('');
      setNewRole('CLUB_MEMBER');
      setNewClubId('');
      alert('User created successfully!');
      loadData();
    } catch (err) {
      alert('Failed to create user');
    }
  };

  const handleStartEdit = (user: any) => {
    setEditingUser(user);
    setEditUsername(user.username);
    setEditPassword('');
    setEditRole(user.role);
    setEditClubId(user.club_id || '');
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      const payload: any = {
        username: editUsername,
        role: editRole,
        club_id: editClubId === '' ? null : editClubId,
      };
      if (editPassword) {
        payload.password = editPassword;
      }
      await api.put(`/auth/users/${editingUser.id}`, payload);
      setEditingUser(null);
      alert('User updated successfully!');
      loadData();
    } catch (err) {
      alert('Failed to update user');
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/auth/users/${userId}`);
      alert('User deleted!');
      loadData();
    } catch (err) {
      alert('Failed to delete user');
    }
  };

  return (
    <div>
      <h1>User Management (Admin Panel)</h1>
      <p className="mb-6">Create, modify, and delete user accounts, and link them to clubs.</p>

      <div className="grid-analytics mb-6" style={{ gridTemplateColumns: '1fr 2fr' }}>
        {/* Create User Form */}
        <div className="card">
          <h2>Create New User</h2>
          <form onSubmit={handleCreateUser} style={{ marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input 
                type="text" 
                className="form-input" 
                value={newUsername} 
                onChange={e => setNewUsername(e.target.value)} 
                required 
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-input" 
                value={newPassword} 
                onChange={e => setNewPassword(e.target.value)} 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-input" value={newRole} onChange={e => setNewRole(e.target.value)}>
                <option value="CLUB_MEMBER">Club Member</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Assigned Club</label>
              <select 
                className="form-input" 
                value={newClubId} 
                onChange={e => setNewClubId(e.target.value === '' ? '' : parseInt(e.target.value))}
              >
                <option value="">No Club (Admin only)</option>
                {clubs.map(club => (
                  <option key={club.id} value={club.id}>{club.name}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary w-full">
              <UserPlus size={16} /> Create User
            </button>
          </form>
        </div>

        {/* Edit User details */}
        {editingUser && (
          <div className="card">
            <h2>Edit User: {editingUser.username}</h2>
            <form onSubmit={handleUpdateUser} style={{ marginTop: '1rem' }}>
              <div className="grid-analytics">
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={editUsername} 
                    onChange={e => setEditUsername(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password (leave blank to keep current)</label>
                  <input 
                    type="password" 
                    className="form-input" 
                    value={editPassword} 
                    onChange={e => setEditPassword(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-input" value={editRole} onChange={e => setEditRole(e.target.value)}>
                    <option value="CLUB_MEMBER">Club Member</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Assigned Club</label>
                  <select 
                    className="form-input" 
                    value={editClubId} 
                    onChange={e => setEditClubId(e.target.value === '' ? '' : parseInt(e.target.value))}
                  >
                    <option value="">No Club</option>
                    {clubs.map(club => (
                      <option key={club.id} value={club.id}>{club.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-4">
                <button type="submit" className="btn btn-primary">
                  <Save size={16} /> Update Details
                </button>
                <button type="button" onClick={() => setEditingUser(null)} className="btn btn-outline">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <div className="card">
        <h2>System Users</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          {users.map(u => {
            const userClub = clubs.find(c => c.id === u.club_id);
            return (
              <div key={u.id} className="activity-item">
                <div className="flex items-center gap-4">
                  <div>
                    <h3>{u.username}</h3>
                    <p style={{ fontSize: '0.85rem' }}>
                      Role: <strong>{u.role}</strong> | Club: <strong>{userClub ? userClub.name : 'None'}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleStartEdit(u)} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                    <Edit size={16} />
                  </button>
                  <button onClick={() => handleDeleteUser(u.id)} className="btn btn-outline" style={{ padding: '0.5rem 1rem', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#EF4444' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import EventList from './pages/EventList';
import EventForm from './pages/EventForm';
import EventDetail from './pages/EventDetail';
import AdminClubs from './pages/AdminClubs';
import AdminUsers from './pages/AdminUsers';
import AdminVenues from './pages/AdminVenues';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="events" element={<EventList />} />
          <Route path="events/new" element={<EventForm />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="admin/clubs" element={<AdminClubs />} />
          <Route path="admin/users" element={<AdminUsers />} />
          <Route path="admin/venues" element={<AdminVenues />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;



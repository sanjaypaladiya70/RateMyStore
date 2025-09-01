import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import GuestStores from './pages/GuestStores';
import StoreList from './pages/User/StoreList';
import OwnerDashboard from './pages/Owner/OwnerDashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminStores from './pages/Admin/AdminStores';
import ProtectedRoute from './ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* landing page */}
          <Route path="/" element={<Landing />} />
          
          {/* public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/guest/stores" element={<GuestStores />} />

          {/* user */}
          <Route
            path="/stores"
            element={
              <ProtectedRoute role="USER">
                <StoreList />
              </ProtectedRoute>
            }
          />

          {/* owner */}
          <Route
            path="/owner/dashboard"
            element={
              <ProtectedRoute role="OWNER">
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />

          {/* admin */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute role="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/stores"
            element={
              <ProtectedRoute role="ADMIN">
                <AdminStores />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute role="ADMIN">
                <AdminDashboard /> {/* or a dedicated Users page */}
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

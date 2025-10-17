import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import SigninPage from './components/SigninPage';
import SignupPage from './components/SignupPage';
import Dashboard from './components/Dashboard';
import { isAuthenticated } from './utils/auth';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  return isAuthenticated() ? children : <Navigate to="/sign-in" replace />;
};

// Public Route Component (redirect to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  return !isAuthenticated() ? children : <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Auth Routes - redirect to dashboard if already logged in */}
          <Route 
            path="/sign-in" 
            element={
              <PublicRoute>
                <SigninPage />
              </PublicRoute>
            } 
          />
          <Route 
            path="/sign-up" 
            element={
              <PublicRoute>
                <SignupPage />
              </PublicRoute>
            } 
          />
          
          {/* Protected Routes - require authentication */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Add more protected routes here as needed */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <div className="p-8">
                  <h1 className="text-2xl font-bold">Profile Page</h1>
                  <p>This is a protected profile page.</p>
                </div>
              </ProtectedRoute>
            } 
          />
          
          {/* Catch all route - redirect to appropriate page */}
          <Route 
            path="*" 
            element={
              isAuthenticated() ? 
                <Navigate to="/dashboard" replace /> : 
                <Navigate to="/" replace />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
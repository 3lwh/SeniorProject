import React from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Pages
import Login from './pages/Login';
import StudentDashboard from './pages/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import CourseSelection from './pages/CourseSelection';
import RegistrationStatus from './pages/RegistrationStatus';

// Admin Pages
import ManageCourses from './pages/admin/ManageCourses';
import ManageStudents from './pages/admin/ManageStudents';
import RegistrationOverview from './pages/admin/RegistrationOverview';
import CourseSchedule from './pages/admin/CourseSchedule';
import CourseSemester from './pages/admin/CoursesSemester'

// Components
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

// Context
import { AuthProvider } from './contexts/AuthContext';
import { DEMO } from './config';

// Static hosting (GitHub Pages) has no server-side routing, so the demo uses hash URLs.
const Router = DEMO ? HashRouter : BrowserRouter;

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              {/* Default Route */}
              <Route index element={<Navigate to="/dashboard" replace />} />

              {/* Student Routes */}
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="courses" element={<CourseSelection />} />
              <Route path="status" element={<RegistrationStatus />} />

              {/* Admin Routes */}
              <Route path="admin/dashboard" element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />
              <Route path="admin/manage-courses" element={
                <AdminRoute>
                  <ManageCourses />
                </AdminRoute>
              } />
              <Route path="admin/manage-students" element={
                <AdminRoute>
                  <ManageStudents />
                </AdminRoute>
              } />
              <Route path="admin/registration-overview" element={
                <AdminRoute>
                  <RegistrationOverview />
                </AdminRoute>
              } />
              <Route path="admin/course-schedule" element={
                <AdminRoute>
                  <CourseSchedule />
                </AdminRoute>
              } />

              
              <Route path="admin/course-semester" element={
                <AdminRoute>
                  <CourseSemester />
                </AdminRoute>
              } />
            </Route>

            
           

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App; 
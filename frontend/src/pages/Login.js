import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import Swal from 'sweetalert2';
import { api, DEMO } from '../config';
import { demoAccounts } from '../demo/mockApi';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    bannerId: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(api('/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (!data.token || !data.user) {
        throw new Error('Invalid server response: Missing user data or token');
      }

      // Log the response data for debugging
      console.log('Login response:', data);
      console.log('User role:', data.user.role);

      // Store token and user data in AuthContext
      await login(data.token, data.user);

      // If role is student, store the full response in sessionStorage
      if (data.user && data.user.role && data.user.role.toLowerCase() === 'student') {
        sessionStorage.setItem('authData', JSON.stringify(data));
        console.log('Stored in sessionStorage:', sessionStorage.getItem('authData'));
      }

      // Navigate based on role
      if (data.user && data.user.role && data.user.role.toLowerCase() === 'admin') {
        navigate('/admin/dashboard');
      } else if (data.user && data.user.role && data.user.role.toLowerCase() === 'student') {
        navigate('/dashboard');
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Invalid user role'
        });
      }

    } catch (err) {
      console.error('Login error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Typography component="h1" variant="h5" align="center" gutterBottom>
            PMU Course Registration
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 1 }}>
            Sign in with your Banner ID
          </Typography>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <form onSubmit={handleSubmit}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="bannerId"
              label="Banner ID"
              name="bannerId"
              autoComplete="username"
              autoFocus
              value={formData.bannerId}
              onChange={handleChange}
              helperText="Admin accounts start with 'A'"
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Sign In'}
            </Button>
          </form>
          {DEMO && (
            <Alert severity="info" sx={{ mt: 1, width: '100%' }}>
              <strong>Live demo</strong> — runs in your browser with sample data.
              <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                {demoAccounts.map((acc) => (
                  <Button
                    key={acc.bannerId}
                    size="small"
                    variant="outlined"
                    onClick={() => setFormData({ bannerId: acc.bannerId, password: acc.password })}
                  >
                    {acc.role === 'admin' ? 'Admin' : 'Student'}: {acc.bannerId} / {acc.password}
                  </Button>
                ))}
              </Box>
            </Alert>
          )}
        </Paper>
      </Box>
      <ToastContainer limit={1} />
    </Container>
  );
};

export default Login;
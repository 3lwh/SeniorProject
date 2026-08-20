import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  CircularProgress,
  Alert,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { styled } from '@mui/material/styles';

const StyledCard = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(135deg, #ffffff 0%, #f5f7fa 100%)',
  borderRadius: theme.spacing(2),
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
  transition: 'transform 0.3s ease-in-out',
  height: '100%',
  '&:hover': {
    transform: 'translateY(-5px)',
  },
}));

const StyledButton = styled(Button)(({ theme }) => ({
  borderRadius: theme.spacing(1),
  textTransform: 'none',
  fontWeight: 'bold',
}));

function RegistrationStatus() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();

  // Retrieve authData from sessionStorage
  const authData = JSON.parse(sessionStorage.getItem('authData')) || {};
  const user = authData.user || {};


  // Construct full name and student ID
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  const studentId = user.bannerId;

  useEffect(() => {
    fetchStudentRegistrations();
  }, []);

  const fetchStudentRegistrations = async () => {
    try {
      const response = await fetch(`http://localhost:5001/api/student-registrations?studentId=${encodeURIComponent(studentId)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        // Remove the body since GET requests don't typically use it
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch registrations: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      setRegistrations(data.data || []);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const isDropAllowed = (droptill) => {
    const dropTillDate = new Date(droptill);
    const currentDate = new Date();
    return dropTillDate > currentDate;
  };

  const handleDropCourse = async (studentId, courseId, courseCode) => {
    console.log('Dropping course with:', { studentId, courseId, courseCode });

    try {
      const response = await fetch('http://localhost:5001/api/student-registrations/drop', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ studentId, courseId, courseCode }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to drop course: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      alert(data.message);
      fetchStudentRegistrations(); // Refresh after dropping
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={60} thickness={4} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', p: 3 }}>
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4, px: { xs: 2, sm: 3, md: 4 }, minHeight: '100vh', bgcolor: '#f0f2f5' }}>
      <Paper
        elevation={6}
        sx={{
          maxWidth: '100%',
          mx: 'auto',
          p: { xs: 2, sm: 4 },
          borderRadius: 3,
          bgcolor: 'white',
        }}
      >
        <Typography
          variant="h3"
          gutterBottom
          color="primary"
          sx={{
            fontWeight: 'bold',
            textAlign: 'center',
            mb: 4,
            fontSize: { xs: '2rem', md: '3rem' },
          }}
        >
          Registration Status
        </Typography>

        <Grid container spacing={3}>
          {/* Student Info */}
          <Grid item xs={12}>
            <StyledCard>
              <CardContent>
                <Typography variant="h5" color="textPrimary" sx={{ mb: 2, fontWeight: 'medium' }}>
                  Student Information
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Student ID:</strong> {studentId}
                </Typography>
                <Typography variant="body1">
                  <strong>Name:</strong> {fullName || 'Not available'}
                </Typography>
              </CardContent>
            </StyledCard>
          </Grid>

          {/* Registered Courses */}
          <Grid item xs={12}>
            {registrations.length === 0 ? (
              <Typography
                variant="h6"
                color="textSecondary"
                sx={{ textAlign: 'center', py: 4 }}
              >
                No registrations found for this student.
              </Typography>
            ) : (
              <Box>
                <Typography
                  variant="h5"
                  color="textPrimary"
                  sx={{ mb: 3, fontWeight: 'medium' }}
                >
                  Registered Courses
                </Typography>
                <Grid container spacing={3}>
                  {registrations.map((reg, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <StyledCard>
                        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 'medium', color: 'primary.main' }}>
                            {reg.courseCode} - {reg.courseName}
                          </Typography>
                          <Divider sx={{ my: 1 }} />
                          <Typography variant="body2" color="textSecondary">
                            <strong>Status:</strong> {reg.registrationStatus}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            <strong>Registered:</strong> {reg.registeredAt}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            <strong>Drop Till:</strong> {reg.droptill}
                          </Typography>
                          {isDropAllowed(reg.droptill) && (
                            <StyledButton
                              variant="contained"
                              color="error"
                              size="small"
                              sx={{ mt: 2, alignSelf: 'flex-start' }}
                              onClick={() => handleDropCourse(studentId, reg.courseId, reg.courseCode)}
                            >
                              Drop Course
                            </StyledButton>
                          )}
                        </CardContent>
                      </StyledCard>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}

export default RegistrationStatus;
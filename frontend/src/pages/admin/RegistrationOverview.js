import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Grid,
  Box,
  Divider,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  LinearProgress,
} from '@mui/material';
import { SchoolOutlined, PersonOutline, ClassOutlined, ScheduleOutlined, RoomOutlined, EventSeatOutlined } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { styled } from '@mui/material/styles';
import { motion } from 'framer-motion';
import { api } from '../../config';

// Styled Card
const StyledCard = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
  borderRadius: theme.spacing(2),
  boxShadow: '0 6px 25px rgba(0, 0, 0, 0.15)',
  border: `1px solid ${theme.palette.divider}`,
  transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
  height: '100%',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
  },
}));

// Styled Header
const CardHeader = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.primary.light,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2),
  borderTopLeftRadius: theme.spacing(2),
  borderTopRightRadius: theme.spacing(2),
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

// Styled Chips
const TotalStudentsChip = styled(Chip)(({ theme }) => ({
  backgroundColor: theme.palette.success.light,
  color: theme.palette.success.contrastText,
  fontWeight: 'bold',
  marginTop: theme.spacing(1),
}));

const SeatsChip = styled(Chip)(({ theme, available }) => ({
  backgroundColor: available > 0 ? theme.palette.info.light : theme.palette.error.light,
  color: available > 0 ? theme.palette.info.contrastText : theme.palette.error.contrastText,
  fontWeight: 'bold',
  marginTop: theme.spacing(1),
}));

const StyledListItem = styled(ListItem)(({ theme }) => ({
  transition: 'background-color 0.3s ease-in-out',
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
    borderRadius: theme.spacing(1),
  },
}));

const RegistrationOverview = () => {
  const [registrations, setRegistrations] = useState([]);
  const [groupedRegistrations, setGroupedRegistrations] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await fetch(api('/registrations'), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch registrations: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const registrationData = data.data || [];

      // Group registrations by courseId
      const grouped = registrationData.reduce((acc, reg) => {
        const courseId = reg.courseId;
        if (!acc[courseId]) {
          acc[courseId] = {
            courseId: reg.courseId,
            courseCode: reg.courseCode,
            courseName: reg.courseName,
            credits: reg.credits,
            department: reg.department,
            droptill: reg.droptill,
            instructor: reg.instructor,
            registeredAt: reg.registeredAt,
            registrationStatus: reg.registrationStatus,
            room: reg.room,
            schedule: reg.schedule,
            semester: reg.semester,
            capacity: reg.capacity,
            currentRegistrations: reg.currentRegistrations,
            availableSeats: reg.availableSeats,
            students: [],
          };
        }
        if (reg.studentId) { // Only add student if exists (handles courses with no registrations)
          acc[courseId].students.push({
            studentId: reg.studentId,
            studentname: reg.studentname,
          });
        }
        return acc;
      }, {});

      setRegistrations(registrationData);
      setGroupedRegistrations(grouped);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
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
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth={false} sx={{ py: 5, px: { xs: 2, sm: 3, md: 4 }, bgcolor: '#f0f2f5', minHeight: '100vh' }}>
      <Typography
        variant="h3"
        gutterBottom
        color="primary"
        sx={{ fontWeight: 'bold', textAlign: 'center', mb: 5, fontSize: { xs: '2rem', md: '3rem' } }}
      >
        Registration Overview
      </Typography>

      {Object.keys(groupedRegistrations).length === 0 ? (
        <Box sx={{ maxWidth: 500, mx: 'auto', textAlign: 'center', mt: 4 }}>
          <StyledCard>
            <CardContent>
              <SchoolOutlined sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" color="textSecondary" gutterBottom sx={{ fontWeight: 'medium' }}>
                No Enrollments Yet
              </Typography>
              <Typography variant="body1" color="textSecondary" sx={{ opacity: 0.8 }}>
                It looks like there are no course registrations at the moment.
              </Typography>
            </CardContent>
          </StyledCard>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {Object.values(groupedRegistrations).map((course, index) => (
            <Grid item xs={12} sm={6} lg={4} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <StyledCard>
                  <CardHeader>
                    <ClassOutlined />
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {course.courseCode} - {course.courseName}
                    </Typography>
                  </CardHeader>
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PersonOutline sx={{ color: 'text.secondary' }} />
                      <Typography variant="body2" color="textSecondary">
                        <strong>Instructor:</strong> {course.instructor}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                      <strong>Credits:</strong> {course.credits}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      <strong>Department:</strong> {course.department}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      <strong>Semester:</strong> {course.semester}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <ScheduleOutlined sx={{ color: 'text.secondary' }} />
                      <Typography variant="body2" color="textSecondary">
                        <strong>Schedule:</strong> {course.schedule}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <RoomOutlined sx={{ color: 'text.secondary' }} />
                      <Typography variant="body2" color="textSecondary">
                        <strong>Room:</strong> {course.room}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                      <strong>Status:</strong> {course.registrationStatus}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      <strong>Drop Till:</strong> {course.droptill}
                    </Typography>
                    {/* Seat Availability Section */}
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EventSeatOutlined sx={{ color: 'text.secondary' }} />
                      <Typography variant="body2" color="textSecondary">
                        <strong>Seats:</strong> {course.currentRegistrations}/{course.capacity}
                      </Typography>
                    </Box>
                    <Box sx={{ mt: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={(course.currentRegistrations / course.capacity) * 100}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: course.availableSeats > 0 ? 'info.light' : 'error.light',
                          '& .MuiLinearProgress-bar': {
                            backgroundColor: course.availableSeats > 0 ? 'info.main' : 'error.main',
                          },
                        }}
                      />
                    </Box>
                    <SeatsChip
                      label={`Available: ${course.availableSeats}`}
                      available={course.availableSeats}
                    />
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 'medium', color: 'primary.main' }}>
                      Enrolled Students ({course.students.length})
                    </Typography>
                    <List dense sx={{ maxHeight: 200, overflowY: 'auto' }}>
                      {course.students.map((student, studentIndex) => (
                        <StyledListItem key={studentIndex}>
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                              {student.studentname.charAt(0)}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={student.studentname}
                            secondary={`ID: ${student.studentId}`}
                            primaryTypographyProps={{ fontWeight: 'medium' }}
                            secondaryTypographyProps={{ color: 'text.secondary' }}
                          />
                        </StyledListItem>
                      ))}
                    </List>
                    <TotalStudentsChip label={`Total: ${course.students.length}`} />
                  </CardContent>
                </StyledCard>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default RegistrationOverview;
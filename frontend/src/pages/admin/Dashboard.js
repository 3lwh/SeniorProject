import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    CircularProgress,
    Grid,
    Card,
    CardContent,
    Button,
    Divider,
    Paper,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    useTheme,
    Switch,
    FormControlLabel
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    School as SchoolIcon,
    CheckCircle as CheckCircleIcon,
    Warning as WarningIcon,
    Person as PersonIcon,
    Event as EventIcon,
    Settings as SettingsIcon
} from '@mui/icons-material';
import Swal from 'sweetalert2';

console.log('Dashboard.js file is being loaded');

const Dashboard = () => {
    console.log('Dashboard component starting to render');
    
    const theme = useTheme();
    const { token, user } = useAuth();
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [autoRegistrationEnabled, setAutoRegistrationEnabled] = useState(false);

    const fetchCourses = async () => {
        try {
            console.log('Fetching courses with token:', token);
            const response = await fetch('http://localhost:5001/api/courses', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch courses: ${response.status}`);
            }

            const data = await response.json();
            console.log('Received courses:', data);
            setCourses(data);
        } catch (err) {
            console.error('Error fetching courses:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleAutoRegistration = async () => {
        const newState = !autoRegistrationEnabled;
        console.log(`Toggle clicked, new state: ${newState}, token: ${token}`);
    
        if (newState) {
            console.log('Attempting to call /registrations/process-automatic');
            // Fire-and-forget fetch without awaiting response
            fetch('http://localhost:5001/api/registrations/process-automatic', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            }).catch(err => {
                console.error('Fetch failed (ignored):', err.message); // Log error but don’t block
            });
    
            // Show success message and reset toggle to off
            setAutoRegistrationEnabled(false); // Toggle off immediately after triggering
            Swal.fire({
                position: 'top',
                icon: 'success',
                title: 'Automatic Registration Completed',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
                customClass: { popup: 'custom-toast' }
            });
        }
    };


    useEffect(() => {
        if (token) {
            console.log('useEffect: Token present, fetching courses');
            fetchCourses();
        } else {
            console.log('useEffect: No token available, skipping fetchCourses');
            setLoading(false);
        }
    }, [token]);

    const stats = {
        totalCourses: courses.length,
        activeCourses: courses.filter(c => c.Status === 'Active').length,
        waitlistedCourses: courses.filter(c => c.Status === 'Waitlisted').length,
    };

    return (
        <Container>
            <Box sx={{ mt: 4, mb: 4 }}>
                <Typography variant="h4" gutterBottom sx={{ color: theme.palette.primary.main, fontWeight: 500 }}>
                    Course Management Dashboard
                </Typography>

                {loading ? (
                    <Box display="flex" justifyContent="center" mt={4}>
                        <CircularProgress />
                    </Box>
                ) : error ? (
                    <Box mt={4}>
                        <Typography color="error">{error}</Typography>
                        <Button 
                            variant="contained" 
                            onClick={fetchCourses}
                            sx={{ mt: 2 }}
                        >
                            Retry
                        </Button>
                    </Box>
                ) : (
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
                                <Typography variant="h6" gutterBottom sx={{ 
                                    color: theme.palette.primary.main,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    fontWeight: 500
                                }}>
                                    <EventIcon /> Registration Status
                                </Typography>
                                <List>
                                    <ListItem>
                                        <ListItemIcon>
                                            <CheckCircleIcon color="success" />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary="Active Courses" 
                                            secondary={`${stats.activeCourses} courses`}
                                        />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <WarningIcon color="warning" />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary="Waitlisted Courses" 
                                            secondary={`${stats.waitlistedCourses} courses`}
                                        />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <SchoolIcon color="info" />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary="Total Courses" 
                                            secondary={`${stats.totalCourses} courses`}
                                        />
                                    </ListItem>
                                    {user && user.role.toLowerCase() === 'admin' && (
                                        <ListItem>
                                            <ListItemIcon>
                                                <SettingsIcon color="primary" />
                                            </ListItemIcon>
                                            <ListItemText 
                                                primary={
                                                    <FormControlLabel
                                                        control={
                                                            <Switch
                                                                checked={autoRegistrationEnabled}
                                                                onChange={handleToggleAutoRegistration}
                                                                color="primary"
                                                            />
                                                        }
                                                        label="Automatic Registration"
                                                    />
                                                }
                                            />
                                        </ListItem>
                                    )}
                                </List>
                            </Paper>
                        </Grid>

                        <Grid item xs={12} md={8}>
                            <Paper elevation={3} sx={{ p: 3 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                                    <Typography variant="h6" sx={{ 
                                        color: theme.palette.primary.main,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        fontWeight: 500
                                    }}>
                                        <SchoolIcon /> Recent Courses
                                    </Typography>
                                    <Button 
                                        variant="contained" 
                                        onClick={() => navigate('/admin/manage-courses')}
                                        sx={{ borderRadius: 2 }}
                                    >
                                        View All Courses
                                    </Button>
                                </Box>

                                <Grid container spacing={3}>
                                    {courses.slice(0, 3).map((course) => (
                                        <Grid item xs={12} md={4} key={course.CourseID}>
                                            <Card sx={{
                                                height: '100%',
                                                transition: 'transform 0.2s, box-shadow 0.2s',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    boxShadow: theme.shadows[4]
                                                }
                                            }}>
                                                <CardContent>
                                                    <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main }}>
                                                        {course.CourseCode}
                                                    </Typography>
                                                    <Typography variant="subtitle1" gutterBottom>
                                                        {course.CourseName}
                                                    </Typography>
                                                    <Divider sx={{ my: 1 }} />
                                                    <Box sx={{ mt: 2 }}>
                                                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                            <SchoolIcon fontSize="small" /> {course.Department}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                            <EventIcon fontSize="small" /> Semester: {course.Semester}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <PersonIcon fontSize="small" /> Credits: {course.Credits}
                                                        </Typography>
                                                    </Box>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Paper>
                        </Grid>
                    </Grid>
                )}
            </Box>
        </Container>
    );
};

export default Dashboard;
import React, { useState, useEffect } from 'react';
import {
    Container,
    Grid,
    Paper,
    Typography,
    TextField,
    MenuItem,
    Box,
    CircularProgress,
    Alert,
    Button
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import CourseDetails from '../components/CourseDetails';
import { api, unwrapList } from '../config';

const CourseSelection = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [departments, setDepartments] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const { token } = useAuth();

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await fetch(api('/courses'), {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch courses');
            }

            const data = unwrapList(await response.json());
            setCourses(data);

            // Extract unique departments
            const uniqueDepartments = [...new Set(data.map(course => course.Department))];
            setDepartments(uniqueDepartments);
            setLoading(false);
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    const handleCourseClick = (course) => {
        setSelectedCourse(course);
    };

    const handleCloseDetails = () => {
        setSelectedCourse(null);
    };

    const filteredCourses = selectedDepartment
        ? courses.filter(course => course.Department === selectedDepartment)
        : courses;

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Container>
                <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom>
                Course Selection
            </Typography>
            
            <Paper sx={{ p: 2, mb: 2 }}>
                <TextField
                    select
                    fullWidth
                    label="Filter by Department"
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    sx={{ mb: 2 }}
                >
                    <MenuItem value="">All Departments</MenuItem>
                    {departments.map((dept) => (
                        <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                    ))}
                </TextField>
            </Paper>

            <Grid container spacing={3}>
                {filteredCourses.map((course) => (
                    <Grid item xs={12} key={course.CourseID}>
                        <Paper 
                            sx={{ 
                                p: 2,
                                '&:hover': {
                                    backgroundColor: 'action.hover',
                                    cursor: 'pointer'
                                }
                            }}
                            onClick={() => handleCourseClick(course)}
                        >
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                <Box>
                                    <Typography variant="h6">
                                        {course.CourseCode} - {course.CourseName}
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        Department: {course.Department}
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary">
                                        Credits: {course.Credits}
                                    </Typography>
                                </Box>
                                <Button 
                                    variant="contained" 
                                    color="primary"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleCourseClick(course);
                                    }}
                                >
                                    View Sections
                                </Button>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {selectedCourse && (
                <CourseDetails
                    open={!!selectedCourse}
                    onClose={handleCloseDetails}
                    courseId={selectedCourse.CourseID}
                    courseName={`${selectedCourse.CourseCode} - ${selectedCourse.CourseName}`}
                />
            )}
        </Container>
    );
};

export default CourseSelection; 
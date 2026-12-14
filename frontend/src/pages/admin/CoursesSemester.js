import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Box,
    CircularProgress,
    Alert,
    Divider,
    useTheme,
    TextField,
    MenuItem
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';
import { api, unwrapList } from '../../config';

const ManageCourses = () => {
    const theme = useTheme();
    const { token } = useAuth();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
    const [departments, setDepartments] = useState([]);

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
            console.log("Received courses:", data);

            if (!Array.isArray(data)) {
                throw new Error('Invalid data format received from server');
            }

            const transformedCourses = data.map((course, index) => {
                // Log courses with missing semester or department for debugging
                if (!course.semester && !course.Semester) {
                    console.warn(`Course at index ${index} is missing semester:`, course);
                }
                if (!course.department && !course.Department) {
                    console.warn(`Course at index ${index} is missing department:`, course);
                }
                return {
                    courseId: course.courseId || course.CourseID,
                    courseCode: course.courseCode || course.CourseCode,
                    courseName: course.courseName || course.CourseName,
                    department: course.department || course.Department || 'Unknown Department',
                    semester: course.semester || course.Semester || 'Unknown Semester',
                    credits: course.credits || course.Credits,
                    capacity: course.capacity || course.Capacity,
                    description: course.description || course.Description,
                    prerequisites: course.prerequisites || course.Prerequisites,
                    instructor: course.instructor || course.Instructor,
                    schedule: course.schedule || course.Schedule,
                    room: course.room || course.Room
                };
            });

            console.log("Transformed courses:", transformedCourses);

            // Extract unique departments for the dropdown
            const uniqueDepartments = ['All Departments', ...new Set(transformedCourses.map(course => course.department))];
            setDepartments(uniqueDepartments);

            // Sort courses by semester, with a fallback for undefined/null values
            const sortedCourses = transformedCourses.sort((a, b) => {
                const semesterA = a.semester || '';
                const semesterB = b.semester || '';
                return semesterA.localeCompare(semesterB);
            });

            setCourses(sortedCourses || []);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching courses:", err);
            setError(err.message);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: err.message
            });
            setLoading(false);
        }
    };

    // Handle department selection change
    const handleDepartmentChange = (event) => {
        setSelectedDepartment(event.target.value);
    };

    // Filter courses based on selected department
    const filteredCourses = selectedDepartment === 'All Departments'
        ? courses
        : courses.filter(course => course.department === selectedDepartment);

    // Group courses by department, then by semester
    const groupedByDepartment = filteredCourses.reduce((acc, course) => {
        const department = course.department;
        if (!acc[department]) {
            acc[department] = {};
        }
        const semester = course.semester;
        if (!acc[department][semester]) {
            acc[department][semester] = [];
        }
        acc[department][semester].push(course);
        return acc;
    }, {});

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Paper 
                elevation={3} 
                sx={{ 
                    p: 3,
                    backgroundColor: theme.palette.background.paper,
                    borderRadius: 2
                }}
            >
                <Typography 
                    variant="h4" 
                    component="h1" 
                    sx={{ 
                        fontWeight: 600,
                        color: theme.palette.primary.main,
                        mb: 3 
                    }}
                >
                    Course Curriculum
                </Typography>

                <Divider sx={{ my: 2 }} />

                {error && (
                    <Alert severity="error" sx={{ mb: 2, borderRadius: 1 }}>
                        {error}
                    </Alert>
                )}

                {/* Department Dropdown */}
                <Box sx={{ mb: 3 }}>
                    <TextField
                        select
                        label="Select Department"
                        value={selectedDepartment}
                        onChange={handleDepartmentChange}
                        fullWidth
                        variant="outlined"
                        sx={{ maxWidth: 300 }}
                    >
                        {departments.map((dept) => (
                            <MenuItem key={dept} value={dept}>
                                {dept}
                            </MenuItem>
                        ))}
                    </TextField>
                </Box>

                {Object.keys(groupedByDepartment).length === 0 ? (
                    <Typography 
                        variant="subtitle1" 
                        sx={{ 
                            color: theme.palette.text.secondary,
                            textAlign: 'center',
                            py: 4 
                        }}
                    >
                        No courses available for the selected department
                    </Typography>
                ) : (
                    Object.keys(groupedByDepartment).map((department) => (
                        <Box key={department} sx={{ mb: 5 }}>
                            <Typography 
                                variant="h4" 
                                sx={{ 
                                    fontWeight: 500, 
                                    color: theme.palette.primary.dark, 
                                    mb: 3 
                                }}
                            >
                                {department}
                            </Typography>
                            {Object.keys(groupedByDepartment[department]).map((semester) => (
                                <Box key={semester} sx={{ mb: 4, pl: 2 }}>
                                    <Typography 
                                        variant="h5" 
                                        sx={{ 
                                            fontWeight: 500, 
                                            color: theme.palette.secondary.main, 
                                            mb: 2 
                                        }}
                                    >
                                        {semester}
                                    </Typography>
                                    <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2 }}>
                                        <Table>
                                            <TableHead>
                                                <TableRow sx={{ backgroundColor: theme.palette.primary.light }}>
                                                    <TableCell sx={{ 
                                                        fontWeight: 600, 
                                                        color: theme.palette.primary.contrastText,
                                                        fontSize: '0.875rem'
                                                    }}>
                                                        Course Code
                                                    </TableCell>
                                                    <TableCell sx={{ 
                                                        fontWeight: 600, 
                                                        color: theme.palette.primary.contrastText,
                                                        fontSize: '0.875rem'
                                                    }}>
                                                        Course Name
                                                    </TableCell>
                                                    <TableCell sx={{ 
                                                        fontWeight: 600, 
                                                        color: theme.palette.primary.contrastText,
                                                        fontSize: '0.875rem'
                                                    }}>
                                                        Contact Hours (Lec+Lab)
                                                    </TableCell>
                                                    <TableCell sx={{ 
                                                        fontWeight: 600, 
                                                        color: theme.palette.primary.contrastText,
                                                        fontSize: '0.875rem'
                                                    }}>
                                                        Instructor
                                                    </TableCell>
                                                    <TableCell sx={{ 
                                                        fontWeight: 600, 
                                                        color: theme.palette.primary.contrastText,
                                                        fontSize: '0.875rem'
                                                    }}>
                                                        Schedule
                                                    </TableCell>
                                                    <TableCell sx={{ 
                                                        fontWeight: 600, 
                                                        color: theme.palette.primary.contrastText,
                                                        fontSize: '0.875rem'
                                                    }}>
                                                        Room
                                                    </TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {groupedByDepartment[department][semester].map((course, index) => (
                                                    <TableRow 
                                                        key={course.courseId || `temp-key-${index}`}
                                                        sx={{ 
                                                            backgroundColor: index % 2 === 0 ? theme.palette.background.default : theme.palette.background.paper,
                                                            '&:hover': { 
                                                                backgroundColor: theme.palette.action.hover,
                                                                '& .MuiTableCell-root': {
                                                                    color: theme.palette.text.primary
                                                                }
                                                            },
                                                            transition: 'background-color 0.2s ease'
                                                        }}
                                                    >
                                                        <TableCell sx={{ 
                                                            fontSize: '0.875rem',
                                                            color: theme.palette.text.secondary
                                                        }}>
                                                            {course.courseCode || ''}
                                                        </TableCell>
                                                        <TableCell sx={{ 
                                                            fontSize: '0.875rem',
                                                            color: theme.palette.text.secondary,
                                                            fontWeight: 500
                                                        }}>
                                                            {course.courseName || ''}
                                                        </TableCell>
                                                        <TableCell sx={{ 
                                                            fontSize: '0.875rem',
                                                            color: theme.palette.text.secondary
                                                        }}>
                                                            {course.credits || ''}
                                                        </TableCell>
                                                        <TableCell sx={{ 
                                                            fontSize: '0.875rem',
                                                            color: theme.palette.text.secondary
                                                        }}>
                                                            {course.instructor || ''}
                                                        </TableCell>
                                                        <TableCell sx={{ 
                                                            fontSize: '0.875rem',
                                                            color: theme.palette.text.secondary
                                                        }}>
                                                            {course.schedule || ''}
                                                        </TableCell>
                                                        <TableCell sx={{ 
                                                            fontSize: '0.875rem',
                                                            color: theme.palette.text.secondary
                                                        }}>
                                                            {course.room || ''}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Box>
                            ))}
                        </Box>
                    ))
                )}
            </Paper>
        </Container>
    );
};

export default ManageCourses;
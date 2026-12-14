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
    Tabs,
    Tab,
    useTheme,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Card,
    CardContent,
    Grid
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';
import { api, unwrapList } from '../../config';

const CourseSchedule = () => {
    const theme = useTheme();
    const { token } = useAuth();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedSemester, setSelectedSemester] = useState(0);
    const [viewMode, setViewMode] = useState('semester'); // 'semester' or 'teacher'

    // Define time slots
    const timeSlots = [
        { start: '08:00', end: '09:30', label: '8:00 - 9:30' },
        { start: '09:30', end: '11:00', label: '9:30 - 11:00' },
        { start: '11:00', end: '12:30', label: '11:00 - 12:30' },
        { start: '12:30', end: '14:00', label: '12:30 - 2:00' },
        { start: '14:00', end: '15:30', label: '2:00 - 3:30' }
    ];

    const days = ['M', 'T', 'W', 'Th', 'F']; // M=Monday, T=Tuesday, W=Wednesday, Th=Thursday, F=Friday

    // Helper function to normalize time format (e.g., "8:00" to "08:00")
    const normalizeTime = (time) => {
        const [hours, minutes] = time.split(':').map(Number);
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    };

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
            console.log("API Response:", data);

            if (!Array.isArray(data)) {
                throw new Error('Invalid data format received from server');
            }

            const transformedCourses = data.map(course => ({
                courseId: course.CourseID,
                courseCode: course.CourseCode,
                courseName: course.CourseName,
                department: course.Department,
                semester: course.Semester,
                credits: course.Credits,
                capacity: course.Capacity,
                description: course.Description,
                prerequisites: course.Prerequisites,
                instructor: course.Instructor,
                schedule: course.Schedule,
                room: course.Room
            }));

            console.log("Transformed Courses:", transformedCourses);
            setCourses(transformedCourses);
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

    // Group courses by semester, then by department
    const groupedBySemester = courses.reduce((acc, course) => {
        if (!acc[course.semester]) {
            acc[course.semester] = [];
        }
        acc[course.semester].push(course);
        return acc;
    }, {});

    const groupedBySemesterAndDepartment = Object.keys(groupedBySemester).reduce((acc, semester) => {
        acc[semester] = groupedBySemester[semester].reduce((deptAcc, course) => {
            if (!deptAcc[course.department]) {
                deptAcc[course.department] = [];
            }
            deptAcc[course.department].push(course);
            return deptAcc;
        }, {});
        return acc;
    }, {});

    // Group courses by teacher
    const groupedByTeacher = courses.reduce((acc, course) => {
        if (!acc[course.instructor]) {
            acc[course.instructor] = [];
        }
        acc[course.instructor].push(course);
        return acc;
    }, {});

    const semesters = Object.keys(groupedBySemester);
    const teachers = Object.keys(groupedByTeacher);

    // Parse schedule into days and time range, handling both spaced and non-spaced formats
    const parseSchedule = (schedule) => {
        const trimmedSchedule = schedule.trim();

        // First, try splitting on ' - ' to handle "Days HH:MM - HH:MM" or "HH:MM - HH:MM"
        const timeParts = trimmedSchedule.split(' - ');
        if (timeParts.length === 2) {
            const [startPart, endTime] = timeParts.map(t => t.trim());
            const startParts = startPart.split(' ');

            if (startParts.length === 2) {
                // Format: "MF 8:00 - 9:30"
                const [daysPart, startTime] = startParts;
                return { 
                    days: daysPart.split(''), 
                    startTime: normalizeTime(startTime), 
                    endTime: normalizeTime(endTime) 
                };
            } else if (startParts.length === 1) {
                // Format: "10:00 - 11:30" (no days, assume all days)
                return { 
                    days: [...days], 
                    startTime: normalizeTime(startParts[0]), 
                    endTime: normalizeTime(endTime) 
                };
            }
        }

        // If ' - ' split fails, try handling "Days HH:MM-HH:MM"
        const parts = trimmedSchedule.split(' ');
        if (parts.length === 2) {
            const [daysPart, timePart] = parts;
            if (timePart.includes('-')) {
                const [startTime, endTime] = timePart.split('-').map(t => t.trim());
                return { 
                    days: daysPart.split(''), 
                    startTime: normalizeTime(startTime), 
                    endTime: normalizeTime(endTime) 
                };
            }
        }

        // Fallback for invalid format
        console.error(`Invalid schedule format: ${schedule}`);
        return { days: [], startTime: '00:00', endTime: '00:00' };
    };

    // Check if a course overlaps with a time slot
    const getSlotOccupancy = (course, slot) => {
        const { days, startTime, endTime } = parseSchedule(course.schedule);
        const slotStart = normalizeTime(slot.start);
        const slotEnd = normalizeTime(slot.end);

        // Log for debugging
        console.log(`Course: ${course.courseCode}, Schedule: ${course.schedule}, Parsed:`, { days, startTime, endTime });
        console.log(`Slot: ${slot.label}, Slot Start: ${slotStart}, Slot End: ${slotEnd}`);

        // Use strict inequalities to prevent boundary overlap
        const startOverlap = startTime < slotEnd && endTime > slotStart;
        console.log(`Overlap for ${course.courseCode} in slot ${slot.label}: ${startOverlap}`);

        return days.map(day => ({
            day,
            occupied: startOverlap,
            course: startOverlap ? course : null
        }));
    };

    const handleTabChange = (event, newValue) => {
        setSelectedSemester(newValue);
    };

    const handleViewModeChange = (event) => {
        setViewMode(event.target.value);
    };

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                minHeight: '80vh' 
            }}>
                <CircularProgress color="primary" size={60} thickness={4} />
            </Container>
        );
    }

    return (
        <Container maxWidth="xl" sx={{ 
            mt: 4, 
            mb: 4, 
            background: theme.palette.background.default 
        }}>
            <Card 
                elevation={6} 
                sx={{ 
                    borderRadius: 3, 
                    boxShadow: theme.shadows[10],
                    overflow: 'hidden'
                }}
            >
                <CardContent sx={{ p: 4 }}>
                    <Grid container spacing={3} alignItems="center" sx={{ mb: 3 }}>
                        <Grid item xs={12} md={6}>
                            <Typography 
                                variant="h4" 
                                component="h1" 
                                sx={{ 
                                    fontWeight: 700,
                                    color: theme.palette.primary.main,
                                    background: theme.palette.background.paper,
                                    p: 2,
                                    borderRadius: 2,
                                    boxShadow: theme.shadows[2]
                                }}
                            >
                                Course Schedule
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <FormControl 
                                variant="outlined" 
                                sx={{ 
                                    minWidth: 200, 
                                    background: theme.palette.background.paper,
                                    borderRadius: 2
                                }}
                            >
                                <InputLabel id="view-mode-label">View Mode</InputLabel>
                                <Select
                                    labelId="view-mode-label"
                                    value={viewMode}
                                    label="View Mode"
                                    onChange={handleViewModeChange}
                                    sx={{ 
                                        borderRadius: 2,
                                        boxShadow: theme.shadows[2]
                                    }}
                                >
                                    <MenuItem value="semester">View by Semester</MenuItem>
                                    <MenuItem value="teacher">View by Teacher</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>

                    {error && (
                        <Alert 
                            severity="error" 
                            sx={{ 
                                mb: 3, 
                                borderRadius: 2,
                                boxShadow: theme.shadows[2]
                            }}
                        >
                            {error}
                        </Alert>
                    )}

                    {viewMode === 'semester' && (
                        <>
                            <Tabs
                                value={selectedSemester}
                                onChange={handleTabChange}
                                variant="scrollable"
                                scrollButtons="auto"
                                sx={{ 
                                    mb: 3,
                                    background: theme.palette.background.paper,
                                    borderRadius: 2,
                                    boxShadow: theme.shadows[2]
                                }}
                            >
                                {semesters.map((semester, index) => (
                                    <Tab 
                                        key={semester} 
                                        label={semester} 
                                        sx={{
                                            '&.Mui-selected': {
                                                color: theme.palette.primary.main,
                                                fontWeight: 700
                                            }
                                        }}
                                    />
                                ))}
                            </Tabs>

                            {semesters.length > 0 && (
                                <Box>
                                    {Object.keys(groupedBySemesterAndDepartment[semesters[selectedSemester]]).map((department) => (
                                        <Box key={department} sx={{ mb: 4 }}>
                                            <Typography variant="h5" sx={{ mb: 2, color: theme.palette.secondary.main }}>
                                                {department}
                                            </Typography>
                                            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2 }}>
                                                <Table>
                                                    <TableHead>
                                                        <TableRow sx={{ backgroundColor: theme.palette.primary.light }}>
                                                            <TableCell sx={{ fontWeight: 600, color: theme.palette.primary.contrastText }}>Time Slot</TableCell>
                                                            {days.map(day => (
                                                                <TableCell key={day} sx={{ fontWeight: 600, color: theme.palette.primary.contrastText, textAlign: 'center' }}>
                                                                    {day}
                                                                </TableCell>
                                                            ))}
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {timeSlots.map((slot, slotIndex) => (
                                                            <TableRow key={slot.label}>
                                                                <TableCell sx={{ fontWeight: 500, color: theme.palette.text.secondary }}>
                                                                    {slot.label}
                                                                </TableCell>
                                                                {days.map(day => {
                                                                    const coursesInSlot = groupedBySemesterAndDepartment[semesters[selectedSemester]][department]
                                                                        .map(course => getSlotOccupancy(course, slot))
                                                                        .flat()
                                                                        .filter(occ => occ.day === day && occ.occupied);

                                                                    return (
                                                                        <TableCell
                                                                            key={day}
                                                                            sx={{
                                                                                backgroundColor: coursesInSlot.length > 0 ? theme.palette.success.light : 'inherit',
                                                                                textAlign: 'center',
                                                                                verticalAlign: 'middle',
                                                                                border: `1px solid ${theme.palette.divider}`,
                                                                                p: 1,
                                                                                minHeight: '80px'
                                                                            }}
                                                                        >
                                                                            {coursesInSlot.map((occ, idx) => {
                                                                                const timeRange = occ.course.schedule.includes(' - ') ?
                                                                                    occ.course.schedule.split(' - ').slice(-2).join(' - ') :
                                                                                    occ.course.schedule.split(' ')[1] || occ.course.schedule;
                                                                                return (
                                                                                    <Box key={idx} sx={{ mb: 1 }}>
                                                                                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                                                            {occ.course.courseCode}
                                                                                        </Typography>
                                                                                        <Typography variant="caption">
                                                                                            {occ.course.room} - {occ.course.instructor}
                                                                                        </Typography>
                                                                                        <Typography variant="caption" sx={{ display: 'block', color: theme.palette.text.secondary }}>
                                                                                            {timeRange}
                                                                                        </Typography>
                                                                                    </Box>
                                                                                );
                                                                            })}
                                                                        </TableCell>
                                                                    );
                                                                })}
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Box>
                                    ))}
                                </Box>
                            )}
                        </>
                    )}

                    {viewMode === 'teacher' && (
                        <Box>
                            {teachers.map((teacher) => (
                                <Box key={teacher} sx={{ mb: 4 }}>
                                    <Typography variant="h5" sx={{ mb: 2, color: theme.palette.secondary.main }}>
                                        {teacher}
                                    </Typography>
                                    <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2 }}>
                                        <Table>
                                            <TableHead>
                                                <TableRow sx={{ backgroundColor: theme.palette.primary.light }}>
                                                    <TableCell sx={{ fontWeight: 600, color: theme.palette.primary.contrastText }}>Time Slot</TableCell>
                                                    {days.map(day => (
                                                        <TableCell key={day} sx={{ fontWeight: 600, color: theme.palette.primary.contrastText, textAlign: 'center' }}>
                                                            {day}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {timeSlots.map((slot, slotIndex) => (
                                                    <TableRow key={slot.label}>
                                                        <TableCell sx={{ fontWeight: 500, color: theme.palette.text.secondary }}>
                                                            {slot.label}
                                                        </TableCell>
                                                        {days.map(day => {
                                                            const coursesInSlot = groupedByTeacher[teacher]
                                                                .map(course => getSlotOccupancy(course, slot))
                                                                .flat()
                                                                .filter(occ => occ.day === day && occ.occupied);

                                                            return (
                                                                <TableCell
                                                                    key={day}
                                                                    sx={{
                                                                        backgroundColor: coursesInSlot.length > 0 ? theme.palette.success.light : 'inherit',
                                                                        textAlign: 'center',
                                                                        verticalAlign: 'middle',
                                                                        border: `1px solid ${theme.palette.divider}`,
                                                                        p: 1,
                                                                        minHeight: '80px'
                                                                    }}
                                                                >
                                                                    {coursesInSlot.map((occ, idx) => {
                                                                        const timeRange = occ.course.schedule.includes(' - ') ?
                                                                            occ.course.schedule.split(' - ').slice(-2).join(' - ') :
                                                                            occ.course.schedule.split(' ')[1] || occ.course.schedule;
                                                                        return (
                                                                            <Box key={idx} sx={{ mb: 1 }}>
                                                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                                                    {occ.course.courseCode}
                                                                                </Typography>
                                                                                <Typography variant="caption">
                                                                                    {occ.course.room} - {occ.course.semester}
                                                                                </Typography>
                                                                                <Typography variant="caption" sx={{ display: 'block', color: theme.palette.text.secondary }}>
                                                                                    {timeRange}
                                                                                </Typography>
                                                                            </Box>
                                                                        );
                                                                    })}
                                                                </TableCell>
                                                            );
                                                        })}
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Box>
                            ))}
                        </Box>
                    )}
                </CardContent>
            </Card>
        </Container>
    );
};

export default CourseSchedule;
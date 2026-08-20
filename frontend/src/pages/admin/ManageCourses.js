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
    Button,
    Box,
    CircularProgress,
    Alert,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Grid,
    TablePagination,
    Divider,
    useTheme
} from '@mui/material';
import {
    Edit as EditIcon,
    Delete as DeleteIcon,
    Add as AddIcon,
    Search as SearchIcon
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';

const ManageCourses = () => {
    const theme = useTheme();
    const { token } = useAuth();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    
    // Pagination states
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState('');
    
    const [formData, setFormData] = useState({
        courseCode: '',
        courseName: '',
        department: '',
        credits: '',
        description: '',
        semester: '',
        capacity: '',
        prerequisites: '',
        instructor: '',
        schedule: '',
        room: ''
    });

    const semesters = [
        'Fall 2024/2025',
        'Spring 2024/2025',
        'Summer 2024/2025',
        'Fall 2025/2026'
    ];

    const departments = [
        'Computer Science',
        'Mathematics',
        'Physics',
        'Chemistry',
        'Biology',
        'Engineering'
    ];

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/courses', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch courses');
            }

            const data = await response.json();
            console.log("Received courses:", data);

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

            console.log("Transformed courses:", transformedCourses);
            setCourses(transformedCourses || []);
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

    const handleOpenDialog = (course = null) => {
        if (course) {
            setEditingCourse(course);
            setFormData({
                courseCode: course.courseCode || '',
                courseName: course.courseName || '',
                department: course.department || '',
                credits: course.credits ? course.credits.toString() : '',
                description: course.description || '',
                semester: course.semester || '',
                capacity: course.capacity ? course.capacity.toString() : '',
                prerequisites: course.prerequisites || '',
                instructor: course.instructor || '',
                schedule: course.schedule || '',
                room: course.room || ''
            });
        } else {
            setEditingCourse(null);
            setFormData({
                courseCode: '',
                courseName: '',
                department: '',
                credits: '',
                description: '',
                semester: '',
                capacity: '',
                prerequisites: '',
                instructor: '',
                schedule: '',
                room: ''
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingCourse(null);
        setFormData({
            courseCode: '',
            courseName: '',
            department: '',
            credits: '',
            description: '',
            semester: '',
            capacity: '',
            prerequisites: '',
            instructor: '',
            schedule: '',
            room: ''
        });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
    
        try {
            const formattedData = {
                ...formData,
                
                capacity: parseInt(formData.capacity, 10)
            };
    
            const url = editingCourse
                ? `http://localhost:3000/api/courses/${editingCourse.courseId}`
                : 'http://localhost:3000/api/add-course';
    
            const response = await fetch(url, {
                method: editingCourse ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formattedData)
            });
    
            const responseData = await response.json();
    
            if (!response.ok) {
                const errorMessage = responseData.error || responseData.message || 'Unknown error occurred';
                throw new Error(errorMessage);
            }
    
            await fetchCourses();
            handleCloseDialog();
            
            Swal.fire({
                icon: 'success',
                title: editingCourse ? 'Course Updated!' : 'Course Added!',
                text: editingCourse ? 'The course has been updated successfully.' : 'The course has been added successfully.',
                timer: 2000,
                showConfirmButton: false
            });
        } catch (err) {
            console.error('Submit error:', err.message);
            handleCloseDialog(); // Close dialog first
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: err.message,
                confirmButtonText: 'OK'
            });
        } finally {
            setLoading(false);
        }
    };


    const handleDelete = async (courseId) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
            reverseButtons: true,
            focusCancel: true
        });

        if (result.isConfirmed) {
            setLoading(true);
            try {
                const response = await fetch(`http://localhost:3000/api/courses/${courseId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to delete course');
                }

                await fetchCourses();
                Swal.fire(
                    'Deleted!',
                    'Course has been deleted successfully.',
                    'success'
                );
            } catch (err) {
                console.error('Error deleting course:', err);
                setError(err.message);
                Swal.fire(
                    'Error!',
                    err.message,
                    'error'
                );
            } finally {
                setLoading(false);
            }
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const filteredCourses = courses.filter(course => 
        course.courseCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.courseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.department?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const currentCourses = filteredCourses.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    if (loading && !openDialog) {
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
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h4" component="h1" sx={{ 
                        fontWeight: 600,
                        color: theme.palette.primary.main 
                    }}>
                        Manage Courses
                    </Typography>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenDialog()}
                        sx={{ 
                            borderRadius: 2,
                            textTransform: 'none',
                            px: 3
                        }}
                    >
                        Add New Course
                    </Button>
                </Box>

                <Divider sx={{ my: 2 }} />

                {error && (
                    <Alert severity="error" sx={{ mb: 2, borderRadius: 1 }}>
                        {error}
                    </Alert>
                )}

                <Box sx={{ mb: 3 }}>
                    <TextField
                        fullWidth
                        variant="outlined"
                        placeholder="Search courses by code, name, or department..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                            sx: { borderRadius: 2 }
                        }}
                        sx={{ backgroundColor: 'background.paper' }}
                    />
                </Box>

                <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 2 }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: theme.palette.primary.light }}>
                                <TableCell sx={{ 
                                    fontWeight: 600, 
                                    color: theme.palette.primary.contrastText,
                                    fontSize: '0.875rem'
                                }}>Course Code</TableCell>
                                <TableCell sx={{ 
                                    fontWeight: 600, 
                                    color: theme.palette.primary.contrastText,
                                    fontSize: '0.875rem'
                                }}>Course Name</TableCell>
                                <TableCell sx={{ 
                                    fontWeight: 600, 
                                    color: theme.palette.primary.contrastText,
                                    fontSize: '0.875rem'
                                }}>Department</TableCell>
                                <TableCell sx={{ 
                                    fontWeight: 600, 
                                    color: theme.palette.primary.contrastText,
                                    fontSize: '0.875rem'
                                }}>Semester</TableCell>
                                <TableCell sx={{ 
                                    fontWeight: 600, 
                                    color: theme.palette.primary.contrastText,
                                    fontSize: '0.875rem'
                                }}>Credits</TableCell>
                                <TableCell sx={{ 
                                    fontWeight: 600, 
                                    color: theme.palette.primary.contrastText,
                                    fontSize: '0.875rem'
                                }}>Capacity</TableCell>
                                <TableCell sx={{ 
                                    fontWeight: 600, 
                                    color: theme.palette.primary.contrastText,
                                    fontSize: '0.875rem'
                                }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {currentCourses.map((course, index) => (
                                <TableRow 
                                    key={course.courseId || 'temp-key'}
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
                                    }}>{course.courseCode || ''}</TableCell>
                                    <TableCell sx={{ 
                                        fontSize: '0.875rem',
                                        color: theme.palette.text.secondary,
                                        fontWeight: 500
                                    }}>{course.courseName || ''}</TableCell>
                                    <TableCell sx={{ 
                                        fontSize: '0.875rem',
                                        color: theme.palette.text.secondary
                                    }}>{course.department || ''}</TableCell>
                                    <TableCell sx={{ 
                                        fontSize: '0.875rem',
                                        color: theme.palette.text.secondary
                                    }}>{course.semester || ''}</TableCell>
                                    <TableCell sx={{ 
                                        fontSize: '0.875rem',
                                        color: theme.palette.text.secondary
                                    }}>{course.credits || ''}</TableCell>
                                    <TableCell sx={{ 
                                        fontSize: '0.875rem',
                                        color: theme.palette.text.secondary
                                    }}>{course.capacity || ''}</TableCell>
                                    <TableCell>
                                        <IconButton
                                            size="small"
                                            onClick={() => handleOpenDialog(course)}
                                            sx={{ 
                                                mr: 1,
                                                color: theme.palette.primary.main,
                                                '&:hover': {
                                                    backgroundColor: theme.palette.primary.light,
                                                    color: theme.palette.primary.contrastText
                                                }
                                            }}
                                        >
                                            <EditIcon fontSize="small" />
                                        </IconButton>
                                        <IconButton
                                            size="small"
                                            onClick={() => handleDelete(course.courseId)}
                                            sx={{ 
                                                color: theme.palette.error.main,
                                                '&:hover': {
                                                    backgroundColor: theme.palette.error.light,
                                                    color: theme.palette.error.contrastText
                                                }
                                            }}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {(!Array.isArray(currentCourses) || currentCourses.length === 0) && (
                                <TableRow>
                                    <TableCell 
                                        colSpan={7} 
                                        align="center" 
                                        sx={{ 
                                            py: 8,
                                            fontSize: '0.875rem',
                                            color: theme.palette.text.secondary
                                        }}
                                    >
                                        <Typography 
                                            variant="subtitle1" 
                                            sx={{ 
                                                color: theme.palette.text.secondary,
                                                fontSize: '0.875rem'
                                            }}
                                        >
                                            No courses available
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    component="div"
                    count={filteredCourses.length}
                    page={page}
                    onPageChange={handleChangePage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    sx={{ 
                        borderTop: `1px solid ${theme.palette.divider}`,
                        mt: 2,
                        '.MuiTablePagination-select': {
                            fontSize: '0.875rem'
                        },
                        '.MuiTablePagination-displayedRows': {
                            fontSize: '0.875rem'
                        }
                    }}
                />
            </Paper>

            <Dialog 
                open={openDialog} 
                onClose={handleCloseDialog} 
                maxWidth="md" 
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 2 }
                }}
            >
                <DialogTitle sx={{ 
                    pb: 1,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    color: theme.palette.primary.main
                }}>
                    {editingCourse ? 'Edit Course' : 'Add New Course'}
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <Box component="form" noValidate sx={{ mt: 2 }}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    name="courseCode"
                                    label="Course Code"
                                    fullWidth
                                    required
                                    value={formData.courseCode}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    name="courseName"
                                    label="Course Name"
                                    fullWidth
                                    required
                                    value={formData.courseName}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    name="department"
                                    label="Department"
                                    fullWidth
                                    required
                                    value={formData.department}
                                    onChange={handleInputChange}
                                >
                                    {departments.map((dept) => (
                                        <MenuItem key={dept} value={dept}>
                                            {dept}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    name="semester"
                                    label="Semester"
                                    fullWidth
                                    required
                                    value={formData.semester}
                                    onChange={handleInputChange}
                                >
                                    {semesters.map((sem) => (
                                        <MenuItem key={sem} value={sem}>
                                            {sem}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    name="credits"
                                   label="Credits (e.g., 3+0)"
                                   
                                    fullWidth
                                    required
                                    value={formData.credits}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    name="capacity"
                                    label="Capacity"
                                    type="number"
                                    fullWidth
                                    required
                                    value={formData.capacity}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    name="description"
                                    label="Description"
                                    multiline
                                    rows={3}
                                    fullWidth
                                    required
                                    value={formData.description}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    name="prerequisites"
                                    label="Prerequisites (comma-separated)"
                                    fullWidth
                                    value={formData.prerequisites}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    name="instructor"
                                    label="Instructor"
                                    fullWidth
                                    required
                                    value={formData.instructor}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    name="schedule"
                                    label="Schedule (e.g., MW 10:00 - 11:15)"
                                    fullWidth
                                    required
                                    value={formData.schedule}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    name="room"
                                    label="Room"
                                    fullWidth
                                    required
                                    value={formData.room}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
                    <Button 
                        onClick={handleCloseDialog}
                        sx={{ 
                            textTransform: 'none',
                            borderRadius: 2
                        }}
                    >
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleSubmit} 
                        variant="contained" 
                        disabled={loading}
                        sx={{ 
                            textTransform: 'none',
                            borderRadius: 2,
                            px: 3
                        }}
                    >
                        {loading ? <CircularProgress size={24} /> : (editingCourse ? 'Update' : 'Create')}
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ManageCourses;
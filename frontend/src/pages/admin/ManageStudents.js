import React, { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Box,
    Button,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    CircularProgress,
    TablePagination,
    Chip,
    TextField
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import StudentDialog from '../../components/StudentDialog';
import Swal from 'sweetalert2';

const ManageStudents = () => {
    const { token } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchStudents = async () => {
        try {
            console.log('Token:', token);
            if (!token) {
                console.error('No token available');
                Swal.fire({
                    icon: 'error',
                    title: 'Authentication Error',
                    text: 'Please log in to view students'
                });
                setLoading(false);
                return;
            }

            const response = await fetch('http://localhost:5001/api/students', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Error response:', errorData);
                throw new Error(errorData.message || 'Failed to fetch students');
            }

            const data = await response.json();
            console.log('Fetched students:', data);

            if (data.status === 'success' && Array.isArray(data.data)) {
                console.log('Setting students from data.data:', data.data);
                setStudents(data.data);
            } else if (Array.isArray(data)) {
                console.log('Setting students from flat array:', data);
                setStudents(data);
            } else {
                console.error('Invalid response format:', data);
                setStudents([]);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Invalid data format from server'
                });
            }
        } catch (error) {
            console.error('Error fetching students:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message || 'Failed to fetch students'
            });
            setStudents([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        console.log('Token in useEffect:', token);
        if (token) {
            fetchStudents();
        }
    }, [token]);

    const handleAddStudent = () => {
        setSelectedStudent(null);
        setOpenDialog(true);
    };

    const handleEditStudent = (student) => {
        console.log('Editing student:', student);
        setSelectedStudent(student);
        setOpenDialog(true);
    };

    const handleDeleteStudent = async (studentId) => {
        try {
            const result = await Swal.fire({
                title: 'Are you sure?',
                text: "You won't be able to revert this!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Yes, delete it!'
            });

            if (result.isConfirmed) {
                const response = await fetch(`http://localhost:5001/api/students/${studentId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to delete student');
                }

                Swal.fire({
                    icon: 'success',
                    title: 'Student deleted successfully',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    customClass: { popup: 'custom-toast' }
                });

                fetchStudents();
            }
        } catch (error) {
            console.error('Error deleting student:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message || 'Failed to delete student'
            });
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedStudent(null);
    };

    const handleSaveSuccess = () => {
        handleCloseDialog();
        fetchStudents();
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const filteredStudents = students.filter(student =>
        student.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.major?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.semester?.toLowerCase().includes(searchTerm.toLowerCase())  // Added Semester to search
    );

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" component="h1">
                    Manage Students
                </Typography>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleAddStudent}
                >
                    Add Student
                </Button>
            </Box>

            <TextField
                fullWidth
                variant="outlined"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ mb: 3 }}
            />

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Department</TableCell>
                            <TableCell>Major</TableCell>
                            <TableCell>Semester</TableCell>  {/* Added Semester */}
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredStudents
                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            .map((student) => (
                                <TableRow key={student.studentId}>
                                    <TableCell>{`${student.firstName} ${student.lastName}`}</TableCell>
                                    <TableCell>{student.email}</TableCell>
                                    <TableCell>{student.department}</TableCell>
                                    <TableCell>{student.major}</TableCell>
                                    <TableCell>{student.semester || 'N/A'}</TableCell>  {/* Added Semester */}
                                    <TableCell>
                                        <Chip
                                            label={student.status}
                                            color={student.status === 'Active' ? 'success' : 'error'}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleEditStudent(student)}
                                        >
                                            <EditIcon />
                                        </IconButton>
                                        <IconButton
                                            color="error"
                                            onClick={() => handleDeleteStudent(student.studentId)}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <TablePagination
                component="div"
                count={filteredStudents.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25]}
            />

            <StudentDialog
                open={openDialog}
                onClose={handleCloseDialog}
                student={selectedStudent}
                onSave={handleSaveSuccess}
            />
        </Container>
    );
};

export default ManageStudents;
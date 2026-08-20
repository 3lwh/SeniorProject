import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Grid,
    MenuItem,
    FormControl,
    InputLabel,
    Select
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import Swal from 'sweetalert2';

const StudentDialog = ({ open, onClose, student, onSave }) => {
    const { token } = useAuth();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        department: '',
        major: '',
        enrollmentDate: new Date().toISOString().split('T')[0],
        status: 'Active',
        semester: ''  // Added Semester
    });

    useEffect(() => {
        if (student) {
            let enrollmentDate = new Date().toISOString().split('T')[0];
            if (student.enrollmentDate) {
                const date = new Date(student.enrollmentDate);
                if (!isNaN(date.getTime())) {
                    enrollmentDate = date.toISOString().split('T')[0];
                } else {
                    console.warn('Invalid enrollmentDate:', student.enrollmentDate);
                }
            }

            setFormData({
                firstName: student.firstName || '',
                lastName: student.lastName || '',
                email: student.email || '',
                phoneNumber: student.phoneNumber || '',
                department: student.department || '',
                major: student.major || '',
                enrollmentDate: enrollmentDate,
                status: student.status || 'Active',
                semester: student.semester || ''  // Added Semester
            });
        } else {
            setFormData({
                firstName: '',
                lastName: '',
                email: '',
                phoneNumber: '',
                department: '',
                major: '',
                enrollmentDate: new Date().toISOString().split('T')[0],
                status: 'Active',
                semester: ''  // Added Semester
            });
        }
    }, [student]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async () => {
        try {
            const url = student
                ? `http://localhost:5001/api/students/${student.studentId}`
                : 'http://localhost:5001/api/students';

            const method = student ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to save student');
            }

            Swal.fire({
                icon: 'success',
                title: `Student ${student ? 'updated' : 'added'} successfully`,
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
                customClass: { popup: 'custom-toast' }
            });

            onClose();
            onSave();
        } catch (error) {
            console.error('Error:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message
            });
        }
    };

    return (
        <Dialog open={open} onClose={() => onClose()} maxWidth="md" fullWidth>
            <DialogTitle>
                {student ? 'Edit Student' : 'Add New Student'}
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="firstName"
                            label="First Name"
                            value={formData.firstName}
                            onChange={handleChange}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="lastName"
                            label="Last Name"
                            value={formData.lastName}
                            onChange={handleChange}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="email"
                            label="Email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="phoneNumber"
                            label="Phone Number"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            fullWidth
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="department"
                            label="Department"
                            value={formData.department}
                            onChange={handleChange}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="major"
                            label="Major"
                            value={formData.major}
                            onChange={handleChange}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            name="enrollmentDate"
                            label="Enrollment Date"
                            type="date"
                            value={formData.enrollmentDate}
                            onChange={handleChange}
                            fullWidth
                            required
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                label="Status"
                            >
                                <MenuItem value="Active">Active</MenuItem>
                                <MenuItem value="Inactive">Inactive</MenuItem>
                                <MenuItem value="Graduated">Graduated</MenuItem>
                                <MenuItem value="On Leave">On Leave</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth>
                            <InputLabel>Semester</InputLabel>
                            <Select
                                name="semester"
                                value={formData.semester}
                                onChange={handleChange}
                                label="Semester"
                            >
                                <MenuItem value="">None</MenuItem>
                                <MenuItem value="Fall 2024">Fall 2024</MenuItem>
                                <MenuItem value="Spring 2025">Spring 2025</MenuItem>
                                <MenuItem value="Summer 2025">Summer 2025</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => onClose()}>Cancel</Button>
                <Button 
                    onClick={handleSubmit} 
                    variant="contained" 
                    color="primary"
                >
                    {student ? 'Update' : 'Add'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default StudentDialog;
import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Alert,
    Box,
    Chip,
    Button
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../config';

const CourseDetails = ({ open, onClose, courseId, courseName }) => {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { token } = useAuth();

    useEffect(() => {
        if (courseId) {
            fetchCourseDetails();
        }
    }, [courseId]);

    const fetchCourseDetails = async () => {
        try {
            const response = await fetch(api(`/courses/${courseId}`), {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch course details');
            }

            const json = await response.json();
            const payload = json.data || json;
            // API returns { course, sections, prerequisites }; flatten for the view
            setDetails(payload.course
                ? { ...payload.course, Sections: payload.sections || [], Prerequisites: payload.prerequisites || [] }
                : payload);
            setLoading(false);
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    const formatTime = (time) => {
        return new Date(`2000-01-01T${time}`).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                {courseName}
            </DialogTitle>
            <DialogContent>
                {loading ? (
                    <Box display="flex" justifyContent="center" p={3}>
                        <CircularProgress />
                    </Box>
                ) : error ? (
                    <Alert severity="error">{error}</Alert>
                ) : details ? (
                    <>
                        <Box mb={3}>
                            <Typography variant="h6" gutterBottom>
                                Course Information
                            </Typography>
                            <Typography variant="body1">
                                {details.Description}
                            </Typography>
                            <Typography variant="body2" color="textSecondary" mt={1}>
                                Credits: {details.Credits}
                            </Typography>
                            {details.Prerequisites?.length > 0 && (
                                <Box mt={2}>
                                    <Typography variant="subtitle2">
                                        Prerequisites:
                                    </Typography>
                                    <Box display="flex" gap={1} mt={1}>
                                        {details.Prerequisites.map(prereq => (
                                            <Chip 
                                                key={prereq.CourseID}
                                                label={prereq.CourseCode}
                                                size="small"
                                            />
                                        ))}
                                    </Box>
                                </Box>
                            )}
                        </Box>

                        <Typography variant="h6" gutterBottom>
                            Available Sections
                        </Typography>
                        <TableContainer component={Paper} variant="outlined">
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Section</TableCell>
                                        <TableCell>Professor</TableCell>
                                        <TableCell>Schedule</TableCell>
                                        <TableCell>Room</TableCell>
                                        <TableCell>Availability</TableCell>
                                        <TableCell>Action</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {details.Sections?.map((section) => (
                                        <TableRow key={section.SectionID}>
                                            <TableCell>{section.SectionNumber}</TableCell>
                                            <TableCell>{section.Professor}</TableCell>
                                            <TableCell>
                                                {section.DaysOfWeek} {formatTime(section.StartTime)} - {formatTime(section.EndTime)}
                                            </TableCell>
                                            <TableCell>{section.RoomNumber}</TableCell>
                                            <TableCell>
                                                {section.EnrolledCount}/{section.Capacity}
                                            </TableCell>
                                            <TableCell>
                                                <Button 
                                                    variant="contained" 
                                                    size="small"
                                                    disabled={section.EnrolledCount >= section.Capacity}
                                                >
                                                    Select
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </>
                ) : null}
            </DialogContent>
        </Dialog>
    );
};

export default CourseDetails; 
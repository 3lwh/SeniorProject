import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  HourglassTop as HourglassIcon,
  School as SchoolIcon,
  Event as EventIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { api, unwrapList } from '../config';

// "3+2" -> 3 lecture credits (lab hours are not credit hours)
const creditHours = (credits) => parseInt(String(credits || '0').split('+')[0], 10) || 0;

const StatCard = ({ icon, label, value, color }) => (
  <Card variant="outlined" sx={{ height: '100%' }}>
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ color, display: 'flex' }}>{icon}</Box>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 600, lineHeight: 1 }}>{value}</Typography>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
      </Box>
    </CardContent>
  </Card>
);

function Dashboard() {
  const { user, token } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.bannerId) return;
    fetch(api(`/student-registrations?studentId=${encodeURIComponent(user.bannerId)}`), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Could not load registrations (${res.status})`);
        return res.json();
      })
      .then((json) => setRegistrations(unwrapList(json)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user, token]);

  const confirmed = useMemo(() => registrations.filter((r) => r.registrationStatus === 'Confirmed'), [registrations]);
  const waitlisted = useMemo(() => registrations.filter((r) => r.registrationStatus === 'Waitlisted'), [registrations]);
  const totalCredits = confirmed.reduce((sum, r) => sum + creditHours(r.credits), 0);
  const nextDropDeadline = registrations
    .map((r) => r.droptill)
    .filter(Boolean)
    .sort()[0];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Here is your registration summary for this semester.
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<CheckCircleIcon fontSize="large" />} label="Confirmed courses" value={confirmed.length} color="success.main" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<HourglassIcon fontSize="large" />} label="Waitlisted" value={waitlisted.length} color="warning.main" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard icon={<SchoolIcon fontSize="large" />} label="Credit hours" value={totalCredits} color="primary.main" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              icon={<EventIcon fontSize="large" />}
              label="Drop deadline"
              value={nextDropDeadline ? new Date(nextDropDeadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—'}
              color="error.main"
            />
          </Grid>

          <Grid item xs={12} md={7}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>My schedule</Typography>
              {registrations.length === 0 ? (
                <Typography color="text.secondary">
                  You have no registrations yet. Courses are assigned automatically when the registrar runs registration.
                </Typography>
              ) : (
                <List disablePadding>
                  {registrations.map((r, i) => (
                    <React.Fragment key={`${r.courseId}-${i}`}>
                      {i > 0 && <Divider component="li" />}
                      <ListItem
                        secondaryAction={
                          <Chip
                            size="small"
                            label={r.registrationStatus}
                            color={r.registrationStatus === 'Confirmed' ? 'success' : 'warning'}
                            variant={r.registrationStatus === 'Confirmed' ? 'filled' : 'outlined'}
                          />
                        }
                      >
                        <ListItemText
                          primary={`${r.courseCode} — ${r.courseName}`}
                          secondary={`${r.schedule} · ${r.room} · ${r.instructor}`}
                        />
                      </ListItem>
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Paper>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>How registration works</Typography>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Automatic matching"
                    secondary="Active students are matched to the courses offered for their department and semester."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Capacity-aware"
                    secondary="Seats are confirmed in order until a section is full; later requests join the waitlist."
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Drop window"
                    secondary="Courses can be dropped from Registration Status until the drop deadline."
                  />
                </ListItem>
              </List>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}

export default Dashboard;

import React from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  School as SchoolIcon,
  Assignment as AssignmentIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';

function Dashboard() {
  // TODO: Replace with actual data from API
  const mockData = {
    registeredCourses: [
      { code: 'CS101', name: 'Introduction to Programming', section: '01' },
      { code: 'MATH101', name: 'Calculus I', section: '02' },
    ],
    waitlistedCourses: [
      { code: 'PHY101', name: 'Physics I', section: '01' },
    ],
    upcomingDeadlines: [
      { date: '2024-02-15', description: 'Last day to drop courses' },
      { date: '2024-02-20', description: 'Last day to add courses' },
    ],
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Welcome to PMU Course Registration
      </Typography>
      
      <Grid container spacing={3}>
        {/* Registration Status */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Registration Status
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="Successfully Registered"
                  secondary={`${mockData.registeredCourses.length} courses`}
                />
                <CheckCircleIcon color="success" />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Waitlisted"
                  secondary={`${mockData.waitlistedCourses.length} courses`}
                />
                <WarningIcon color="warning" />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Upcoming Deadlines */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Upcoming Deadlines
            </Typography>
            <List>
              {mockData.upcomingDeadlines.map((deadline, index) => (
                <React.Fragment key={index}>
                  <ListItem>
                    <ListItemText
                      primary={deadline.description}
                      secondary={deadline.date}
                    />
                  </ListItem>
                  {index < mockData.upcomingDeadlines.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Registered Courses */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SchoolIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Registered Courses</Typography>
              </Box>
              <List>
                {mockData.registeredCourses.map((course, index) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemText
                        primary={course.name}
                        secondary={`${course.code} - Section ${course.section}`}
                      />
                    </ListItem>
                    {index < mockData.registeredCourses.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Waitlisted Courses */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AssignmentIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Waitlisted Courses</Typography>
              </Box>
              <List>
                {mockData.waitlistedCourses.map((course, index) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemText
                        primary={course.name}
                        secondary={`${course.code} - Section ${course.section}`}
                      />
                    </ListItem>
                    {index < mockData.waitlistedCourses.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Dashboard; 
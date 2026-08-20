-- Get All Courses
CREATE PROCEDURE sp_GetAllCourses
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        c.CourseID,
        c.CourseCode,
        c.CourseName,
        c.Description,
        c.Credits,
        c.Department,
        c.IsActive
    FROM Courses c
    WHERE c.IsActive = 1
    ORDER BY c.Department, c.CourseCode;
END;
GO

-- Get Course Details with Sections
CREATE PROCEDURE sp_GetCourseDetails
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Get course details
    SELECT 
        c.CourseID,
        c.CourseCode,
        c.CourseName,
        c.Description,
        c.Credits,
        c.Department,
        c.IsActive
    FROM Courses c
    WHERE c.CourseID = @CourseID;
    
    -- Get course sections
    SELECT 
        s.SectionID,
        s.SectionNumber,
        s.Professor,
        s.RoomNumber,
        s.Capacity,
        s.EnrolledCount,
        s.Semester,
        s.Year,
        s.StartTime,
        s.EndTime,
        s.DaysOfWeek
    FROM Sections s
    WHERE s.CourseID = @CourseID AND s.IsActive = 1;
    
    -- Get prerequisites
    SELECT 
        c.CourseID,
        c.CourseCode,
        c.CourseName
    FROM Prerequisites p
    JOIN Courses c ON p.RequiredCourseID = c.CourseID
    WHERE p.CourseID = @CourseID;
END;
GO

-- Get Available Sections
CREATE PROCEDURE sp_GetAvailableSections
    @CourseID INT,
    @Semester VARCHAR(20),
    @Year INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        s.SectionID,
        s.SectionNumber,
        s.Professor,
        s.RoomNumber,
        s.Capacity,
        s.EnrolledCount,
        (s.Capacity - s.EnrolledCount) as AvailableSeats,
        s.StartTime,
        s.EndTime,
        s.DaysOfWeek
    FROM Sections s
    WHERE s.CourseID = @CourseID 
    AND s.Semester = @Semester 
    AND s.Year = @Year
    AND s.IsActive = 1
    AND s.EnrolledCount < s.Capacity;
END;
GO 
-- First, drop any foreign key constraints referencing the Courses table
DECLARE @SQL NVARCHAR(MAX) = '';
SELECT @SQL = @SQL + 'ALTER TABLE ' + QUOTENAME(OBJECT_SCHEMA_NAME(parent_object_id)) + '.' + QUOTENAME(OBJECT_NAME(parent_object_id)) + 
    ' DROP CONSTRAINT ' + QUOTENAME(name) + ';' + CHAR(13)
FROM sys.foreign_keys
WHERE referenced_object_id = OBJECT_ID('dbo.Courses');

IF @SQL > ''
    EXEC sp_executesql @SQL;

-- Now drop the Courses table if it exists
IF OBJECT_ID('dbo.Courses', 'U') IS NOT NULL
    DROP TABLE dbo.Courses;
GO

-- Create new courses table with all required fields
CREATE TABLE dbo.Courses (
    CourseID INT IDENTITY(1,1) PRIMARY KEY,
    CourseCode NVARCHAR(10) NOT NULL UNIQUE,
    CourseName NVARCHAR(100) NOT NULL,
    Department NVARCHAR(50) NOT NULL,
    Semester NVARCHAR(20) NOT NULL,
    Credits INT NOT NULL,
    Capacity INT NOT NULL,
    Description NVARCHAR(MAX),
    Prerequisites NVARCHAR(200),
    Instructor NVARCHAR(100) NOT NULL,
    Schedule NVARCHAR(50) NOT NULL,
    Room NVARCHAR(20) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);
GO

-- Create stored procedure for adding a new course
CREATE OR ALTER PROCEDURE dbo.AddCourse
    @CourseCode NVARCHAR(10),
    @CourseName NVARCHAR(100),
    @Department NVARCHAR(50),
    @Semester NVARCHAR(20),
    @Credits INT,
    @Capacity INT,
    @Description NVARCHAR(MAX),
    @Prerequisites NVARCHAR(200),
    @Instructor NVARCHAR(100),
    @Schedule NVARCHAR(50),
    @Room NVARCHAR(20)
AS
BEGIN
    INSERT INTO dbo.Courses (
        CourseCode, CourseName, Department, Semester, Credits,
        Capacity, Description, Prerequisites, Instructor, Schedule, Room
    )
    VALUES (
        @CourseCode, @CourseName, @Department, @Semester, @Credits,
        @Capacity, @Description, @Prerequisites, @Instructor, @Schedule, @Room
    );
    
    SELECT SCOPE_IDENTITY() AS CourseID;
END;
GO

-- Create stored procedure for getting all courses
CREATE OR ALTER PROCEDURE dbo.GetAllCourses
AS
BEGIN
    SELECT * FROM dbo.Courses ORDER BY CourseCode;
END;
GO

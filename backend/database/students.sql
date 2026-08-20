-- Create Students Table
CREATE TABLE Students (
    StudentID INT PRIMARY KEY IDENTITY(1,1),
    FirstName NVARCHAR(50) NOT NULL,
    LastName NVARCHAR(50) NOT NULL,
    Email NVARCHAR(100) UNIQUE NOT NULL,
    PhoneNumber NVARCHAR(20),
    Department NVARCHAR(50) NOT NULL,
    Major NVARCHAR(50) NOT NULL,
    EnrollmentDate DATE NOT NULL,
    Status NVARCHAR(20) DEFAULT 'Active' CHECK (Status IN ('Active', 'Inactive', 'Graduated', 'On Leave')),
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);

-- Create Index on Email
CREATE INDEX IX_Students_Email ON Students(Email);

-- Stored Procedure: Add New Student
CREATE OR ALTER PROCEDURE sp_AddStudent
    @FirstName NVARCHAR(50),
    @LastName NVARCHAR(50),
    @Email NVARCHAR(100),
    @PhoneNumber NVARCHAR(20),
    @Department NVARCHAR(50),
    @Major NVARCHAR(50),
    @EnrollmentDate DATE,
    @Status NVARCHAR(20) = 'Active'
AS
BEGIN
    SET NOCOUNT ON;
    
    IF EXISTS (SELECT 1 FROM Students WHERE Email = @Email)
    BEGIN
        RAISERROR('A student with this email already exists.', 16, 1);
        RETURN;
    END

    INSERT INTO Students (FirstName, LastName, Email, PhoneNumber, Department, Major, EnrollmentDate, Status)
    VALUES (@FirstName, @LastName, @Email, @PhoneNumber, @Department, @Major, @EnrollmentDate, @Status);

    SELECT SCOPE_IDENTITY() AS StudentID;
END;

-- Stored Procedure: Update Student
CREATE OR ALTER PROCEDURE sp_UpdateStudent
    @StudentID INT,
    @FirstName NVARCHAR(50),
    @LastName NVARCHAR(50),
    @Email NVARCHAR(100),
    @PhoneNumber NVARCHAR(20),
    @Department NVARCHAR(50),
    @Major NVARCHAR(50),
    @EnrollmentDate DATE,
    @Status NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM Students WHERE StudentID = @StudentID)
    BEGIN
        RAISERROR('Student not found.', 16, 1);
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM Students WHERE Email = @Email AND StudentID != @StudentID)
    BEGIN
        RAISERROR('A student with this email already exists.', 16, 1);
        RETURN;
    END

    UPDATE Students
    SET FirstName = @FirstName,
        LastName = @LastName,
        Email = @Email,
        PhoneNumber = @PhoneNumber,
        Department = @Department,
        Major = @Major,
        EnrollmentDate = @EnrollmentDate,
        Status = @Status,
        UpdatedAt = GETDATE()
    WHERE StudentID = @StudentID;

    SELECT @StudentID AS StudentID;
END;

-- Stored Procedure: Delete Student
CREATE OR ALTER PROCEDURE sp_DeleteStudent
    @StudentID INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM Students WHERE StudentID = @StudentID)
    BEGIN
        RAISERROR('Student not found.', 16, 1);
        RETURN;
    END

    -- Check if student has any course registrations
    IF EXISTS (SELECT 1 FROM CourseRegistrations WHERE StudentID = @StudentID)
    BEGIN
        RAISERROR('Cannot delete student with existing course registrations.', 16, 1);
        RETURN;
    END

    DELETE FROM Students WHERE StudentID = @StudentID;
END;

-- Stored Procedure: Get All Students
CREATE OR ALTER PROCEDURE sp_GetAllStudents
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        StudentID,
        FirstName,
        LastName,
        Email,
        PhoneNumber,
        Department,
        Major,
        EnrollmentDate,
        Status,
        CreatedAt,
        UpdatedAt
    FROM Students
    ORDER BY LastName, FirstName;
END;

-- Stored Procedure: Get Student by ID
CREATE OR ALTER PROCEDURE sp_GetStudentByID
    @StudentID INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        StudentID,
        FirstName,
        LastName,
        Email,
        PhoneNumber,
        Department,
        Major,
        EnrollmentDate,
        Status,
        CreatedAt,
        UpdatedAt
    FROM Students
    WHERE StudentID = @StudentID;
END; 
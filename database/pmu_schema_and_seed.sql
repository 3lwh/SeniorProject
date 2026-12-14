
/****** Object:  Database [PMU]    Script Date: 4/14/2025 9:35:38 PM ******/
IF NOT EXISTS (
    SELECT 1
    FROM sys.databases
    WHERE name = 'PMU'
)
BEGIN
    CREATE DATABASE [PMU];
END
GO

USE [PMU];
GO

ALTER DATABASE [PMU] SET COMPATIBILITY_LEVEL = 150;
GO

IF (1 = FULLTEXTSERVICEPROPERTY('IsFullTextInstalled'))
BEGIN
    EXEC [PMU].[dbo].[sp_fulltext_database] @action = 'enable';
END
GO


ALTER DATABASE [PMU] SET COMPATIBILITY_LEVEL = 150
GO
IF (1 = FULLTEXTSERVICEPROPERTY('IsFullTextInstalled'))
begin
EXEC [PMU].[dbo].[sp_fulltext_database] @action = 'enable'
end
GO
--ALTER DATABASE [PMU] SET ANSI_NULL_DEFAULT OFF 
--GO
--ALTER DATABASE [PMU] SET ANSI_NULLS OFF 
--GO
--ALTER DATABASE [PMU] SET ANSI_PADDING OFF 
--GO
--ALTER DATABASE [PMU] SET ANSI_WARNINGS OFF 
--GO
--ALTER DATABASE [PMU] SET ARITHABORT OFF 
--GO
--ALTER DATABASE [PMU] SET AUTO_CLOSE OFF 
--GO
--ALTER DATABASE [PMU] SET AUTO_SHRINK OFF 
--GO
--ALTER DATABASE [PMU] SET AUTO_UPDATE_STATISTICS ON 
--GO
--ALTER DATABASE [PMU] SET CURSOR_CLOSE_ON_COMMIT OFF 
--GO
--ALTER DATABASE [PMU] SET CURSOR_DEFAULT  GLOBAL 
--GO
--ALTER DATABASE [PMU] SET CONCAT_NULL_YIELDS_NULL OFF 
--GO
--ALTER DATABASE [PMU] SET NUMERIC_ROUNDABORT OFF 
--GO
--ALTER DATABASE [PMU] SET QUOTED_IDENTIFIER OFF 
--GO
--ALTER DATABASE [PMU] SET RECURSIVE_TRIGGERS OFF 
--GO
--ALTER DATABASE [PMU] SET  ENABLE_BROKER 
--GO
--ALTER DATABASE [PMU] SET AUTO_UPDATE_STATISTICS_ASYNC OFF 
--GO
--ALTER DATABASE [PMU] SET DATE_CORRELATION_OPTIMIZATION OFF 
--GO
--ALTER DATABASE [PMU] SET TRUSTWORTHY OFF 
--GO
--ALTER DATABASE [PMU] SET ALLOW_SNAPSHOT_ISOLATION OFF 
--GO
--ALTER DATABASE [PMU] SET PARAMETERIZATION SIMPLE 
--GO
--ALTER DATABASE [PMU] SET READ_COMMITTED_SNAPSHOT OFF 
--GO
--ALTER DATABASE [PMU] SET HONOR_BROKER_PRIORITY OFF 
--GO
--ALTER DATABASE [PMU] SET RECOVERY FULL 
--GO
--ALTER DATABASE [PMU] SET  MULTI_USER 
--GO
--ALTER DATABASE [PMU] SET PAGE_VERIFY CHECKSUM  
--GO
--ALTER DATABASE [PMU] SET DB_CHAINING OFF 
--GO
--ALTER DATABASE [PMU] SET FILESTREAM( NON_TRANSACTED_ACCESS = OFF ) 
--GO
--ALTER DATABASE [PMU] SET TARGET_RECOVERY_TIME = 60 SECONDS 
--GO
--ALTER DATABASE [PMU] SET DELAYED_DURABILITY = DISABLED 
--GO
--ALTER DATABASE [PMU] SET ACCELERATED_DATABASE_RECOVERY = OFF  
--GO
--EXEC sys.sp_db_vardecimal_storage_format N'PMU', N'ON'
--GO
--ALTER DATABASE [PMU] SET QUERY_STORE = ON
--GO
--ALTER DATABASE [PMU] SET QUERY_STORE (OPERATION_MODE = READ_WRITE, CLEANUP_POLICY = (STALE_QUERY_THRESHOLD_DAYS = 30), DATA_FLUSH_INTERVAL_SECONDS = 900, INTERVAL_LENGTH_MINUTES = 60, MAX_STORAGE_SIZE_MB = 1000, QUERY_CAPTURE_MODE = AUTO, SIZE_BASED_CLEANUP_MODE = AUTO, MAX_PLANS_PER_QUERY = 200, WAIT_STATS_CAPTURE_MODE = ON)
--GO
USE [PMU]
GO
/****** Object:  Table [dbo].[automatic_registration]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[automatic_registration](
	[RegistrationID] [int] IDENTITY(1,1) NOT NULL,
	[StudentID] [varchar](50) NOT NULL,
	[CourseID] [int] NOT NULL,
	[Status] [nvarchar](20) NOT NULL,
	[RegisteredAt] [datetime] NOT NULL,
	[droptill] [date] NOT NULL,
	[droppedat] [datetime] NULL,
PRIMARY KEY CLUSTERED 
(
	[RegistrationID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Courses]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Courses](
	[CourseID] [int] IDENTITY(1,1) NOT NULL,
	[CourseCode] [nvarchar](10) NOT NULL,
	[CourseName] [nvarchar](100) NOT NULL,
	[Department] [nvarchar](50) NOT NULL,
	[Semester] [nvarchar](20) NOT NULL,
	[Credits] [varchar](50) NULL,
	[Capacity] [int] NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Prerequisites] [nvarchar](200) NULL,
	[Instructor] [nvarchar](100) NOT NULL,
	[Schedule] [nvarchar](50) NOT NULL,
	[Room] [nvarchar](20) NOT NULL,
	[CreatedAt] [datetime] NULL,
	[UpdatedAt] [datetime] NULL,
PRIMARY KEY CLUSTERED 
(
	[CourseID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Login]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Login](
	[UserID] [int] IDENTITY(1,1) NOT NULL,
	[BannerID] [varchar](20) NOT NULL,
	[Password] [varchar](255) NOT NULL,
	[FirstName] [varchar](64) NULL,
	[LastName] [varchar](64) NULL,
	[Email] [varchar](120) NOT NULL,
	[CreatedAt] [datetime] NULL,
	[LastLogin] [datetime] NULL,
	[IsActive] [bit] NULL,
	[Role] [varchar](20) NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[UserID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Prerequisites]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Prerequisites](
	[PrerequisiteID] [int] IDENTITY(1,1) NOT NULL,
	[CourseID] [int] NULL,
	[RequiredCourseID] [int] NULL,
	[CreatedAt] [datetime] NULL,
PRIMARY KEY CLUSTERED 
(
	[PrerequisiteID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Sections]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Sections](
	[SectionID] [int] IDENTITY(1,1) NOT NULL,
	[CourseID] [int] NULL,
	[SectionNumber] [varchar](10) NOT NULL,
	[Professor] [varchar](100) NULL,
	[RoomNumber] [varchar](20) NULL,
	[Capacity] [int] NOT NULL,
	[EnrolledCount] [int] NULL,
	[Semester] [varchar](20) NULL,
	[Year] [int] NULL,
	[StartTime] [time](7) NULL,
	[EndTime] [time](7) NULL,
	[DaysOfWeek] [varchar](20) NULL,
	[IsActive] [bit] NULL,
	[CreatedAt] [datetime] NULL,
	[UpdatedAt] [datetime] NULL,
PRIMARY KEY CLUSTERED 
(
	[SectionID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Students]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Students](
	[FirstName] [nvarchar](50) NOT NULL,
	[LastName] [nvarchar](50) NOT NULL,
	[Email] [nvarchar](100) NOT NULL,
	[PhoneNumber] [nvarchar](20) NULL,
	[Department] [nvarchar](50) NOT NULL,
	[Major] [nvarchar](50) NOT NULL,
	[EnrollmentDate] [date] NOT NULL,
	[Status] [nvarchar](20) NULL,
	[CreatedAt] [datetime] NULL,
	[UpdatedAt] [datetime] NULL,
	[Semester] [nvarchar](50) NOT NULL,
	[StudentID] [varchar](50) NULL
) ON [PRIMARY]
GO
SET IDENTITY_INSERT [dbo].[automatic_registration] ON 

INSERT [dbo].[automatic_registration] ([RegistrationID], [StudentID], [CourseID], [Status], [RegisteredAt], [droptill], [droppedat]) VALUES (1, N'S478520', 2, N'Confirmed', CAST(N'2025-04-06T21:02:01.453' AS DateTime), CAST(N'2025-03-31' AS Date), NULL)
INSERT [dbo].[automatic_registration] ([RegistrationID], [StudentID], [CourseID], [Status], [RegisteredAt], [droptill], [droppedat]) VALUES (2, N'S636856', 3, N'Confirmed', CAST(N'2025-04-06T21:02:01.453' AS DateTime), CAST(N'2025-03-31' AS Date), NULL)
INSERT [dbo].[automatic_registration] ([RegistrationID], [StudentID], [CourseID], [Status], [RegisteredAt], [droptill], [droppedat]) VALUES (3, N'S735964', 4, N'Confirmed', CAST(N'2025-04-06T21:02:01.453' AS DateTime), CAST(N'2025-03-31' AS Date), NULL)
INSERT [dbo].[automatic_registration] ([RegistrationID], [StudentID], [CourseID], [Status], [RegisteredAt], [droptill], [droppedat]) VALUES (4, N'S636856', 5, N'Confirmed', CAST(N'2025-04-06T21:02:01.457' AS DateTime), CAST(N'2025-03-31' AS Date), NULL)
INSERT [dbo].[automatic_registration] ([RegistrationID], [StudentID], [CourseID], [Status], [RegisteredAt], [droptill], [droppedat]) VALUES (5, N'S894057', 10, N'Confirmed', CAST(N'2025-04-06T21:02:01.457' AS DateTime), CAST(N'2025-03-31' AS Date), NULL)
INSERT [dbo].[automatic_registration] ([RegistrationID], [StudentID], [CourseID], [Status], [RegisteredAt], [droptill], [droppedat]) VALUES (6, N'S234834', 12, N'Confirmed', CAST(N'2025-04-06T21:02:01.457' AS DateTime), CAST(N'2025-03-31' AS Date), NULL)
INSERT [dbo].[automatic_registration] ([RegistrationID], [StudentID], [CourseID], [Status], [RegisteredAt], [droptill], [droppedat]) VALUES (7, N'S894057', 45, N'Confirmed', CAST(N'2025-04-06T21:02:01.457' AS DateTime), CAST(N'2025-03-31' AS Date), NULL)
SET IDENTITY_INSERT [dbo].[automatic_registration] OFF
GO
SET IDENTITY_INSERT [dbo].[Courses] ON 

INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (1, N'ALIS211', N'Introduction to Islamic Culture', N'Arabic Language and Islamic Studies', N'Fall 2024', N'2+0', 30, N'Introduction to Islamic Culture', N'', N'Dr. Ahmed', N'MW 08:00 - 09:00', N'Room 104', CAST(N'2025-04-05T16:36:32.263' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (2, N'COMM131', N'Written Communication', N'Communication', N'Fall 2024', N'3+0', 30, N'Written Communication', N'', N'Prof. Brown', N'MW 09:30 - 10:30', N'Room 105', CAST(N'2025-04-05T16:36:32.280' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (3, N'UNIV171', N'Professional Development and Competencies', N'General Education', N'Fall 2024', N'2+0', 30, N'Professional Development and Competencies', N'', N'Dr. Carter', N'TTh 08:00 - 09:00', N'A102', CAST(N'2025-04-05T16:36:32.280' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (4, N'MATH141', N'Calculus I', N'Mathematics', N'Fall 2024', N'4+0', 30, N'Calculus I', N'', N'Prof. Davis', N'TTh 09:30 - 10:30', N'A102', CAST(N'2025-04-05T16:36:32.283' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (5, N'GEFT1411', N'Computer Science I', N'General Education', N'Fall 2024', N'3+2', 30, N'Computer Science I', N'', N'Dr. Evans', N'MW 11:00 - 12:00', N'A105', CAST(N'2025-04-05T16:36:32.283' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (6, N'PHED111', N'Active Living Lifestyle', N'Physical Education', N'Fall 2024', N'1+0', 30, N'Active Living Lifestyle', N'', N'Coach Wilson', N'TTh 11:00 - 12:00', N'A105', CAST(N'2025-04-05T16:36:32.283' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (7, N'ALIS212', N'The Islamic System in Islam', N'Arabic Language and Islamic Studies', N'Spring 2025', N'2+0', 30, N'The Islamic System in Islam', N'', N'Dr. Ahmed', N'MW 08:00 - 09:00', N'A106', CAST(N'2025-04-05T16:36:47.970' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (8, N'COMM1312', N'Writing and Research', N'Communication', N'Spring 2025', N'3+0', 30, N'Writing and Research', N'COMM 1311', N'Prof. Brown', N'MW 09:30 - 10:30', N'A106', CAST(N'2025-04-05T16:36:47.977' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (9, N'UNIV1712', N'Critical Thinking', N'General Education', N'Spring 2025', N'2+0', 30, N'Critical Thinking', N'', N'Dr. Carter', N'TTh 08:00 - 09:00', N'A102', CAST(N'2025-04-05T16:36:47.977' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (10, N'MATH1422', N'Calculus II', N'Mathematics', N'Spring 2025', N'4+0', 30, N'Calculus II', N'MATH 1421', N'Prof. Davis', N'TTh 09:30 - 10:30', N'A102', CAST(N'2025-04-05T16:36:47.977' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (11, N'GEFT1412', N'Computer Science II', N'General Education', N'Spring 2025', N'3+2', 30, N'Computer Science II', N'GEFT 1411', N'Dr. Evans', N'MW 11:00 - 12:00', N'Room 108', CAST(N'2025-04-05T16:36:47.980' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (12, N'PHYS1421', N'Physics for Engineers I', N'Physics', N'Spring 2025', N'3+2', 30, N'Physics for Engineers I', N'MATH 1422', N'Dr. Harris', N'TTh 11:00 - 12:00', N'Room 108', CAST(N'2025-04-05T16:36:47.980' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (13, N'ALIS2311', N'Linguistic Skills', N'Arabic Language and Islamic Studies', N'Fall 2023', N'2+0', 30, N'Linguistic Skills', N'', N'Dr. Ahmed', N'MW 08:00 - 09:00', N'Room 103', CAST(N'2025-04-05T16:36:57.213' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (14, N'UNIV1731', N'Leadership and Teamwork', N'General Education', N'Fall 2023', N'2+0', 30, N'Leadership and Teamwork', N'', N'Dr. Carter', N'MW 09:30 - 10:30', N'Room 103', CAST(N'2025-04-05T16:36:57.220' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (15, N'PHYS1422', N'Physics for Engineers II', N'Physics', N'Fall 2023', N'3+2', 30, N'Physics for Engineers II', N'MATH 1423', N'Dr. Harris', N'TTh 08:00 - 09:00', N'A102', CAST(N'2025-04-05T16:36:57.220' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (16, N'MATH1423', N'Calculus III', N'Mathematics', N'Fall 2023', N'3+0', 30, N'Calculus III', N'MATH 1422', N'Prof. Davis', N'TTh 09:30 - 10:30', N'A102', CAST(N'2025-04-05T16:36:57.220' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (18, N'COMM1311', N'Oral Communication', N'Communication', N'Fall 2023', N'3+0', 30, N'Oral Communication', N'', N'Prof. Brown', N'TTh 11:00 - 12:00', N'A102', CAST(N'2025-04-05T16:36:57.233' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (19, N'PHED1112', N'Health Behaviors and Management', N'Physical Education', N'Fall 2023', N'1+0', 30, N'Health Behaviors and Management', N'', N'Coach Wilson', N'MW 13:00 - 14:00', N'Room 103', CAST(N'2025-04-05T16:36:57.233' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (20, N'ALIS2312', N'The Biography of Prophet Muhammad', N'Arabic Language and Islamic Studies', N'Spring 2024', N'2+0', 30, N'The Biography of Prophet Muhammad', N'', N'Dr. Ahmed', N'MW 08:00 - 09:00', N'Room 107', CAST(N'2025-04-05T16:37:13.020' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (21, N'COMM2311', N'Technical and Professional Communication', N'Communication', N'Spring 2024', N'3+0', 30, N'Technical and Professional Communication', N'', N'Prof. Brown', N'MW 09:30 - 10:30', N'Room 107', CAST(N'2025-04-05T16:37:13.027' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (22, N'ASSE2111', N'Learning Outcome Assessment I', N'Assessment', N'Spring 2024', N'1+0', 30, N'Learning Outcome Assessment I', N'Sophomore Level', N'Dr. Carter', N'TTh 08:00 - 09:00', N'A102', CAST(N'2025-04-05T16:37:13.027' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (23, N'GEFT2311', N'Mathematical Reasoning and Algorithms', N'General Education', N'Spring 2024', N'3+0', 30, N'Mathematical Reasoning and Algorithms', N'GEFT 1412', N'Dr. Evans', N'TTh 09:30 - 10:30', N'A102', CAST(N'2025-04-05T16:37:13.027' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (24, N'SOEN2312', N'Web Programming', N'Software Engineering', N'Spring 2024', N'3+0', 30, N'Web Programming', N'GEFT 1411', N'Prof. Lee', N'MW 11:00 - 12:00', N'Room 107', CAST(N'2025-04-05T16:37:13.030' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (25, N'SCI2311', N'Professional Ethics', N'Science', N'Spring 2024', N'3+0', 30, N'Professional Ethics', N'', N'Dr. Harris', N'TTh 11:00 - 12:00', N'A102', CAST(N'2025-04-05T16:37:13.030' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (26, N'GEFT351', N'Database I', N'General Education', N'Fall 2022', N'3+0', 30, N'Database I', N'GEFT 1412', N'Dr. Evans', N'MW 08:00 - 09:00', N'Room 102', CAST(N'2025-04-05T16:37:21.310' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (27, N'SOEN3311', N'Computer Organization', N'Software Engineering', N'Fall 2022', N'3+0', 30, N'Computer Organization', N'GEFT 2311', N'Prof. Lee', N'MW 09:30 - 10:30', N'Room 102', CAST(N'2025-04-05T16:37:21.313' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (28, N'SOEN3312', N'Discrete Structure and Combinatorial Analysis', N'Software Engineering', N'Fall 2022', N'3+0', 30, N'Discrete Structure and Combinatorial Analysis', N'GEFT 2311', N'Dr. Carter', N'TTh 08:00 - 09:00', N'A102', CAST(N'2025-04-05T16:37:21.313' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (29, N'SOEN3511', N'Software Engineering', N'Software Engineering', N'Fall 2022', N'3+0', 30, N'Software Engineering', N'GEFT 1412', N'Prof. Lee', N'TTh 09:30 - 10:30', N'A102', CAST(N'2025-04-05T16:37:21.313' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (30, N'SOEN3512', N'Algorithms I', N'Software Engineering', N'Fall 2022', N'3+0', 30, N'Algorithms I', N'GEFT 1412', N'Dr. Evans', N'MW 11:00 - 12:00', N'Room 102', CAST(N'2025-04-05T16:37:21.317' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (31, N'MATH2313', N'Probability and Statistics', N'Mathematics', N'Fall 2022', N'3+0', 30, N'Probability and Statistics', N'MATH 1422', N'Prof. Davis', N'TTh 11:00 - 12:00', N'A102', CAST(N'2025-04-05T16:37:21.317' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (32, N'SOEN331', N'Requirements Engineering', N'Software Engineering', N'Spring 2023', N'3+0', 30, N'Requirements Engineering', N'GEFT 3511', N'Prof. Lee', N'MW 08:00 - 09:00', N'Room 106', CAST(N'2025-04-05T16:37:28.753' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (33, N'SOEN361', N'Operating Systems', N'Software Engineering', N'Spring 2023', N'3+0', 30, N'Operating Systems', N'GEFT 3311', N'Dr. Evans', N'MW 09:30 - 10:30', N'Room 106', CAST(N'2025-04-05T16:37:28.753' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (34, N'SOEN2311', N'Learning Outcome Assessment II', N'Software Engineering', N'Spring 2023', N'3+0', 30, N'Learning Outcome Assessment II', N'ASSE 2111', N'Dr. Carter', N'TTh 08:00 - 09:00', N'A102', CAST(N'2025-04-05T16:37:28.753' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (37, N'SOEN431', N'Software Architecture', N'Software Engineering', N'Fall 2021', N'3+0', 30, N'Software Architecture', N'SOEN 3311', N'Prof. Lee', N'MW 08:00 - 09:00', N'Room 101', CAST(N'2025-04-05T16:37:38.047' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (38, N'SOEN411', N'Learning Outcome Assessment III - SE', N'Software Engineering', N'Fall 2021', N'3+0', 30, N'Learning Outcome Assessment III - SE', N'Senior Level', N'Dr. Carter', N'MW 09:30 - 10:30', N'Room 101', CAST(N'2025-04-05T16:37:38.050' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (40, N'SE_ELECTIV', N'SE Elective I', N'Software Engineering', N'Fall 2021', N'3+0', 30, N'SE Elective I', N'', N'Prof. Lee', N'TTh 09:30 - 10:30', N'A102', CAST(N'2025-04-05T16:37:38.053' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (41, N'CS_ELECTIV', N'CS, CE, or IT Elective', N'Software Engineering', N'Spring 2022', N'3+0', 30, N'CS, CE, or IT Elective', N'', N'Prof. Lee', N'MW 08:00 - 09:00', N'Room 105', CAST(N'2025-04-05T16:37:45.317' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (42, N'SOEN400_EL', N'SOEN 400 Level Elective', N'Software Engineering', N'Spring 2022', N'3+0', 30, N'SOEN 400 Level Elective', N'', N'Dr. Evans', N'MW 09:30 - 10:30', N'Room 105', CAST(N'2025-04-05T16:37:45.323' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (43, N'SOEN413', N'Social Science Elective I', N'Software Engineering', N'Spring 2022', N'3+0', 30, N'Social Science Elective I', N'GEFT 3511', N'Dr. Carter', N'TTh 08:00 - 09:00', N'A102', CAST(N'2025-04-05T16:37:45.323' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
INSERT [dbo].[Courses] ([CourseID], [CourseCode], [CourseName], [Department], [Semester], [Credits], [Capacity], [Description], [Prerequisites], [Instructor], [Schedule], [Room], [CreatedAt], [UpdatedAt]) VALUES (45, N'Test ', N'test', N'Mathematics', N'Spring 2025', NULL, 30, N'Test', N'', N'Test', N'MW 10:00 - 11:15', N'Room 300', CAST(N'2025-04-05T16:39:12.163' AS DateTime), CAST(N'2025-04-06T12:59:23.043' AS DateTime))
SET IDENTITY_INSERT [dbo].[Courses] OFF
GO
SET IDENTITY_INSERT [dbo].[Login] ON 

INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1, N'B123456', N'password123', N'Wajid', N'Mukhtar', N'wajid.mukhtar@pmu.edu.sa', CAST(N'2025-03-23T11:32:49.460' AS DateTime), CAST(N'2025-03-23T12:34:24.877' AS DateTime), 1, N'student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (2, N'A123456', N'admin123', N'Admin', N'User', N'admin@pmu.edu.sa', CAST(N'2025-03-23T12:07:43.147' AS DateTime), CAST(N'2025-03-23T12:40:36.323' AS DateTime), 1, N'admin')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (3, N'S415918', N'C964B734', N'Asmi', N'Ali', N'asmi.ali@example.com', CAST(N'2025-03-30T16:18:42.113' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (4, N'S371236', N'FBD0FCD6', N'Asim', N'Ali', N'asim@example.com', CAST(N'2025-03-30T16:27:37.550' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (5, N'S581249', N'6D81BB41', N'Asimkhan', N'Ali', N'asimkhan@example.com', CAST(N'2025-03-30T16:31:22.610' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (6, N'S495370', N'89DF4FB6', N'Saeed ', N'Pasha', N'saeedpasha@gmail.com', CAST(N'2025-03-30T16:34:46.823' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1003, N'S297960', N'DAA324FE', N'Dawood', N'Ali', N'wajid970.msrsw@gmail.com', CAST(N'2025-04-02T14:09:02.963' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1009, N'S240866', N'D13610CD', N'Khurram ', N'khan', N'wajid150.msrsw@gmail.com', CAST(N'2025-04-02T21:04:24.623' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1010, N'S405398', N'24001563', N'Saeed', N'Musawar', N'saeedmusawar@gmail.com', CAST(N'2025-04-06T20:38:56.097' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1011, N'S735964', N'9275D4DF', N'Ali', N'Raza', N'aliraza@gmail.com', CAST(N'2025-04-06T20:41:42.633' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1012, N'S894057', N'522886BE', N'Muhammad', N'Ahmed', N'muhammad.ahmed@pmu.edu', CAST(N'2025-04-06T21:01:16.577' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1013, N'S636856', N'40E9993F', N'Fatima', N'Khan', N'fatima.khan@pmu.edu', CAST(N'2025-04-06T21:01:16.630' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1014, N'S370613', N'49A8D96D', N'Ali', N'Raza', N'ali.raza@pmu.edu', CAST(N'2025-04-06T21:01:16.673' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1015, N'S478520', N'FD09ACAE', N'Ayesha', N'Siddiqui', N'ayesha.siddiqui@pmu.edu', CAST(N'2025-04-06T21:01:16.723' AS DateTime), NULL, 1, N'Student')
INSERT [dbo].[Login] ([UserID], [BannerID], [Password], [FirstName], [LastName], [Email], [CreatedAt], [LastLogin], [IsActive], [Role]) VALUES (1016, N'S234834', N'4DA620FC', N'Hassan', N'Iqbal', N'hassan.iqbal@pmu.edu', CAST(N'2025-04-06T21:01:16.770' AS DateTime), NULL, 1, N'Student')
SET IDENTITY_INSERT [dbo].[Login] OFF
GO
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Sajid Ali', N'Khan', N'sajid.khan@pmu.edu', N'+92203234545', N'Computer Science', N'Software Engineering', CAST(N'2024-03-23' AS Date), N'Active', CAST(N'2025-03-23T22:24:16.747' AS DateTime), CAST(N'2025-03-24T17:45:27.757' AS DateTime), N'Fall 2024', N'1')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Rehman', N'Ali', N'rehman@gmail.com', N'1654564', N'CS', N'Computer science', CAST(N'2025-03-23' AS Date), N'Active', CAST(N'2025-03-23T22:30:18.477' AS DateTime), CAST(N'2025-03-24T17:29:20.007' AS DateTime), N'Fall 2024', N'2')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Sajidasa', N'Khan', N'sajid.asakhan@pmu.edu', N'+966-123-456789', N'Computer Science', N'Software Engineering', CAST(N'2024-03-23' AS Date), N'Active', CAST(N'2025-03-23T22:36:58.637' AS DateTime), CAST(N'2025-03-23T22:36:58.637' AS DateTime), N'Fall 2024', N'3')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Mubarak', N'Ali', N'mub@gmail.com', N'895648798', N'CS', N'CS', CAST(N'2025-03-24' AS Date), N'Active', CAST(N'2025-03-24T17:27:21.103' AS DateTime), CAST(N'2025-03-24T17:27:21.103' AS DateTime), N'Fall 2024', N'4')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Saeed ', N'Khan', N'saeed@gmail.com', N'03245564', N'CS', N'cs', CAST(N'2025-03-24' AS Date), N'Active', CAST(N'2025-03-24T21:00:27.797' AS DateTime), CAST(N'2025-03-24T21:00:44.303' AS DateTime), N'Fall 2024', N'7')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Ali ', N'Khan', N'Ali@gmail.com', N'03201456988', N'CS', N'CS', CAST(N'2025-03-24' AS Date), N'Active', CAST(N'2025-03-24T22:03:57.957' AS DateTime), CAST(N'2025-03-30T16:46:19.410' AS DateTime), N'Summer 2025', N'8')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Asmi', N'Ali', N'asmi.ali@example.com', N'555-987-6543', N'Computer Science', N'Data Science', CAST(N'2025-03-30' AS Date), N'Active', CAST(N'2025-03-30T16:18:42.110' AS DateTime), CAST(N'2025-03-30T16:18:42.110' AS DateTime), N'Spring 2025', N'S415918')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Asim', N'Ali', N'asim@example.com', N'555-987-6543', N'Computer Science', N'Data Science', CAST(N'2025-03-30' AS Date), N'Active', CAST(N'2025-03-30T16:27:37.543' AS DateTime), CAST(N'2025-03-30T16:27:37.543' AS DateTime), N'Spring 2025', N'S371236')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Asimkhan', N'Ali', N'asimkhan@example.com', N'555-987-6543', N'Computer Science', N'Data Science', CAST(N'2025-03-30' AS Date), N'Active', CAST(N'2025-03-30T16:31:22.607' AS DateTime), CAST(N'2025-03-30T16:31:22.607' AS DateTime), N'Spring 2025', N'S581249')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Dawood', N'Ali', N'wajid970.msrsw@gmail.com', N'03124569876', N'Computer Science', N'Data Science', CAST(N'2025-03-30' AS Date), N'Active', CAST(N'2025-04-02T14:09:02.960' AS DateTime), CAST(N'2025-04-02T14:09:02.960' AS DateTime), N'Fall 2025', N'S297960')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Saeed', N'Musawar', N'saeedmusawar@gmail.com', N'03212456987', N'Software Engineering', N'CS', CAST(N'2025-04-06' AS Date), N'Active', CAST(N'2025-04-06T20:38:56.090' AS DateTime), CAST(N'2025-04-06T20:38:56.090' AS DateTime), N'Fall 2024', N'S405398')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Muhammad', N'Ahmed', N'muhammad.ahmed@pmu.edu', N'+92301-1234567', N'Mathematics', N'Mathematics', CAST(N'2025-01-01' AS Date), N'Active', CAST(N'2025-04-06T21:01:16.573' AS DateTime), CAST(N'2025-04-06T21:01:16.573' AS DateTime), N'Spring 2025', N'S894057')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Fatima', N'Khan', N'fatima.khan@pmu.edu', N'+92302-2345678', N'General Education', N'Computer Science', CAST(N'2024-08-15' AS Date), N'Active', CAST(N'2025-04-06T21:01:16.630' AS DateTime), CAST(N'2025-04-06T21:01:16.630' AS DateTime), N'Fall 2024', N'S636856')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Ali', N'Raza', N'ali.raza@pmu.edu', N'+92303-3456789', N'Software Engineering', N'Software Engineering', CAST(N'2025-01-01' AS Date), N'Active', CAST(N'2025-04-06T21:01:16.673' AS DateTime), CAST(N'2025-04-06T21:01:16.673' AS DateTime), N'Spring 2025', N'S370613')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Ayesha', N'Siddiqui', N'ayesha.siddiqui@pmu.edu', N'+92304-4567890', N'Communication', N'Communication', CAST(N'2024-08-15' AS Date), N'Active', CAST(N'2025-04-06T21:01:16.723' AS DateTime), CAST(N'2025-04-06T21:01:16.723' AS DateTime), N'Fall 2024', N'S478520')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Hassan', N'Iqbal', N'hassan.iqbal@pmu.edu', N'+92305-5678901', N'Physics', N'Physics', CAST(N'2025-01-01' AS Date), N'Active', CAST(N'2025-04-06T21:01:16.770' AS DateTime), CAST(N'2025-04-06T21:01:16.770' AS DateTime), N'Spring 2025', N'S234834')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Saeed ', N'Pasha', N'saeedpasha@gmail.com', N'03214565888', N'Computer Science', N'CS', CAST(N'2025-03-30' AS Date), N'Active', CAST(N'2025-03-30T16:34:46.823' AS DateTime), CAST(N'2025-03-30T16:34:46.823' AS DateTime), N'Fall 2024', N'S495370')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Ali', N'Raza', N'aliraza@gmail.com', N'03245689899', N'Mathematics', N'Maths', CAST(N'2025-04-06' AS Date), N'Active', CAST(N'2025-04-06T20:41:42.630' AS DateTime), CAST(N'2025-04-06T20:41:42.630' AS DateTime), N'Fall 2024', N'S735964')
INSERT [dbo].[Students] ([FirstName], [LastName], [Email], [PhoneNumber], [Department], [Major], [EnrollmentDate], [Status], [CreatedAt], [UpdatedAt], [Semester], [StudentID]) VALUES (N'Khurram ', N'khan', N'wajid150.msrsw@gmail.com', N'03212344944', N'Computer Science', N'CS', CAST(N'2025-04-02' AS Date), N'Active', CAST(N'2025-04-02T21:04:24.620' AS DateTime), CAST(N'2025-04-02T21:04:24.620' AS DateTime), N'Fall 2024', N'S240866')
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [UQ__Courses__FC00E000E5303799]    Script Date: 4/14/2025 9:35:39 PM ******/
ALTER TABLE [dbo].[Courses] ADD UNIQUE NONCLUSTERED 
(
	[CourseCode] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [UQ__Login__32E86A30EC07A2E1]    Script Date: 4/14/2025 9:35:39 PM ******/
ALTER TABLE [dbo].[Login] ADD UNIQUE NONCLUSTERED 
(
	[BannerID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [UQ__Login__A9D1053457C31FD3]    Script Date: 4/14/2025 9:35:39 PM ******/
ALTER TABLE [dbo].[Login] ADD UNIQUE NONCLUSTERED 
(
	[Email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [UQ__Students__A9D10534A4C0DB92]    Script Date: 4/14/2025 9:35:39 PM ******/
ALTER TABLE [dbo].[Students] ADD UNIQUE NONCLUSTERED 
(
	[Email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, IGNORE_DUP_KEY = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_Students_Email]    Script Date: 4/14/2025 9:35:39 PM ******/
CREATE NONCLUSTERED INDEX [IX_Students_Email] ON [dbo].[Students]
(
	[Email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
ALTER TABLE [dbo].[automatic_registration] ADD  DEFAULT ('Pending') FOR [Status]
GO
ALTER TABLE [dbo].[automatic_registration] ADD  DEFAULT (getdate()) FOR [RegisteredAt]
GO
ALTER TABLE [dbo].[automatic_registration] ADD  DEFAULT ('2025-03-31') FOR [droptill]
GO
ALTER TABLE [dbo].[Courses] ADD  DEFAULT (getdate()) FOR [CreatedAt]
GO
ALTER TABLE [dbo].[Courses] ADD  DEFAULT (getdate()) FOR [UpdatedAt]
GO
ALTER TABLE [dbo].[Login] ADD  DEFAULT (getdate()) FOR [CreatedAt]
GO
ALTER TABLE [dbo].[Login] ADD  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [dbo].[Login] ADD  DEFAULT ('student') FOR [Role]
GO
ALTER TABLE [dbo].[Prerequisites] ADD  DEFAULT (getdate()) FOR [CreatedAt]
GO
ALTER TABLE [dbo].[Sections] ADD  DEFAULT ((0)) FOR [EnrolledCount]
GO
ALTER TABLE [dbo].[Sections] ADD  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [dbo].[Sections] ADD  DEFAULT (getdate()) FOR [CreatedAt]
GO
ALTER TABLE [dbo].[Sections] ADD  DEFAULT (getdate()) FOR [UpdatedAt]
GO
ALTER TABLE [dbo].[Students] ADD  DEFAULT ('Active') FOR [Status]
GO
ALTER TABLE [dbo].[Students] ADD  DEFAULT (getdate()) FOR [CreatedAt]
GO
ALTER TABLE [dbo].[Students] ADD  DEFAULT (getdate()) FOR [UpdatedAt]
GO
ALTER TABLE [dbo].[Students] ADD  DEFAULT ('Fall 2024') FOR [Semester]
GO
ALTER TABLE [dbo].[Students]  WITH CHECK ADD CHECK  (([Status]='On Leave' OR [Status]='Graduated' OR [Status]='Inactive' OR [Status]='Active'))
GO
/****** Object:  StoredProcedure [dbo].[AddCourse]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[AddCourse]
    @CourseCode NVARCHAR(10),
    @CourseName NVARCHAR(100),
    @Department NVARCHAR(50),
    @Semester NVARCHAR(20),
    @Credits VARCHAR(5),
    @Capacity INT,
    @Description NVARCHAR(MAX),
    @Prerequisites NVARCHAR(200),
    @Instructor NVARCHAR(100),
    @Schedule NVARCHAR(50),
    @Room NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    -- Declare variables for schedule parsing
    DECLARE @Days NVARCHAR(10);
    DECLARE @StartTime TIME;
    DECLARE @EndTime TIME;
    DECLARE @ValidDays BIT = 1;
    DECLARE @i INT = 1;
    DECLARE @DaySegment NVARCHAR(2);

    -- Step 1: Validate Credits Format
   

    -- Step 2: Validate Schedule Format
    -- Expected format: "M 8:00 - 9:00" or "MTWTF 10:00 - 11:00"
    IF @Schedule NOT LIKE '%[MTWThF] %:[0-5][0-9] - %:[0-5][0-9]'
    BEGIN
        RAISERROR ('Invalid schedule format. Use format like "MW 10:00 - 11:00" or "M 8:00 - 9:00" with days (M, T, W, Th, F) and times between 8:00 and 16:00.', 16, 1);
        RETURN;
    END

    -- Parse the schedule
    SET @Days = LEFT(@Schedule, CHARINDEX(' ', @Schedule) - 1);
    SET @StartTime = CAST(SUBSTRING(@Schedule, CHARINDEX(' ', @Schedule) + 1, 5) AS TIME);
    SET @EndTime = CAST(RIGHT(@Schedule, 5) AS TIME);

    -- Validate Days (any combination of M, T, W, Th, F)
    WHILE @i <= LEN(@Days)
    BEGIN
        -- Check for "Th" (Thursday)
        IF SUBSTRING(@Days, @i, 2) = 'Th'
        BEGIN
            SET @i = @i + 2; -- Skip both characters
            CONTINUE;
        END

        -- Check single day characters (M, T, W, F)
        SET @DaySegment = SUBSTRING(@Days, @i, 1);
        IF @DaySegment NOT IN ('M', 'T', 'W', 'F')
        BEGIN
            SET @ValidDays = 0;
            BREAK;
        END
        SET @i = @i + 1;
    END

    IF @ValidDays = 0 OR LEN(@Days) = 0 OR LEN(@Days) > 6
    BEGIN
        RAISERROR ('Invalid days in schedule. Use any combination of M, T, W, Th, F (e.g., M, MW, TTh, MTWTF).', 16, 1);
        RETURN;
    END

    -- Validate Time Range (8:00 to 16:00)
    IF @StartTime < '08:00' OR @StartTime > '16:00' OR @EndTime <= @StartTime OR @EndTime > '16:00'
    BEGIN
        RAISERROR ('Invalid time range. Times must be between 8:00 and 16:00, and end time must be after start time.', 16, 1);
        RETURN;
    END

    -- Step 3: Check for Room Conflicts
    DECLARE @ConflictCount INT;

    -- Check if the room is already booked for overlapping times on any matching day
    SELECT @ConflictCount = COUNT(*)
    FROM [dbo].[Courses]
    WHERE Room = @Room
    AND Semester = @Semester  -- Assuming same semester matters
    AND (
        -- Check for day overlap
        EXISTS (
            SELECT 1
            FROM (
                -- Parse existing schedule days, handling "Th" as a single unit
                SELECT CASE 
                    WHEN SUBSTRING(LEFT(Schedule, CHARINDEX(' ', Schedule) - 1), Number, 2) = 'Th' THEN 'Th'
                    ELSE SUBSTRING(LEFT(Schedule, CHARINDEX(' ', Schedule) - 1), Number, 1)
                END AS ExistingDay,
                CASE 
                    WHEN SUBSTRING(LEFT(Schedule, CHARINDEX(' ', Schedule) - 1), Number, 2) = 'Th' THEN 2
                    ELSE 1
                END AS Skip
                FROM master.dbo.spt_values
                WHERE Type = 'P' 
                AND Number BETWEEN 1 AND LEN(LEFT(Schedule, CHARINDEX(' ', Schedule) - 1))
            ) AS ExistingDays
            WHERE EXISTS (
                SELECT 1
                FROM (
                    -- Parse new schedule days, handling "Th" as a single unit
                    SELECT CASE 
                        WHEN SUBSTRING(@Days, Number, 2) = 'Th' THEN 'Th'
                        ELSE SUBSTRING(@Days, Number, 1)
                    END AS NewDay,
                    CASE 
                        WHEN SUBSTRING(@Days, Number, 2) = 'Th' THEN 2
                        ELSE 1
                    END AS Skip
                    FROM master.dbo.spt_values
                    WHERE Type = 'P' 
                    AND Number BETWEEN 1 AND LEN(@Days)
                ) AS NewDays
                WHERE NewDays.NewDay = ExistingDays.ExistingDay
            )
        )
    )
    AND (
        -- Check for time overlap
        CAST(SUBSTRING(Schedule, CHARINDEX(' ', Schedule) + 1, 5) AS TIME) < @EndTime
        AND CAST(RIGHT(Schedule, 5) AS TIME) > @StartTime
    );

    IF @ConflictCount > 0
    BEGIN
        RAISERROR ('Room conflict detected. The room is already booked for an overlapping schedule on one or more days.', 16, 1);
        RETURN;
    END

    -- Step 4: Insert the Course
    INSERT INTO [dbo].[Courses] (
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
/****** Object:  StoredProcedure [dbo].[GetAllCourses]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- Create stored procedure for getting all courses
CREATE   PROCEDURE [dbo].[GetAllCourses]
AS
BEGIN
    SELECT * FROM dbo.Courses ORDER BY CourseCode;
END;

GO
/****** Object:  StoredProcedure [dbo].[sp_AddAutomaticRegistration]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[sp_AddAutomaticRegistration]
    @StudentID varchar(50),
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Capacity INT;
    DECLARE @CurrentCount INT;
    DECLARE @CurrentDate DATETIME;
    DECLARE @DropTillDate DATE;

    -- Get current date/time
    SET @CurrentDate = GETDATE();
    -- Explicitly calculate 7 days later
    SET @DropTillDate = CAST(DATEADD(day, 7, @CurrentDate) AS DATE);

    -- Debug output
    SELECT 
        @CurrentDate AS Debug_RegisteredAt,
        DATEADD(day, 7, @CurrentDate) AS Debug_RawDateAdd,
        @DropTillDate AS Debug_DropTill;

    -- Check if the course exists and get its capacity
    SELECT @Capacity = Capacity
    FROM [dbo].[Courses]
    WHERE CourseID = @CourseID;

    IF @Capacity IS NULL
    BEGIN
        RAISERROR('Course not found.', 16, 1);
        RETURN;
    END

    -- Check if the student exists
    IF NOT EXISTS (SELECT 1 FROM [dbo].[Students] WHERE StudentID = @StudentID)
    BEGIN
        RAISERROR('Student not found.', 16, 1);
        RETURN;
    END

    -- Count current registrations for the course
    SELECT @CurrentCount = COUNT(*)
    FROM [dbo].[automatic_registration]
    WHERE CourseID = @CourseID;

    -- Check if capacity limit is reached
    IF @CurrentCount >= @Capacity
    BEGIN
        -- Add to waitlist instead if capacity is full
        INSERT INTO [dbo].[automatic_registration] 
            (StudentID, CourseID, Status, RegisteredAt, droptill, droppedat)
        VALUES 
            (@StudentID, @CourseID, 'Waitlisted', @CurrentDate, @DropTillDate, NULL);
        
        SELECT @@IDENTITY AS RegistrationID;
        RETURN;
    END

    -- If capacity not reached, proceed with registration
    INSERT INTO [dbo].[automatic_registration] 
        (StudentID, CourseID, Status, RegisteredAt, droptill, droppedat)
    VALUES 
        (@StudentID, @CourseID, 'Confirmed', @CurrentDate, @DropTillDate, NULL);

    SELECT @@IDENTITY AS RegistrationID;
END;
GO
/****** Object:  StoredProcedure [dbo].[sp_AddStudent]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[sp_AddStudent]
    @FirstName NVARCHAR(50),
    @LastName NVARCHAR(50),
    @Email NVARCHAR(100),
    @PhoneNumber NVARCHAR(20),
    @Department NVARCHAR(50),
    @Major NVARCHAR(50),
    @EnrollmentDate DATE,
    @Status NVARCHAR(20) = 'Active',
    @Semester NVARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Debugging Print
        PRINT 'Starting Student Insertion';

        -- Check for duplicate email
        IF EXISTS (SELECT 1 FROM Students WHERE Email = @Email)
        BEGIN
            RAISERROR('A student with this email already exists.', 16, 1);
            RETURN;
        END

        -- Generate Student ID
        DECLARE @StudentId NVARCHAR(7);
        DECLARE @RandomNum INT;
        SET @RandomNum = FLOOR(RAND() * (999999 - 100000 + 1)) + 100000;
        SET @StudentId = 'S' + CAST(@RandomNum AS NVARCHAR(6));

        -- Ensure uniqueness
        WHILE EXISTS (SELECT 1 FROM Students WHERE StudentId = @StudentId)
        BEGIN
            SET @RandomNum = FLOOR(RAND() * (999999 - 100000 + 1)) + 100000;
            SET @StudentId = 'S' + CAST(@RandomNum AS NVARCHAR(6));
        END

        -- Generate Password
        DECLARE @RandomPassword NVARCHAR(8);
        SET @RandomPassword = LEFT(REPLACE(NEWID(), '-', ''), 8);

        -- Insert into Students
        INSERT INTO Students (StudentId, FirstName, LastName, Email, PhoneNumber, Department, Major, EnrollmentDate, Status, Semester)
        VALUES (@StudentId, @FirstName, @LastName, @Email, @PhoneNumber, @Department, @Major, @EnrollmentDate, @Status, @Semester);

        -- Insert into Login
        INSERT INTO [dbo].[Login] (BannerID, Password, FirstName, LastName, Email, CreatedAt, LastLogin, IsActive, Role)
        VALUES (@StudentId, @RandomPassword, @FirstName, @LastName, @Email, GETDATE(), NULL, 1, 'Student');

        -- Debugging Print
        PRINT 'Insertion Successful';

        -- Return the Student ID
        SELECT @StudentId AS StudentId, @RandomPassword AS Password, @Email AS Email;

    END TRY
    BEGIN CATCH
        PRINT 'Error Occurred';
        SELECT 
            ERROR_MESSAGE() AS ErrorMessage, 
            ERROR_NUMBER() AS ErrorNumber;
    END CATCH
END;
GO
/****** Object:  StoredProcedure [dbo].[sp_DeleteStudent]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- Stored Procedure: Delete Student
CREATE   PROCEDURE [dbo].[sp_DeleteStudent]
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


GO
/****** Object:  StoredProcedure [dbo].[sp_GetAllCourses]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- Get All Courses
CREATE PROCEDURE [dbo].[sp_GetAllCourses]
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
/****** Object:  StoredProcedure [dbo].[sp_GetAllRegistrations]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[sp_GetAllRegistrations]
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        ar.StudentID,
        (s.FirstName + ' ' + s.LastName) AS StudentName,
        c.CourseID,
        c.CourseCode,
        c.CourseName,
        c.Department,
        c.Semester,
        c.Credits,
        c.Instructor,
        c.Schedule,
        c.Room,
        ar.Status AS RegistrationStatus,
        ar.RegisteredAt,
        ar.droptill,
        c.Capacity,
        COUNT(ar.StudentID) OVER (PARTITION BY c.CourseID) AS CurrentRegistrations,
        (c.Capacity - COUNT(ar.StudentID) OVER (PARTITION BY c.CourseID)) AS AvailableSeats
    FROM [dbo].[Courses] c
    LEFT JOIN [dbo].[automatic_registration] ar ON c.CourseID = ar.CourseID
    LEFT JOIN [dbo].[Students] s ON s.StudentID = ar.StudentID
    GROUP BY 
        ar.StudentID,
        s.FirstName,
        s.LastName,
        c.CourseID,
        c.CourseCode,
        c.CourseName,
        c.Department,
        c.Semester,
        c.Credits,
        c.Instructor,
        c.Schedule,
        c.Room,
        ar.Status,
        ar.RegisteredAt,
        ar.droptill,
        c.Capacity
    ORDER BY c.CourseCode, ar.RegisteredAt;
END
GO
/****** Object:  StoredProcedure [dbo].[sp_GetAllStudents]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[sp_GetAllStudents]
AS
BEGIN
    SELECT 
        StudentID,
        FirstName,
        LastName,
        Email,
        PhoneNumber,
        Department,
        Major,
        CONVERT(VARCHAR, EnrollmentDate, 23) AS EnrollmentDate,
        Status,
        Semester  -- New column
    FROM Students;
END;
GO
/****** Object:  StoredProcedure [dbo].[sp_GetAvailableSections]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- Get Available Sections
CREATE PROCEDURE [dbo].[sp_GetAvailableSections]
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
/****** Object:  StoredProcedure [dbo].[sp_GetCourseDetails]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- Get Course Details with Sections
CREATE PROCEDURE [dbo].[sp_GetCourseDetails]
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
/****** Object:  StoredProcedure [dbo].[sp_GetStudentByID]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[sp_GetStudentByID]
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
        EnrollmentDate,  -- Keeping as DATE type here (no conversion)
        Status,
        Semester,  -- New column
        CreatedAt,
        UpdatedAt
    FROM Students
    WHERE StudentID = @StudentID;
END;
GO
/****** Object:  StoredProcedure [dbo].[sp_GetStudentRegistrations]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[sp_GetStudentRegistrations]
    @StudentID varchar(50)
AS
BEGIN
    SET NOCOUNT ON; -- Prevents extra result sets from interfering with output

    -- Check if the student exists
    IF NOT EXISTS (SELECT 1 FROM [dbo].[Students] WHERE StudentID = @StudentID)
    BEGIN
        RAISERROR('Student not found.', 16, 1);
        RETURN;
    END

    SELECT 
        ar.StudentID,
        (s.FirstName + ' ' + s.LastName) AS StudentName,
        c.CourseID,
        c.CourseCode,
        c.CourseName,
        c.Department,
        c.Semester,
        c.Credits,
        c.Instructor,
        c.Schedule,
        c.Room,
        ar.Status AS RegistrationStatus,
        ar.RegisteredAt,
        ar.droptill
    FROM [dbo].[Courses] c
    INNER JOIN [dbo].[automatic_registration] ar ON c.CourseID = ar.CourseID
    INNER JOIN [dbo].[Students] s ON s.StudentID = ar.StudentID
    WHERE ar.StudentID = @StudentID and AR.Status = 'confirmed' 
    ORDER BY ar.RegisteredAt; -- Optional ordering for consistency
END
GO
/****** Object:  StoredProcedure [dbo].[sp_Login]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[sp_Login]
    @BannerID VARCHAR(20),
    @Password VARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @UserID INT;
    DECLARE @IsValid BIT = 0;
    
    -- Check if user exists and password matches
    SELECT @UserID = UserID
    FROM Login
    WHERE BannerID = @BannerID 
    AND Password = @Password
    AND IsActive = 1;
    
    IF @UserID IS NOT NULL
    BEGIN
        -- Update last login
        UPDATE Login
        SET LastLogin = GETDATE()
        WHERE UserID = @UserID;
        
        SET @IsValid = 1;
        
        -- Return user data including Role
        SELECT 
            UserID,
            BannerID,
            FirstName,
            LastName,
            Email,
            Role,
            LastLogin,
            @IsValid AS IsValid
        FROM Login
        WHERE UserID = @UserID;
    END
    ELSE
    BEGIN
        -- Return invalid login
        SELECT 
            NULL AS UserID,
            NULL AS BannerID,
            NULL AS FirstName,
            NULL AS LastName,
            NULL AS Email,
            NULL AS Role,
            NULL AS LastLogin,
            @IsValid AS IsValid;
    END
END
GO
/****** Object:  StoredProcedure [dbo].[sp_ProcessAutomaticRegistrations]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[sp_ProcessAutomaticRegistrations]
AS
BEGIN
    SET NOCOUNT ON;

    -- Temporary table to hold potential registrations
    CREATE TABLE #TempRegistrations (
        StudentID varchar(50),
        CourseID INT,
        Capacity INT,
        RegistrationOrder INT IDENTITY(1,1) -- To maintain order for capacity check
    );

    -- Insert all matching student-course pairs into temp table
    INSERT INTO #TempRegistrations (StudentID, CourseID, Capacity)
SELECT s.StudentID, c.CourseID, c.Capacity
FROM [dbo].[Students] s
INNER JOIN [dbo].[Courses] c
    ON s.Semester = c.Semester
    AND s.Department = c.Department  -- Match by department
WHERE s.Status = 'Active'
AND NOT EXISTS (
    SELECT 1 
    FROM [dbo].[automatic_registration] ar
    WHERE ar.StudentID = s.StudentID 
    AND ar.CourseID = c.CourseID
);

    DECLARE @StudentID varchar(50), @CourseID INT, @Capacity INT, @CurrentCount INT;

    -- Declare a cursor to process each potential registration
    DECLARE registration_cursor CURSOR FOR
        SELECT StudentID, CourseID, Capacity
        FROM #TempRegistrations
        ORDER BY RegistrationOrder;

    OPEN registration_cursor;
    FETCH NEXT FROM registration_cursor INTO @StudentID, @CourseID, @Capacity;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        -- Count current confirmed registrations for the course
        SELECT @CurrentCount = COUNT(*)
        FROM [dbo].[automatic_registration]
        WHERE CourseID = @CourseID
        AND Status = 'Confirmed';

        -- Insert based on capacity
        IF @CurrentCount < @Capacity
        BEGIN
            INSERT INTO [dbo].[automatic_registration] (StudentID, CourseID, Status, RegisteredAt)
            VALUES (@StudentID, @CourseID, 'Confirmed', GETDATE());
        END
        ELSE
        BEGIN
            INSERT INTO [dbo].[automatic_registration] (StudentID, CourseID, Status, RegisteredAt)
            VALUES (@StudentID, @CourseID, 'Waitlisted', GETDATE());
        END

        FETCH NEXT FROM registration_cursor INTO @StudentID, @CourseID, @Capacity;
    END

    CLOSE registration_cursor;
    DEALLOCATE registration_cursor;

    -- Clean up
    DROP TABLE #TempRegistrations;

    -- Return the count of new registrations
    SELECT COUNT(*) AS ProcessedCount
    FROM [dbo].[automatic_registration]
    WHERE RegisteredAt >= DATEADD(MINUTE, -5, GETDATE()); -- Count of recent additions
END;
GO
/****** Object:  StoredProcedure [dbo].[sp_UpdateStudent]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[sp_UpdateStudent]
    @StudentID varchar(50),
    @FirstName NVARCHAR(50),
    @LastName NVARCHAR(50),
    @Email NVARCHAR(100),
    @PhoneNumber NVARCHAR(20),
    @Department NVARCHAR(50),
    @Major NVARCHAR(50),
    @EnrollmentDate DATE,
    @Status NVARCHAR(20),
    @Semester NVARCHAR(50) = NULL  -- New parameter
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
        Semester = @Semester,  -- New column update
        UpdatedAt = GETDATE()
    WHERE StudentID = @StudentID;

    SELECT @StudentID AS StudentID;
END;
GO
/****** Object:  StoredProcedure [dbo].[UpdateCourse]    Script Date: 4/14/2025 9:35:39 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[UpdateCourse]
    @CourseID INT,
    @CourseCode NVARCHAR(10),
    @CourseName NVARCHAR(100),
    @Department NVARCHAR(50),
    @Semester NVARCHAR(20),
    @Credits varchar(50),
    @Capacity INT,
    @Description NVARCHAR(MAX),
    @Prerequisites NVARCHAR(200),
    @Instructor NVARCHAR(100),
    @Schedule NVARCHAR(50),
    @Room NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    -- Declare variables for schedule parsing
    DECLARE @Days NVARCHAR(10);
    DECLARE @StartTime TIME;
    DECLARE @EndTime TIME;
    DECLARE @DayChar CHAR(1);
    DECLARE @ValidDays BIT = 1;
    DECLARE @i INT = 1;

    -- Step 1: Check if course exists
    IF NOT EXISTS (SELECT 1 FROM [dbo].[Courses] WHERE CourseID = @CourseID)
    BEGIN
        RAISERROR ('Course not found.', 16, 1);
        RETURN;
    END

    -- Step 2: Validate Schedule Format
    IF @Schedule NOT LIKE '%[MTWThF] %:[0-5][0-9] - %:[0-5][0-9]'
    BEGIN
        RAISERROR ('Invalid schedule format. Use format like "MW 10:00 - 11:00" or "M 8:00 - 9:00" with days (M, T, W, Th, F) and times between 8:00 and 16:00.', 16, 1);
        RETURN;
    END

    -- Parse the schedule
    SET @Days = LEFT(@Schedule, CHARINDEX(' ', @Schedule) - 1);
    SET @StartTime = CAST(SUBSTRING(@Schedule, CHARINDEX(' ', @Schedule) + 1, 5) AS TIME);
    SET @EndTime = CAST(RIGHT(@Schedule, 5) AS TIME);

    -- Validate Days (any combination of M, T, W, Th, F)
    WHILE @i <= LEN(@Days)
    BEGIN
        SET @DayChar = SUBSTRING(@Days, @i, 1);
        IF @DayChar NOT IN ('M', 'T', 'W', 'Th', 'F')
        BEGIN
            SET @ValidDays = 0;
            BREAK;
        END
        SET @i = @i + 1;
    END

    IF @ValidDays = 0 OR LEN(@Days) = 0 OR LEN(@Days) > 5
    BEGIN
        RAISERROR ('Invalid days in schedule. Use any combination of M, T, W, Th, F (e.g., M, MW, MTWTF).', 16, 1);
        RETURN;
    END

    -- Validate Time Range (8:00 to 16:00)
    IF @StartTime < '08:00' OR @StartTime > '16:00' OR @EndTime <= @StartTime OR @EndTime > '16:00'
    BEGIN
        RAISERROR ('Invalid time range. Times must be between 8:00 and 16:00, and end time must be after start time.', 16, 1);
        RETURN;
    END

    -- Step 3: Check for Room Conflicts (exclude current course)
    DECLARE @ConflictCount INT;

    SELECT @ConflictCount = COUNT(*)
    FROM [dbo].[Courses]
    WHERE Room = @Room
    AND Semester = @Semester
    AND CourseID != @CourseID  -- Exclude the course being updated
    AND (
        EXISTS (
            SELECT 1
            FROM (
                SELECT SUBSTRING(LEFT(Schedule, CHARINDEX(' ', Schedule) - 1), Number, 1) AS ExistingDay
                FROM master.dbo.spt_values
                WHERE Type = 'P' AND Number BETWEEN 1 AND LEN(LEFT(Schedule, CHARINDEX(' ', Schedule) - 1))
            ) AS ExistingDays
            WHERE EXISTS (
                SELECT 1
                FROM (
                    SELECT SUBSTRING(@Days, Number, 1) AS NewDay
                    FROM master.dbo.spt_values
                    WHERE Type = 'P' AND Number BETWEEN 1 AND LEN(@Days)
                ) AS NewDays
                WHERE NewDays.NewDay = ExistingDays.ExistingDay
            )
        )
    )
    AND (
        CAST(SUBSTRING(Schedule, CHARINDEX(' ', Schedule) + 1, 5) AS TIME) < @EndTime
        AND CAST(RIGHT(Schedule, 5) AS TIME) > @StartTime
    );

    IF @ConflictCount > 0
    BEGIN
        RAISERROR ('Room conflict detected. The room is already booked for an overlapping schedule on one or more days.', 16, 1);
        RETURN;
    END

    -- Step 4: Update the Course
    UPDATE [dbo].[Courses]
    SET 
        CourseCode = @CourseCode,
        CourseName = @CourseName,
        Department = @Department,
        Semester = @Semester,
        Credits = @Credits,
        Capacity = @Capacity,
        Description = @Description,
        Prerequisites = @Prerequisites,
        Instructor = @Instructor,
        Schedule = @Schedule,
        Room = @Room
    WHERE CourseID = @CourseID;

    SELECT @CourseID AS CourseID;
END;
GO
USE [master]
GO
ALTER DATABASE [PMU] SET  READ_WRITE 
GO

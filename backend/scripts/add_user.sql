-- Truncate the Login table
TRUNCATE TABLE Login;
GO

-- Insert new user
INSERT INTO Login (
    BannerID,
    Password,
    FirstName,
    LastName,
    Email,
    CreatedAt,
    IsActive
)
VALUES (
    'B123456',           -- BannerID
    'password123',       -- Password (you should change this)
    'Wajid',            -- FirstName
    'Mukhtar',          -- LastName
    'wajid.mukhtar@pmu.edu.sa', -- Email
    GETDATE(),          -- CreatedAt
    1                   -- IsActive
);
GO 
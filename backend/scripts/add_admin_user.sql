-- Insert admin user
INSERT INTO Login (
    BannerID,
    Password,
    FirstName,
    LastName,
    Email,
    Role,
    CreatedAt,
    IsActive
)
VALUES (
    'A123456',           -- BannerID (using 'A' prefix for admin)
    'admin123',          -- Password (you should change this)
    'Admin',             -- FirstName
    'User',              -- LastName
    'admin@pmu.edu.sa',  -- Email
    'admin',             -- Role
    GETDATE(),          -- CreatedAt
    1                   -- IsActive
); 
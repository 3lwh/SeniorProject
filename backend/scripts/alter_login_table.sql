-- Add Role column to Login table
ALTER TABLE Login
ADD Role VARCHAR(20) NOT NULL DEFAULT 'student';

-- Update existing records to set admin role for specific users if needed
-- UPDATE Login SET Role = 'admin' WHERE BannerID = 'B123456';

-- Modify the sp_Login stored procedure to include Role
ALTER PROCEDURE [dbo].[sp_Login]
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
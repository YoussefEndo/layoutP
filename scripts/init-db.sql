-- ═══════════════════════════════════════════════════════════
-- LayoutFlow — Database Initialization Script
-- Runs automatically when the SQL Server container starts
-- ═══════════════════════════════════════════════════════════

-- Create database if it doesn't exist
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'LayoutFlow')
BEGIN
    CREATE DATABASE LayoutFlow;
    PRINT 'Database LayoutFlow created successfully.';
END
ELSE
BEGIN
    PRINT 'Database LayoutFlow already exists.';
END
GO

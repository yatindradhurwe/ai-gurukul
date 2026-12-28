-- Databases and logins for development. Safe to run again: it only adds what is missing.
-- In production make these by hand with real passwords.
-- <service>_owner owns the tables; <service>_app is what the service signs in as, so row-level security applies to it.
-- core works across schools (sign-in, one person in several schools) and marketplace has no schools, so they have no row-level
-- security and one login each. In core the filters in the code keep schools apart, see core-service/tests/test_isolation.py.
SELECT 'CREATE ROLE core_app LOGIN PASSWORD ''core_app''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'core_app') \gexec
SELECT 'CREATE DATABASE core OWNER core_app' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'core') \gexec
SELECT 'CREATE DATABASE core_test OWNER core_app' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'core_test') \gexec
SELECT 'CREATE ROLE school_owner LOGIN PASSWORD ''school_owner''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'school_owner') \gexec
SELECT 'CREATE ROLE school_app LOGIN PASSWORD ''school_app''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'school_app') \gexec
SELECT 'CREATE DATABASE school OWNER school_owner' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'school') \gexec
SELECT 'CREATE DATABASE school_test OWNER school_owner' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'school_test') \gexec
SELECT 'CREATE ROLE learning_owner LOGIN PASSWORD ''learning_owner''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'learning_owner') \gexec
SELECT 'CREATE ROLE learning_app LOGIN PASSWORD ''learning_app''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'learning_app') \gexec
SELECT 'CREATE DATABASE learning OWNER learning_owner' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'learning') \gexec
SELECT 'CREATE DATABASE learning_test OWNER learning_owner' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'learning_test') \gexec
SELECT 'CREATE ROLE ai_owner LOGIN PASSWORD ''ai_owner''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'ai_owner') \gexec
SELECT 'CREATE ROLE ai_app LOGIN PASSWORD ''ai_app''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'ai_app') \gexec
SELECT 'CREATE DATABASE ai OWNER ai_owner' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ai') \gexec
SELECT 'CREATE DATABASE ai_test OWNER ai_owner' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ai_test') \gexec
SELECT 'CREATE ROLE notification_owner LOGIN PASSWORD ''notification_owner''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'notification_owner') \gexec
SELECT 'CREATE ROLE notification_app LOGIN PASSWORD ''notification_app''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'notification_app') \gexec
SELECT 'CREATE DATABASE notification OWNER notification_owner' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'notification') \gexec
SELECT 'CREATE DATABASE notification_test OWNER notification_owner' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'notification_test') \gexec
SELECT 'CREATE ROLE marketplace_app LOGIN PASSWORD ''marketplace_app''' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'marketplace_app') \gexec
SELECT 'CREATE DATABASE marketplace OWNER marketplace_app' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'marketplace') \gexec
SELECT 'CREATE DATABASE marketplace_test OWNER marketplace_app' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'marketplace_test') \gexec

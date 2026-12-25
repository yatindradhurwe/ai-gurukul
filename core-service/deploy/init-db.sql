-- Development databases. In production make these by hand with real passwords.
-- school_owner owns the school tables; school_app is what the service signs in as, so row-level security applies to it.
CREATE ROLE core_app LOGIN PASSWORD 'core_app';
CREATE ROLE school_owner LOGIN PASSWORD 'school_owner';
CREATE ROLE school_app LOGIN PASSWORD 'school_app';
CREATE DATABASE core OWNER core_app;
CREATE DATABASE core_test OWNER core_app;
CREATE DATABASE school OWNER school_owner;
CREATE DATABASE school_test OWNER school_owner;

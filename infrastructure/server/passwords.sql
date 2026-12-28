-- init-db.sql makes the logins with development passwords. This gives each one the password from .env.
ALTER ROLE core_app PASSWORD :'pw';
ALTER ROLE school_owner PASSWORD :'pw';
ALTER ROLE school_app PASSWORD :'pw';
ALTER ROLE learning_owner PASSWORD :'pw';
ALTER ROLE learning_app PASSWORD :'pw';
ALTER ROLE ai_owner PASSWORD :'pw';
ALTER ROLE ai_app PASSWORD :'pw';
ALTER ROLE notification_owner PASSWORD :'pw';
ALTER ROLE notification_app PASSWORD :'pw';
ALTER ROLE marketplace_app PASSWORD :'pw';

-- Insert staff user into database
INSERT INTO users (name, email, phone, password, role, email_verified_at, created_at, updated_at)
VALUES (
    'Staff User',
    'staff@stadium.com',
    '+855-12-345-679',
    '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',  -- bcrypt('password')
    'staff',
    datetime('now'),
    datetime('now'),
    datetime('now')
);

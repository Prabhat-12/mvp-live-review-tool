-- Create portal_users table for User Management section
CREATE TABLE IF NOT EXISTS public.portal_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'User' CHECK (role IN ('Admin', 'Manager', 'User')),
  has_nat_sec_access BOOLEAN NOT NULL DEFAULT false,
  joined DATE NOT NULL,
  avatar TEXT NOT NULL DEFAULT ''
);

-- Seed existing mock users (no-op on conflict to allow re-running safely)
INSERT INTO public.portal_users (name, email, role, has_nat_sec_access, joined, avatar) VALUES
  ('Rishabh Chaturvedi', 'rishabh.chaturvedi@littleplace.com', 'User',    false, '2025-09-17', 'R'),
  ('Dave Braithwaite',   'david.braithwaite@littleplace.com',  'Admin',   true,  '2025-08-08', 'D'),
  ('Bosco Lai',          'bosco@littleplace.com',              'User',    false, '2025-07-30', 'B'),
  ('Sanyam Jain',        'sanyam.jain@littleplace.com',        'Manager', false, '2025-07-30', 'S'),
  ('Shalaina Parikh',    'shalaina@littleplace.com',           'Admin',   true,  '2025-07-30', 'S'),
  ('Prabhat M.',         'prabhat.m@littleplace.com',          'User',    false, '2025-07-25', 'P'),
  ('Gaurav Bajaj',       'gaurav@littleplace.com',             'Manager', false, '2025-07-21', 'G'),
  ('Vishakha Naik',      'vishakha@littleplace.com',           'User',    false, '2025-07-21', 'V'),
  ('Prabhat M',          'prabhat+@littleplace.com',           'User',    false, '2025-07-16', 'P'),
  ('David Braithwaite',  'david.braithwaite@littleplace.us',   'Admin',   true,  '2025-07-11', 'D')
ON CONFLICT (email) DO NOTHING;

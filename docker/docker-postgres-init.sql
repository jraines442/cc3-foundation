-- CC3 Database Schema
-- Phase 1: MVP

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum types
CREATE TYPE user_role AS ENUM (
  'super_admin',
  'admin',
  'department_head',
  'staff',
  'citizen'
);

CREATE TYPE ticket_status AS ENUM (
  'new',
  'open',
  'in_progress',
  'waiting_citizen',
  'closed',
  'rejected'
);

CREATE TYPE ticket_priority AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);

-- Departments table
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  email VARCHAR(255),
  phone VARCHAR(20),
  head_id UUID,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}'
);

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) NOT NULL UNIQUE,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role user_role DEFAULT 'citizen',
  department_id UUID REFERENCES departments(id),
  phone VARCHAR(20),
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  metadata JSONB DEFAULT '{}',
  INDEX ON email,
  INDEX ON username,
  INDEX ON role,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- Add foreign key for department head after users table exists
ALTER TABLE departments ADD CONSTRAINT fk_departments_head_id
  FOREIGN KEY (head_id) REFERENCES users(id) ON DELETE SET NULL;

-- User sessions/tokens
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) NOT NULL UNIQUE,
  refresh_token VARCHAR(500),
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(45),
  user_agent VARCHAR(500),
  is_active BOOLEAN DEFAULT true,
  INDEX ON user_id,
  INDEX ON token
);

-- Audit log
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100),
  resource_id UUID,
  changes JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX ON user_id,
  INDEX ON resource_type,
  INDEX ON created_at
);

-- Ticket categories
CREATE TABLE ticket_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  icon VARCHAR(50),
  color VARCHAR(7),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT true
);

-- Tickets/Service Requests
CREATE TABLE tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number VARCHAR(20) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category_id UUID REFERENCES ticket_categories(id),
  status ticket_status DEFAULT 'new',
  priority ticket_priority DEFAULT 'medium',
  submitted_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  department_id UUID REFERENCES departments(id),
  location VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP,
  attachments JSONB DEFAULT '[]',
  metadata JSONB DEFAULT '{}',
  INDEX ON ticket_number,
  INDEX ON status,
  INDEX ON submitted_by,
  INDEX ON assigned_to,
  INDEX ON department_id,
  INDEX ON created_at
);

-- Ticket comments
CREATE TABLE ticket_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_internal BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX ON ticket_id,
  INDEX ON author_id
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  message TEXT,
  type VARCHAR(50), -- 'ticket_update', 'status_change', 'comment', etc.
  related_resource_type VARCHAR(100),
  related_resource_id UUID,
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX ON user_id,
  INDEX ON is_read,
  INDEX ON created_at
);

-- User preferences
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  notifications_email BOOLEAN DEFAULT true,
  notifications_in_app BOOLEAN DEFAULT true,
  notifications_sms BOOLEAN DEFAULT false,
  theme VARCHAR(20) DEFAULT 'light',
  language VARCHAR(10) DEFAULT 'en',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for common queries
CREATE INDEX idx_users_department_id ON users(department_id);
CREATE INDEX idx_tickets_submitted_by ON tickets(submitted_by);
CREATE INDEX idx_tickets_assigned_to ON tickets(assigned_to);
CREATE INDEX idx_tickets_status_created_at ON tickets(status, created_at DESC);
CREATE INDEX idx_ticket_comments_ticket_id ON ticket_comments(ticket_id);
CREATE INDEX idx_notifications_user_id_is_read ON notifications(user_id, is_read);

-- Insert default data
INSERT INTO departments (name, description) VALUES
  ('Administration', 'City Administration'),
  ('Public Works', 'Roads, utilities, and infrastructure'),
  ('Parks & Recreation', 'Parks and recreation services'),
  ('Police Department', 'Public safety'),
  ('Fire Department', 'Fire and emergency response'),
  ('Planning & Zoning', 'City planning and zoning'),
  ('Finance', 'Financial services');

INSERT INTO ticket_categories (name, description, icon, color) VALUES
  ('Pothole Report', 'Report potholes and road damage', '🚧', '#FF6B6B'),
  ('Street Light', 'Street light issues', '💡', '#FFE66D'),
  ('Parking', 'Parking related issues', '🅿️', '#4ECDC4'),
  ('Noise Complaint', 'Noise disturbance', '🔊', '#FF8C8C'),
  ('Graffiti', 'Graffiti and vandalism', '🎨', '#A8DADC'),
  ('Animal Control', 'Animal related issues', '🐕', '#F4A261'),
  ('Building Issue', 'Building code violations', '🏢', '#2A9D8F'),
  ('Other', 'Other service requests', '❓', '#E9C46A');

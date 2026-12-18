-- ChildShield Complete PostgreSQL Schema
-- Safe to run on a fresh database; for existing databases use database/migrations/001_improve_schema.sql

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL DEFAULT 'parent' CHECK (role IN ('parent', 'police', 'admin')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS missing_children (
    id SERIAL PRIMARY KEY,
    child_name VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 0 AND age <= 18),
    gender VARCHAR(20),
    last_seen_location VARCHAR(255) NOT NULL,
    last_seen_date TIMESTAMP NOT NULL,
    description TEXT,
    photo_url TEXT,
    latitude NUMERIC,
    longitude NUMERIC,
    reported_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'missing' CHECK (status IN ('missing', 'under_investigation', 'found', 'closed')),
    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMP,
    verification_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS child_status_history (
    id SERIAL PRIMARY KEY,
    child_report_id INTEGER NOT NULL REFERENCES missing_children(id) ON DELETE CASCADE,
    changed_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    old_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    notes TEXT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sightings (
    id SERIAL PRIMARY KEY,
    child_report_id INTEGER NOT NULL REFERENCES missing_children(id) ON DELETE CASCADE,
    reported_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    sighting_location VARCHAR(255) NOT NULL,
    sighting_date TIMESTAMP NOT NULL,
    description TEXT,
    contact_info VARCHAR(100),
    latitude NUMERIC,
    longitude NUMERIC,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'dismissed')),
    reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP,
    review_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    child_report_id INTEGER REFERENCES missing_children(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'missing_child',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);
CREATE INDEX IF NOT EXISTS idx_missing_children_reported_by ON missing_children(reported_by);
CREATE INDEX IF NOT EXISTS idx_missing_children_status ON missing_children(status);
CREATE INDEX IF NOT EXISTS idx_missing_children_verification ON missing_children(verification_status);
CREATE INDEX IF NOT EXISTS idx_missing_children_created_at ON missing_children(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_status_history_report_id ON child_status_history(child_report_id);
CREATE INDEX IF NOT EXISTS idx_status_history_changed_at ON child_status_history(changed_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sightings_report_id ON sightings(child_report_id);
CREATE INDEX IF NOT EXISTS idx_sightings_status ON sightings(status);
CREATE INDEX IF NOT EXISTS idx_sightings_reported_by ON sightings(reported_by);
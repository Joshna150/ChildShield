-- Non-destructive incremental migration for existing ChildShield PostgreSQL databases

BEGIN;

-- 1. Users table enhancements
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE users
    ALTER COLUMN phone TYPE VARCHAR(20);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_users_role' AND conrelid = 'users'::regclass
    ) THEN
        ALTER TABLE users
            ADD CONSTRAINT chk_users_role CHECK (role IN ('parent', 'police', 'admin'));
    END IF;
END $$;

-- 2. Missing children table enhancements
ALTER TABLE missing_children
    ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    ADD COLUMN IF NOT EXISTS verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP,
    ADD COLUMN IF NOT EXISTS verification_notes TEXT,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE missing_children
    ALTER COLUMN status SET DEFAULT 'missing',
    ALTER COLUMN status SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_missing_children_age' AND conrelid = 'missing_children'::regclass
    ) THEN
        ALTER TABLE missing_children
            ADD CONSTRAINT chk_missing_children_age CHECK (age >= 0 AND age <= 18);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_missing_children_status' AND conrelid = 'missing_children'::regclass
    ) THEN
        ALTER TABLE missing_children
            ADD CONSTRAINT chk_missing_children_status CHECK (status IN ('missing', 'under_investigation', 'found', 'closed'));
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_missing_children_verification' AND conrelid = 'missing_children'::regclass
    ) THEN
        ALTER TABLE missing_children
            ADD CONSTRAINT chk_missing_children_verification CHECK (verification_status IN ('pending', 'verified', 'rejected'));
    END IF;
END $$;

-- 3. Status history notes column
ALTER TABLE child_status_history
    ADD COLUMN IF NOT EXISTS notes TEXT;

-- 4. Sightings table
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

-- 5. Performance indexes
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

COMMIT;

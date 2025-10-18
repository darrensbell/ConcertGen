
ALTER TABLE dbce_show
ADD COLUMN venue_id uuid
REFERENCES dbce_venue (id);

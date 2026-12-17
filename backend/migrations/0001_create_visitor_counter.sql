CREATE TABLE IF NOT EXISTS visitor_stats (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    total_visits INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO visitor_stats (id, total_visits)
VALUES (1, 0);

-- One-time cleanup: null out page_url values that were saved with the
-- example.com fallback placeholder before the URL-tagging bug was fixed.
-- Safe to run multiple times (idempotent WHERE clause).
UPDATE comments
SET page_url = NULL
WHERE page_url LIKE '%example.com%';

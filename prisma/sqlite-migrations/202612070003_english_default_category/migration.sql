-- Registration created the first category for each account.
UPDATE "Category"
SET "name" = 'Uncategorized'
WHERE "name" = 'Без категории'
  AND rowid IN (SELECT MIN(rowid) FROM "Category" GROUP BY "userId");

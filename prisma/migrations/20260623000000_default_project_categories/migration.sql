-- Seed the recommended default project categories idempotently so fresh
-- production databases (which do not run the development seed) have usable
-- categories immediately available when publishing projects.
INSERT INTO "Category" (
  "id",
  "name",
  "nameKey",
  "slug",
  "displayOrder",
  "isActive",
  "version",
  "createdAt",
  "updatedAt"
)
VALUES
  (gen_random_uuid(), 'Research', 'research', 'research', 0, true, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Software Engineering', 'software engineering', 'software-engineering', 1, true, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'AI/ML', 'ai/ml', 'ai-ml', 2, true, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Data Science', 'data science', 'data-science', 3, true, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'Evolutionary Computation', 'evolutionary computation', 'evolutionary-computation', 4, true, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;

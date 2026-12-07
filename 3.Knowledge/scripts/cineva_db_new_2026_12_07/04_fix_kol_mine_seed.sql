-- Seed HOTS job_application tickets (service_id 19, ref_entity_type = 'job_pickup') for seeded data_t_job_pickup rows
-- so /hots_jobmarketplace/my-applications and /hots_jobmarketplace/admin/jobs/:id/applicants return confirmed/pending applications.
-- Idempotent & atomic.
START TRANSACTION;

INSERT INTO t_ticket (
  ticket_id,
  tenant_id,
  company_id,
  created_by,
  service_id,
  service_name,
  title,
  status,
  revision,
  form_version,
  json_snapshot,
  ref_entity_type,
  ref_entity_id,
  engine_source,
  creation_date,
  last_update
)
SELECT
  CONCAT('JOBAPP-', p.pickup_id),
  7,
  j.company_id,
  p.user_id,
  19,
  'job_application',
  j.title,
  CASE p.pickup_status
    WHEN 'picked' THEN 'approved'
    WHEN 'released' THEN 'rejected'
    WHEN 'cancelled' THEN 'cancelled'
    ELSE 'requested'
  END,
  1,
  1,
  JSON_OBJECT(
    'brief_revision', 1,
    'agreed', JSON_OBJECT(
      'fee_idr', CASE j.job_id WHEN 1001 THEN 100000 WHEN 1002 THEN 150000 ELSE 175000 END,
      'sow', COALESCE(j.description, '')
    ),
    'answers', JSON_ARRAY()
  ),
  'job_pickup',
  CAST(p.pickup_id AS CHAR),
  'cineva_kol',
  COALESCE(p.created_at, NOW()),
  NOW()
FROM data_t_job_pickup p
JOIN t_job_list j ON j.job_id = p.job_id
WHERE j.company_id = 7
ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  title = VALUES(title),
  last_update = NOW();

COMMIT;

-- Published KOL job-post tickets (service_id 20, ref job) so /hots_jobmarketplace/open-jobs lists the open jobs.
-- Idempotent. Run: mysql -u root --host=127.0.0.1 -D cineva_v2 < this file
START TRANSACTION;

-- Keep demo jobs open: push deadlines that already passed into the future.
UPDATE t_job_list SET deadline_at = '2027-01-31 23:59:59' WHERE job_id IN (1001, 1002, 1003) AND deadline_at < NOW();

INSERT INTO t_ticket (ticket_id, tenant_id, company_id, created_by, service_id, service_name, title, status, revision, form_version, json_snapshot, ref_entity_type, ref_entity_id, engine_source)
SELECT CONCAT('JOBPOST-', j.job_id), 7, j.company_id, COALESCE(j.pic_id, 101), 20, 'job_post', j.title, 'published', 1, 1,
  JSON_OBJECT('revision', 1, 'published_by', COALESCE(j.pic_id, 101), 'brief', JSON_OBJECT(
    'sow', j.description,
    'deliverables', JSON_ARRAY('Konten sesuai brief'),
    'deliverable_plan', JSON_ARRAY(JSON_OBJECT('title', 'Konten sesuai brief', 'platform', 'Instagram', 'posting_required', TRUE,
        'deadline', DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 14 DAY), '%Y-%m-%d'), 'output_owner', 'kol')),
    'fee_idr', CASE j.job_id WHEN 1001 THEN 100000 WHEN 1002 THEN 150000 ELSE 175000 END,
    'terms', '', 'niches', JSON_ARRAY('lifestyle'), 'form', JSON_ARRAY())),
  'job', CAST(j.job_id AS CHAR), 'cineva_kol'
FROM t_job_list j
WHERE j.job_id IN (1001, 1002, 1003) AND j.company_id = 7
ON DUPLICATE KEY UPDATE status = 'published', title = VALUES(title);

COMMIT;

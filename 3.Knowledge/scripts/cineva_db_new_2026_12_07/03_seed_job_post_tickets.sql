-- Published KOL job-post tickets (service_id 20, ref job) so /hots_jobmarketplace/open-jobs lists the open jobs.
-- Distinct SOW, deliverable platforms, and niches per Matrix 2026 sample job.
-- Idempotent. Run: mysql -u root --host=127.0.0.1 -D cineva_v2 < this file
START TRANSACTION;

-- Keep demo jobs open: push deadlines that already passed into the future.
UPDATE t_job_list SET deadline_at = '2027-01-31 23:59:59' WHERE job_id IN (1001, 1002, 1003) AND deadline_at < NOW();

INSERT INTO t_ticket (ticket_id, tenant_id, company_id, created_by, service_id, service_name, title, status, revision, form_version, json_snapshot, ref_entity_type, ref_entity_id, engine_source)
SELECT CONCAT('JOBPOST-', j.job_id), 7, j.company_id, COALESCE(j.pic_id, 101), 20, 'job_post', j.title, 'published', 1, 1,
  JSON_OBJECT(
    'revision', 1,
    'published_by', COALESCE(j.pic_id, 101),
    'brief', JSON_OBJECT(
      'sow', CASE j.job_id
        WHEN 1001 THEN 'Buat 1x IG Reels unboxing & first impression IC 100 Liquid (18+ disclaimer wajib) + kirim link checkout produk.'
        WHEN 1002 THEN 'Buat 1x TikTok Video review rasa dingin DJIWA ICE Liquid (durasi 30-45 detik) + 1x IG Story mention akun brand.'
        ELSE 'Buat 1x TikTok Video & 1x IG Reels cross-post review SUGOI ICE + wajib cantumkan tagar kampanye.'
      END,
      'deliverables', CASE j.job_id
        WHEN 1001 THEN JSON_ARRAY('1x IG Reels (18+)', '1x Link Checkout')
        WHEN 1002 THEN JSON_ARRAY('1x TikTok Video', '1x IG Story')
        ELSE JSON_ARRAY('1x TikTok Video', '1x IG Reels')
      END,
      'deliverable_plan', CASE j.job_id
        WHEN 1001 THEN JSON_ARRAY(
          JSON_OBJECT('title', 'IG Reels Review IC 100', 'platform', 'Instagram', 'posting_required', TRUE,
            'deadline', DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 14 DAY), '%Y-%m-%d'), 'output_owner', 'kol')
        )
        WHEN 1002 THEN JSON_ARRAY(
          JSON_OBJECT('title', 'TikTok Video DJIWA ICE', 'platform', 'TikTok', 'posting_required', TRUE,
            'deadline', DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 14 DAY), '%Y-%m-%d'), 'output_owner', 'kol'),
          JSON_OBJECT('title', 'IG Story Mention', 'platform', 'Instagram', 'posting_required', FALSE,
            'deadline', DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 14 DAY), '%Y-%m-%d'), 'output_owner', 'kol')
        )
        ELSE JSON_ARRAY(
          JSON_OBJECT('title', 'TikTok Video SUGOI ICE', 'platform', 'TikTok', 'posting_required', TRUE,
            'deadline', DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 14 DAY), '%Y-%m-%d'), 'output_owner', 'kol'),
          JSON_OBJECT('title', 'IG Reels Mirror Post', 'platform', 'Instagram', 'posting_required', TRUE,
            'deadline', DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 14 DAY), '%Y-%m-%d'), 'output_owner', 'kol')
        )
      END,
      'fee_idr', CASE j.job_id WHEN 1001 THEN 100000 WHEN 1002 THEN 150000 ELSE 175000 END,
      'terms', 'Draft storyline wajib ACC PIC sebelum produksi. Keterlambatan tanpa izin dikenakan penalti 2-10%.',
      'niches', CASE j.job_id
        WHEN 1001 THEN JSON_ARRAY('vape_18plus', 'lifestyle')
        WHEN 1002 THEN JSON_ARRAY('beverage', 'review')
        ELSE JSON_ARRAY('vape_18plus', 'multi_platform')
      END,
      'form', JSON_ARRAY()
    )
  ),
  'job', CAST(j.job_id AS CHAR), 'cineva_kol'
FROM t_job_list j
WHERE j.job_id IN (1001, 1002, 1003) AND j.company_id = 7
ON DUPLICATE KEY UPDATE
  status = 'published',
  title = VALUES(title),
  json_snapshot = VALUES(json_snapshot);

COMMIT;

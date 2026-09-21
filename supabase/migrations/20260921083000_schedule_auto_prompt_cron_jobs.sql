-- Enable pg_cron and pg_net
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Unschedule existing jobs if any to avoid duplicates
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'auto-prompt-pagi') THEN
    PERFORM cron.unschedule('auto-prompt-pagi');
  END IF;
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'auto-prompt-siang') THEN
    PERFORM cron.unschedule('auto-prompt-siang');
  END IF;
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'auto-prompt-sore') THEN
    PERFORM cron.unschedule('auto-prompt-sore');
  END IF;
END $$;

-- 1. Pagi: 02:00 UTC = 09:00 WIB
SELECT cron.schedule(
  'auto-prompt-pagi',
  '0 2 * * *',
  $cron$
  SELECT net.http_post(
    url := 'https://vcdetvaxofphwdcsecos.supabase.co/functions/v1/auto-generate-prompt',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjZGV0dmF4b2ZwaHdkY3NlY29zIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTMwMTAyMSwiZXhwIjoyMTA0ODc3MDIxfQ.nZd4zcLOtQ0N3ZDcxaVB1wfKAcodPY9ksPw2Yi1jI1I'
    ),
    body := jsonb_build_object('time_slot', 'pagi')
  );
  $cron$
);

-- 2. Siang: 05:00 UTC = 12:00 WIB
SELECT cron.schedule(
  'auto-prompt-siang',
  '0 5 * * *',
  $cron$
  SELECT net.http_post(
    url := 'https://vcdetvaxofphwdcsecos.supabase.co/functions/v1/auto-generate-prompt',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjZGV0dmF4b2ZwaHdkY3NlY29zIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTMwMTAyMSwiZXhwIjoyMTA0ODc3MDIxfQ.nZd4zcLOtQ0N3ZDcxaVB1wfKAcodPY9ksPw2Yi1jI1I'
    ),
    body := jsonb_build_object('time_slot', 'siang')
  );
  $cron$
);

-- 3. Sore: 09:00 UTC = 16:00 WIB
SELECT cron.schedule(
  'auto-prompt-sore',
  '0 9 * * *',
  $cron$
  SELECT net.http_post(
    url := 'https://vcdetvaxofphwdcsecos.supabase.co/functions/v1/auto-generate-prompt',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjZGV0dmF4b2ZwaHdkY3NlY29zIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4OTMwMTAyMSwiZXhwIjoyMTA0ODc3MDIxfQ.nZd4zcLOtQ0N3ZDcxaVB1wfKAcodPY9ksPw2Yi1jI1I'
    ),
    body := jsonb_build_object('time_slot', 'sore')
  );
  $cron$
);

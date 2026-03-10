
CREATE OR REPLACE FUNCTION public.get_contest_leaderboard(p_contest_id uuid)
RETURNS TABLE (
  rank bigint,
  name text,
  total_points bigint,
  affiliate_id uuid
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH contest AS (
    SELECT start_date, end_date FROM affiliate_contests WHERE id = p_contest_id
  ),
  contest_product_ids AS (
    SELECT product_id FROM affiliate_contest_products WHERE contest_id = p_contest_id
  ),
  scores AS (
    SELECT
      ac.affiliate_id,
      SUM(ac.points)::bigint AS total_points
    FROM affiliate_conversions ac, contest c
    WHERE ac.product_id IN (SELECT product_id FROM contest_product_ids)
      AND ac.status IN ('approved', 'paid')
      AND ac.created_at >= c.start_date
      AND ac.created_at <= c.end_date
    GROUP BY ac.affiliate_id
  )
  SELECT
    ROW_NUMBER() OVER (ORDER BY s.total_points DESC) AS rank,
    COALESCE(mp.full_name, ap.referral_code, '-') AS name,
    s.total_points,
    s.affiliate_id
  FROM scores s
  JOIN affiliate_profiles ap ON ap.id = s.affiliate_id
  LEFT JOIN member_profiles mp ON mp.user_id = ap.user_id
  ORDER BY s.total_points DESC;
$$;

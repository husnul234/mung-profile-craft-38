

# Enrich Admin Dashboard

Add three new sections below the existing stat cards.

## 1. Views & Clicks Trend Chart (7 days)
- Query `analytics_views` and `analytics_clicks` grouped by date for last 7 days
- Display as a line chart using Recharts (`ChartContainer` from `src/components/ui/chart.tsx`)
- Two lines: Views (blue) and Clicks (orange)
- X-axis: date, Y-axis: count

## 2. Top Content (Most Clicked)
- Query `analytics_clicks` for last 7 days, group by `item_title` + `section_name`, count, order desc, limit 10
- Display as a simple ranked table/list with position number, title, section badge, and click count

## 3. Member Stats & Recent Signups
- Query `member_profiles` for total count and count where `created_at >= today`
- Query last 5 `member_profiles` ordered by `created_at desc`
- Display: two mini stat cards (Total Members, New Today) + a list of recent signups with name and date

## File Changes

### `src/pages/AdminDashboard.tsx`
- Add 3 new `useQuery` hooks for trend data, top content, and member stats
- Add Recharts line chart section using existing `ChartContainer`
- Add top content list in a Card
- Add member stats cards + recent signups list in a Card
- Import `ChartContainer`, `ChartTooltip`, `ChartTooltipContent` from chart.tsx
- Import `LineChart`, `Line`, `XAxis`, `YAxis` from recharts

No database changes needed — all data comes from existing tables with existing RLS policies.


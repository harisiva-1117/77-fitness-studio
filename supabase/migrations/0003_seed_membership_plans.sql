-- Seed provisional membership plans for HARISIVA77 GYM.
-- IMPORTANT: Prices are provisional/demo values in INR. Confirm actual business rates before launch.
-- No fabricated customer records or testimonials are inserted.

insert into public.membership_plans (name, description, price_inr, billing_period, features, is_active, is_featured, display_order)
values
  (
    'Foundation',
    'Full floor access for people who just want to train. (Provisional pricing)',
    1499.00,
    'month',
    '["Full equipment access", "Standard hours (6am–9pm)", "Locker room & showers", "Free fitness assessment"]'::jsonb,
    true,
    false,
    1
  ),
  (
    'Performance',
    'Everything in Foundation, plus classes and extended access. (Provisional pricing)',
    2499.00,
    'month',
    '["Everything in Foundation", "All group classes", "Extended hours (5am–11pm)", "2 guest passes / month", "Nutrition consultation"]'::jsonb,
    true,
    true,
    2
  ),
  (
    'Elite',
    'Full access plus dedicated one-on-one coaching. (Provisional pricing)',
    3999.00,
    'month',
    '["Everything in Performance", "4 personal training sessions / month", "Priority class booking", "Recovery suite access", "Unlimited guest passes"]'::jsonb,
    true,
    false,
    3
  )
on conflict (name) do update set
  description = excluded.description,
  price_inr = excluded.price_inr,
  billing_period = excluded.billing_period,
  features = excluded.features,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured,
  display_order = excluded.display_order,
  updated_at = now();

insert into public.gym_settings (setting_key, setting_value)
values
  ('pricing_notice', '{"message":"Membership prices are provisional INR demo values. Confirm actual HARISIVA77 GYM rates before launch.","currency":"INR","provisional":true}'::jsonb)
on conflict (setting_key) do update set
  setting_value = excluded.setting_value,
  updated_at = now();

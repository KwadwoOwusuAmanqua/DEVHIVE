-- DevHIVE Plans Population Script
-- Insert statements for the plans table

-- Clear existing plans (optional - uncomment if you want to reset)
-- DELETE FROM plans;

-- Insert Basic Monthly Plan (25 GHS per month)
INSERT INTO plans
    (name, description, price, duration_days, currency, is_active, features, plan_type)
VALUES
    (
        'Basic Monthly',
        'Access to all basic features including code execution, project management, and learning materials',
        25.00,
        30,
        'GHS',
        true,
        '["Code Execution", "Project Management", "Learning Materials", "Community Access", "Basic Support"]',
        'BASIC'
);

-- Insert 6-Month Plan (120 GHS for 6 months)
INSERT INTO plans
    (name, description, price, duration_days, currency, is_active, features, plan_type)
VALUES
    (
        'Premium 6-Month',
        'Enhanced features with priority support, advanced analytics, and exclusive content',
        120.00,
        180,
        'GHS',
        true,
        '["Code Execution", "Project Management", "Learning Materials", "Community Access", "Priority Support", "Advanced Analytics", "Exclusive Content", "Custom Themes", "API Access"]',
        'PREMIUM'
);

-- Insert Annual Plan (200 GHS for 1 year)
INSERT INTO plans
    (name, description, price, duration_days, currency, is_active, features, plan_type)
VALUES
    (
        'Enterprise Annual',
        'Complete access to all features including enterprise tools, dedicated support, and custom integrations',
        200.00,
        365,
        'GHS',
        true,
        '["Code Execution", "Project Management", "Learning Materials", "Community Access", "Dedicated Support", "Advanced Analytics", "Exclusive Content", "Custom Themes", "API Access", "Enterprise Tools", "Custom Integrations", "White-label Options", "Advanced Security"]',
        'ENTERPRISE'
);

-- Verify the inserts
SELECT *
FROM plans
ORDER BY price ASC;
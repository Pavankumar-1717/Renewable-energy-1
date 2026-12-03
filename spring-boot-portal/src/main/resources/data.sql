INSERT IGNORE INTO roles (id, name) VALUES (1, 'USER'), (2, 'ADMIN');

INSERT INTO renewable_articles (title, energy_type, summary, content, author_name)
SELECT 'How Grid-Tied Rooftop Solar Works Under Net Metering', 'SOLAR',
       'Understand photovoltaic conversion, inverter synchronization, and net metering credits.',
       'Photovoltaic panels generate DC power converted into grid-synchronized AC power by an inverter. Surplus daytime generation feeds back through a bidirectional meter.',
       'Dr. Meera Deshmukh'
WHERE NOT EXISTS (SELECT 1 FROM renewable_articles LIMIT 1);

INSERT INTO community_projects (title, category, description, location, capacity_kw, status, progress_percent)
SELECT 'Academic Block B 25 kW Rooftop Solar Array', 'Rooftop Solar',
       'Grid-connected rooftop solar PV installation powering smart classrooms and labs.',
       'Main Engineering Campus, Block B', 25.00, 'IN_PROGRESS', 72
WHERE NOT EXISTS (SELECT 1 FROM community_projects LIMIT 1);

INSERT INTO community_events (title, category, event_date, event_time, location, description, max_capacity)
SELECT 'Hands-On Rooftop Solar & Net Metering Workshop', 'Workshop', '2026-12-18',
       '10:00 AM - 01:30 PM', 'Renewable Energy Lab & Central Courtyard',
       'Live solar hardware walkthrough and PM Surya Ghar portal registration guidance.', 80
WHERE NOT EXISTS (SELECT 1 FROM community_events LIMIT 1);

INSERT INTO news_updates (title, category, summary, body, source_label)
SELECT 'PM Surya Ghar Direct Benefit Subsidy Guide', 'Government Policy',
       'Residential households receive ₹30,000 for 1 kW, ₹60,000 for 2 kW, and up to ₹78,000 for 3 kW+ via pmsuryaghar.gov.in.',
       'Applications are processed via pmsuryaghar.gov.in with DISCOM technical feasibility and empanelled vendor commissioning.',
       'MNRE / pmsuryaghar.gov.in'
WHERE NOT EXISTS (SELECT 1 FROM news_updates LIMIT 1);

INSERT INTO quiz_questions (topic, question, option_a, option_b, option_c, option_d, correct_index, points_value)
SELECT 'Government Schemes',
       'What is the maximum residential subsidy cap under PM Surya Ghar for systems of 3 kW or above?',
       'Rs. 30,000', 'Rs. 60,000', 'Rs. 78,000', 'Rs. 1,20,000', 2, 20
WHERE NOT EXISTS (SELECT 1 FROM quiz_questions LIMIT 1);

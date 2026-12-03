import { db } from './db.ts';

export function seedDemonstrationData(): void {
  const articleCount = (db.prepare('SELECT COUNT(*) as count FROM articles').get() as { count: number }).count;
  if (articleCount === 0) {
    const insertArticle = db.prepare(
      'INSERT INTO articles (title, energy_type, summary, content, reading_minutes, author_name) VALUES (?, ?, ?, ?, ?, ?)'
    );

    insertArticle.run(
      'How Grid-Tied Rooftop Solar Works Under Net Metering',
      'SOLAR',
      'Understand how photovoltaic cells convert daylight into DC power, how inverters synchronize with your utility meter, and how surplus daytime units offset evening bills.',
      'Photovoltaic modules use silicon semiconductor junctions to release electrons when sunlight strikes the cell surface, producing direct current (DC). A grid-tied inverter converts DC electricity into utility-synchronized alternating current (AC) at 230V/50Hz. During bright midday hours, unused electricity flows back to the local distribution network through a bidirectional net meter, earning unit credits that reduce your monthly electricity bill.',
      5,
      'Dr. Meera Deshmukh, Solar Engineering Lead'
    );
    insertArticle.run(
      'Sizing Solar Arrays for Residential Roofs & Shading Audits',
      'SOLAR',
      'Practical guidelines on estimating usable shadow-free roof area, south-facing tilt angles, and matching kW capacity to sanctioned DISCOM load.',
      'A typical 1 kW monocrystalline PERC solar array requires roughly 80 to 100 square feet of unshaded rooftop space. In India, panels should generally face true south at a tilt angle close to your local latitude (15°–28°) for maximum annual yield. Always check parapet walls, water tanks, and neighbouring trees between 9:00 AM and 4:00 PM before finalizing panel placement.',
      4,
      'Rohan Kulkarni, Energy Auditor'
    );
    insertArticle.run(
      'Aerodynamics of Wind Turbines & Community Micro-Wind Suitability',
      'WIND',
      'Learn how horizontal-axis blades capture kinetic energy from wind shear and why site wind-speed surveys determine real-world output.',
      'Wind power scales with the cube of wind speed—meaning doubling wind speed increases available energy eightfold. Modern three-blade turbines use aerodynamic lift across twisted airfoil blades to spin a low-speed rotor shaft connected via a gearbox or direct-drive generator. Because urban rooftops often suffer from turbulence, wind installations thrive on open ridges, coastal corridors, and rural feeder hubs.',
      5,
      'Ananya Iyer, Wind Systems Researcher'
    );
    insertArticle.run(
      'Run-of-River Small Hydropower for Rural Microgrids',
      'HYDRO',
      'Explore how low-head micro-hydro turbines generate dependable baseload electricity from canal drops and mountain streams without large dams.',
      'Unlike massive storage reservoirs, run-of-river small hydropower diverts a portion of flowing water through a forebay tank and penstock pipe to spin a Pelton or cross-flow turbine before returning water cleanly to the stream. Because water flows continuously, small hydro plants achieve high capacity factors (50%–75%) and pair effectively with daytime solar installations.',
      6,
      'Prof. Arvind Nair, Civil & Hydro Lab'
    );
    insertArticle.run(
      'Anaerobic Biogas Digesters & Agricultural Residue Valorization',
      'BIOMASS',
      'How community biogas plants turn dairy manure, kitchen organics, and crop residues into clean cooking gas, electricity, and nutrient-rich bio-slurry.',
      'In sealed anaerobic digesters, methanogenic bacteria break down wet organic waste in the absence of oxygen, producing methane-rich biogas (55%–65% CH4). Communities use purified biogas for clean cooking fuel or dual-fuel generators while returning nitrogen-rich digestate slurry to local farms as organic fertilizer—cutting both indoor smoke and open-field stubble burning.',
      5,
      'Kavita Joshi, Bioenergy Coordinator'
    );
    insertArticle.run(
      'Geothermal Heat Pumps & Subsurface Direct-Use Thermal Systems',
      'GEOTHERMAL',
      'Discover how ground-source heat exchange stabilizes indoor temperatures year-round and how deep geothermal reservoirs generate baseload steam.',
      'Even just 3 to 5 meters underground, earth temperatures remain remarkably stable throughout summer heatwaves and winter nights. Ground-source heat pumps circulate fluid through buried loops to reject indoor heat into cooler soil during summer and extract warmth during winter, cutting HVAC electricity consumption by 35% to 50% compared to conventional air conditioners.',
      4,
      'Dr. Siddharth Rao, Thermal Systems'
    );
    insertArticle.run(
      'Ten High-Impact Appliance & Standby Conservation Habits',
      'CONSERVATION',
      'Actionable steps for households and student hostels to trim monthly kWh usage by 18%–25% before sizing any renewable installation.',
      'Set inverter air conditioners to 24°C–25°C instead of 18°C to cut compressor energy draw by up to 24%. Replace old ceiling fans with 28W BLDC motors (saving ~45W per fan), switch all halogen/CFL bulbs to high-efficacy LEDs, clean refrigerator condenser coils every six months, and eliminate phantom loads from set-top boxes and chargers via smart power strips.',
      3,
      'Campus Sustainability Cell'
    );
  }

  const projectCount = (db.prepare('SELECT COUNT(*) as count FROM projects').get() as { count: number }).count;
  if (projectCount === 0) {
    const insertProject = db.prepare(
      'INSERT INTO projects (title, category, description, location, capacity_kw, status, progress_percent) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    insertProject.run(
      'Academic Block B 25 kW Rooftop Solar Array',
      'Rooftop Solar',
      'Grid-connected monocrystalline rooftop PV system powering computer labs, smart classrooms, and library HVAC with net-metering export during weekend recesses.',
      'Main Engineering Campus, Block B',
      25,
      'IN_PROGRESS',
      72
    );
    insertProject.run(
      'Ward 4 Solar LED Streetlight Corridor',
      'Solar Streetlights',
      'Installation of 48 standalone dusk-to-dawn LiFePO4 battery-backed solar LED streetlights along pedestrian walkways and bus stops.',
      'Greenway Colony & Hostel Road',
      7.2,
      'COMPLETED',
      100
    );
    insertProject.run(
      'Community Farm Solar Water Pumping Station',
      'Solar Water Pumps',
      'Replacing diesel irrigation pumps with a 5 HP DC solar submersible pump serving 14 smallholder vegetable plots and campus demonstration gardens.',
      'East Panchayat Irrigation Tank',
      4.8,
      'IN_PROGRESS',
      55
    );
    insertProject.run(
      'Neighborhood Clean Energy Literacy Drive',
      'Awareness Campaign',
      'Door-to-door electricity audit clinics, Marathi/Hindi/English PM Surya Ghar application helpdesks, and school energy conservation workshops.',
      '5 Surrounding Wards',
      0,
      'PLANNING',
      35
    );
  }

  const eventCount = (db.prepare('SELECT COUNT(*) as count FROM events').get() as { count: number }).count;
  if (eventCount === 0) {
    const insertEvent = db.prepare(
      'INSERT INTO events (title, category, event_date, event_time, location, description, max_capacity, is_past, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );

    insertEvent.run(
      'Hands-On Rooftop Solar & Net Metering Workshop',
      'Workshop',
      '2026-12-18',
      '10:00 AM – 01:30 PM',
      'Renewable Energy Lab & Central Courtyard',
      'Live demonstration of monocrystalline panels, string inverters, DC/AC surge protection, and step-by-step PM Surya Ghar portal registration walkthrough.',
      80,
      0,
      '/src/assets/images/event_solar_workshop_1796305307325.jpg'
    );
    insertEvent.run(
      'Community Home Energy Audit & Bill Clinic',
      'Awareness Program',
      '2026-12-26',
      '04:00 PM – 06:30 PM',
      'Community Civic Hall, Sector 3',
      'Bring your latest DISCOM electricity bill for personalized load-reduction tips, BLDC fan comparisons, and rooftop solar feasibility estimates.',
      60,
      0,
      '/src/assets/images/hero_solar_community_1796305305298.jpg'
    );
    insertEvent.run(
      'Campus Clean Energy Hackathon & Biogas Field Visit',
      'Environmental Campaign',
      '2027-01-09',
      '09:30 AM – 04:00 PM',
      'Innovation Auditorium & Panchayat Biogas Unit',
      'Student-community collaborative sprint designing micro-grid monitoring tools and visiting the operational anaerobic biogas facility.',
      100,
      0,
      '/src/assets/images/energy_biomass_plant_1796305307348.jpg'
    );
    insertEvent.run(
      'Solar Streetlight Commissioning & Safety Walk',
      'Previous Gallery',
      '2026-10-14',
      '05:30 PM – 07:30 PM',
      'Ward 4 Pedestrian Corridor',
      'Inauguration of 48 newly installed LiFePO4 solar streetlights with student volunteers testing lux levels and pole earthing.',
      75,
      1,
      '/src/assets/images/event_solar_workshop_1796305307325.jpg'
    );
    insertEvent.run(
      'Monsoon Micro-Hydro & Wind Awareness Seminar',
      'Previous Gallery',
      '2026-09-05',
      '11:00 AM – 02:00 PM',
      'Civil Engineering Seminar Hall',
      'Guest lecture by regional renewable energy engineers covering small hydro canal drops and wind corridor integration.',
      120,
      1,
      '/src/assets/images/energy_hydro_dam_1796305306122.jpg'
    );
  }

  const newsCount = (db.prepare('SELECT COUNT(*) as count FROM news').get() as { count: number }).count;
  if (newsCount === 0) {
    const insertNews = db.prepare(
      'INSERT INTO news (title, category, summary, body, source_label, author_name) VALUES (?, ?, ?, ?, ?, ?)'
    );

    insertNews.run(
      'PM Surya Ghar Direct Benefit Subsidy Guide for Residents',
      'Government Policy',
      'Residents applying through pmsuryaghar.gov.in receive ₹30,000 for 1 kW, ₹60,000 for 2 kW, and up to ₹78,000 for 3 kW or larger residential rooftop systems.',
      'Under the PM Surya Ghar: Muft Bijli Yojana, Central Financial Assistance (CFA) is credited directly to the consumer bank account after DISCOM feasibility approval, installation via an empanelled vendor, and joint commissioning inspection. Group Housing Societies and RWAs are also eligible for ₹18,000 per kW for common facilities up to 500 kW.',
      'MNRE / pmsuryaghar.gov.in',
      'Policy Desk'
    );
    insertNews.run(
      'Block B Solar Roof Reaches 72% Structural Completion',
      'Community Update',
      'Galvanized elevated mounting structures and DC combiner boxes are installed; inverter synchronization is scheduled for next month.',
      'Our campus engineering team and 18 student volunteers completed torque checks across 48 solar mounting rails on Block B. Once net metering inspection concludes, the 25 kW plant is projected to offset ~3,100 kWh monthly.',
      'Campus Energy Committee',
      'Project Coordinator'
    );
    insertNews.run(
      'Switching to BLDC Ceiling Fans Cuts Summer Hostel Peak Load',
      'Energy Conservation',
      'Replacing 75W induction ceiling fans with 28W brushless DC fans lowers continuous cooling electricity draw by over 60%.',
      'A six-month energy audit across two campus wings showed that lighting and fan retrofits pay back their equipment cost within 14 months even before solar generation is added.',
      'Energy Audit Cell',
      'Audit Lead'
    );
    insertNews.run(
      'Why Bidirectional Net Meters Matter for Rooftop Prosumers',
      'Solar Technology',
      'Bidirectional meters measure both imported grid electricity and exported daytime solar surplus so bills reflect only net consumption.',
      'Before commissioning a grid-tied rooftop plant, consumers submit a feasibility and net-metering request via their local DISCOM portal. Ensuring your consumer name matches your Aadhaar and bank passbook prevents disbursement delays.',
      'Technical Brief',
      'Grid Integration Team'
    );
  }

  const notifCount = (db.prepare('SELECT COUNT(*) as count FROM notifications').get() as { count: number }).count;
  if (notifCount === 0) {
    const insertNotif = db.prepare(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
    );
    insertNotif.run(
      null,
      'Upcoming Solar Workshop on Dec 18',
      'Registration is open for the Hands-On Rooftop Solar & Net Metering Workshop at the Central Courtyard.',
      'EVENT'
    );
    insertNotif.run(
      null,
      'New PM Surya Ghar Checklist Published',
      'Review the verified document checklist and official pmsuryaghar.gov.in steps in the Government Schemes module.',
      'SCHEME'
    );
  }

  const quizCount = (db.prepare('SELECT COUNT(*) as count FROM quiz_questions').get() as { count: number }).count;
  if (quizCount === 0) {
    const insertQuiz = db.prepare(
      'INSERT INTO quiz_questions (topic, question, options_json, correct_index, explanation, points_value) VALUES (?, ?, ?, ?, ?, ?)'
    );

    insertQuiz.run(
      'Solar Energy',
      'What does a grid-tied solar inverter convert photovoltaic electricity into?',
      JSON.stringify([
        'High-pressure steam for turbines',
        'Direct current (DC) to grid-synchronized alternating current (AC)',
        'Alternating current (AC) to direct current (DC)',
        'Hydrogen gas for storage tanks'
      ]),
      1,
      'Solar panels generate DC electricity, which the inverter converts into AC synchronized with your home and utility grid.',
      20
    );
    insertQuiz.run(
      'Government Schemes',
      'Under PM Surya Ghar: Muft Bijli Yojana, what is the maximum Central Financial Assistance (CFA) cap for a residential household system of 3 kW or above?',
      JSON.stringify([
        '₹30,000',
        '₹60,000',
        '₹78,000',
        '₹1,20,000'
      ]),
      2,
      'The residential CFA subsidy provides ₹30,000 for 1 kW, ₹60,000 for 2 kW, and is capped at ₹78,000 for systems of 3 kW or higher.',
      20
    );
    insertQuiz.run(
      'Wind Energy',
      'If wind speed doubles at a turbine site, by what factor does the theoretical wind power available increase?',
      JSON.stringify([
        '2 times',
        '4 times',
        '6 times',
        '8 times'
      ]),
      3,
      'Wind power is proportional to the cube of wind velocity (v³), so doubling wind speed increases available power by 2³ = 8 times.',
      20
    );
    insertQuiz.run(
      'Energy Conservation',
      'Which ceiling fan motor technology consumes roughly 28W instead of 70–75W at full speed?',
      JSON.stringify([
        'Shaded-pole AC motor',
        'Brushless DC (BLDC) motor',
        'Universal series motor',
        'Split-phase induction motor'
      ]),
      1,
      'BLDC ceiling fans use permanent magnets and electronic commutation, saving roughly 60% electricity compared to standard induction fans.',
      15
    );
    insertQuiz.run(
      'Biomass Energy',
      'Which primary combustible gas is produced in an anaerobic biogas digester?',
      JSON.stringify([
        'Methane (CH4)',
        'Nitrous Oxide (N2O)',
        'Argon (Ar)',
        'Sulfur Dioxide (SO2)'
      ]),
      0,
      'Anaerobic digestion breaks down organic waste without oxygen to produce biogas composed primarily of methane (55%–65%) and CO2.',
      15
    );
    insertQuiz.run(
      'Hydropower',
      'What characterizes a "run-of-river" small hydropower installation?',
      JSON.stringify([
        'It requires flooding a massive valley reservoir',
        'It channels natural river flow through a penstock and turbine without large storage dams',
        'It operates only using ocean tides',
        'It relies on boiling groundwater'
      ]),
      1,
      'Run-of-river hydro harnesses continuous river elevation drop with minimal reservoir footprint, returning water back downstream.',
      15
    );
  }
}

// Single source of truth for all résumé content.
// Structural data (dates, stacks, links) is shared; prose lives in `text.en` / `text.hi`.
// Anything missing in `hi` falls back to `en` automatically (see useContent).

export const CAREER_START = new Date(2020, 7, 1);

export const yearsOfExperience = () => Math.floor((Date.now() - CAREER_START.getTime()) / (365.25 * 24 * 3600 * 1000));

export const profile = {
   name: 'Sachin Yadav',
   role: 'Senior Full-Stack Engineer',
   location: 'Bengaluru, India',
   email: 'sachin2704.yadav@gmail.com',
   phone: '+91 93217 04313',
   phoneHref: 'tel:+919321704313',
   linkedin: 'https://www.linkedin.com/in/sachin-yadav-b57426141/',
   github: 'https://github.com/sachinyadav2704',
   site: 'https://sachin-yadav-portfolio-mern.netlify.app',
   // Drop a new PDF into /public and update these two lines; every download button uses them.
   resume: '/Sachin-Yadav-Full-Stack-Engineer-Resume.pdf',
   resumeFileName: 'Sachin-Yadav-Full-Stack-Engineer-Resume.pdf',
   // Set to a string like '30 days' to show notice period on the recruiter card; null hides it.
   noticePeriod: null,
   education: { school: 'SRM Institute of Science and Technology, Delhi NCR', degree: 'B.Tech, Computer Science and Engineering', period: '2016 – 2020', score: '78%' },
};

export const experience = [
   {
      id: 'mphasis',
      company: 'Mphasis',
      client: 'HP',
      start: '2025-07',
      end: null,
      roles: [
         {
            id: 'mphasis-sse',
            start: '2025-07',
            end: null,
            stack: ['Retool', 'Retool Workflows', 'JavaScript', 'SQL', 'PostgreSQL', 'REST APIs'],
            projects: ['cxe-360', 'lease-360'],
         },
      ],
   },
   {
      id: 'jio',
      company: 'Jio Platforms Limited',
      start: '2020-08',
      end: '2025-06',
      roles: [
         {
            id: 'jio-fs',
            start: '2023-09',
            end: '2025-06',
            stack: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'OAuth2.0', 'RBAC'],
            projects: ['jiofit'],
         },
         {
            id: 'jio-react',
            start: '2020-08',
            end: '2023-08',
            stack: ['React', 'Redux', 'JavaScript', 'Node.js', 'MongoDB', 'Ant Design', 'Material UI'],
            projects: ['jio-reels', 'audience-portal', 'jio-unified-ads'],
         },
      ],
   },
];

export const projects = [
   {
      slug: 'cxe-360',
      org: 'HP · via Mphasis',
      years: '2025 – now',
      category: 'internal',
      visual: 'checklist',
      stack: ['Retool', 'JavaScript', 'SQL', 'PostgreSQL', 'REST APIs', 'Retool Workflows'],
      links: [],
      nda: true,
   },
   {
      slug: 'jiofit',
      org: 'Jio Platforms',
      years: '2023 – 2025',
      category: 'fullstack',
      visual: 'admin',
      stack: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'OAuth2.0', 'RBAC'],
      links: [{ label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.jio.jiofit' }],
      nda: true,
      snippet: `// Illustrative pattern: RBAC + standard error codes
const requireRole = (...roles) => (req, res, next) => {
  if (!req.auth?.token) return next(new AppError('AUTH_401_TOKEN_MISSING'));
  if (!roles.includes(req.auth.role)) return next(new AppError('AUTH_403_FORBIDDEN'));
  next();
};

router.patch('/admin/workouts/:id', requireRole('admin', 'editor'), updateWorkout);

// Every client gets the same error shape
app.use((err, req, res, next) =>
  res.status(err.status).json({ code: err.code, message: err.message })
);`,
   },
   {
      slug: 'jio-reels',
      org: 'Jio Platforms',
      years: '2020 – 2023',
      category: 'frontend',
      visual: 'dashboard',
      stack: ['React', 'Redux', 'JavaScript', 'REST APIs'],
      links: [{ label: 'Live portal', href: 'https://portal-g.instreamo.jio.com/' }],
      nda: true,
      snippet: `// Illustrative pattern: filter-driven table with dynamic columns
const columns = useMemo(
  () => allColumns.filter((col) => visibleKeys.includes(col.key)),
  [allColumns, visibleKeys]
);

const { data, loading } = useJobs(filters); // refetches when filters change

return <Table columns={columns} dataSource={data} loading={loading} />;`,
   },
   {
      slug: 'lease-360',
      org: 'HP · via Mphasis',
      years: '2025 – now',
      category: 'internal',
      visual: 'table',
      stack: ['Retool', 'JavaScript', 'SQL', 'PostgreSQL', 'REST APIs'],
      links: [],
      nda: true,
   },
   {
      slug: 'audience-portal',
      org: 'Jio Platforms',
      years: '2020 – 2023',
      category: 'fullstack',
      visual: 'audience',
      stack: ['React', 'Node.js', 'MongoDB'],
      links: [],
      nda: true,
   },
   {
      slug: 'jio-unified-ads',
      org: 'Jio Platforms',
      years: '2020 – 2023',
      category: 'frontend',
      visual: 'campaign',
      stack: ['React', 'JavaScript'],
      links: [{ label: 'Live site', href: 'https://jioads.jio.com/' }],
      nda: true,
   },
];

export const skillGroups = [
   { id: 'core', items: ['JavaScript', 'TypeScript', 'React', 'Redux', 'Node.js', 'Express'] },
   { id: 'frontend', items: ['HTML5', 'CSS3', 'Ant Design', 'Material UI', 'Tailwind CSS'] },
   { id: 'data', items: ['MongoDB', 'PostgreSQL', 'SQL'] },
   { id: 'security', items: ['REST APIs', 'OAuth2.0', 'JWT', 'RBAC'] },
   { id: 'tools', items: ['Retool', 'Retool Workflows', 'Git', 'Postman', 'Jira', 'VS Code'] },
   { id: 'process', items: ['Agile/Scrum', 'Mentoring', 'Code reviews'] },
];

// Paste real LinkedIn recommendations here. The section stays hidden until this has at least one entry.
// {
//    quote: 'Sachin owned the JioFit backend end to end…',
//    name: 'Full Name',
//    title: 'Engineering Manager, Jio Platforms',
//    relation: 'Managed Sachin directly',
//    link: 'https://www.linkedin.com/in/sachin-yadav-b57426141/details/recommendations/',
// },
export const testimonials = [];

const en = {
   summary:
      'Senior Full-Stack Engineer with {{years}}+ years building production web apps in React, TypeScript, Node.js, Express, MongoDB and SQL. I own features from the data query and API through to the UI, including OAuth2.0, role-based access control, data exports and analytics dashboards.',
   pitch:
      "Sachin Yadav, Senior Full-Stack Engineer, Bengaluru. {{years}}+ years building production web apps in React, TypeScript, Node.js, MongoDB and SQL. Currently at Mphasis building HP's internal portals (CXE 360, Lease 360) in Retool with SQL/PostgreSQL and REST APIs. Previously 5 years at Jio Platforms (Assistant Manager, promoted to Deputy Manager): built the JioFit admin platform full-stack with OAuth2.0 and RBAC, and the Jio Reels (Instreamo) publisher portal in React/Redux. Mentored 3+ developers. Portfolio: {{site}}",
   about: [
      "I started at Jio Platforms in 2020 as a React developer and spent five years there, shipping ad-tech portals like Jio Reels (Instreamo) and Jio Unified Ads, then moving to full-stack ownership on JioFit, where I built the admin frontend and the Node.js/MongoDB backend behind it. Along the way I was promoted from Assistant Manager to Deputy Manager.",
      "Today I'm a Senior Software Engineer at Mphasis, building HP's internal business portals. The tools changed (Retool, SQL/PostgreSQL, Retool Workflows) but the job didn't: understand how people actually work, then own the page from the query to the pixel.",
   ],
   principles: [
      { title: 'Own the whole slice', body: 'Data query, API, auth, page logic and UI. I would rather ship one page end to end than hand off five halves.' },
      { title: 'Secure by default', body: 'OAuth2.0, RBAC and a predictable error contract belong in the first version, not the third.' },
      { title: 'Leave it better', body: 'Migrated Jio web platforms from Material UI to Ant Design and turned legacy code into reusable components.' },
      { title: 'Grow the team', body: 'Mentored 3+ junior developers on coding practices and modern JavaScript in an Agile/Scrum setup.' },
   ],
   roles: {
      'mphasis-sse': {
         title: 'Senior Software Engineer',
         summary: "Building HP's internal business portals in Retool: JavaScript for page logic, SQL/PostgreSQL queries and external REST APIs as data sources, and Retool Workflows for backend jobs.",
         bullets: [
            "Built five UI pages in CXE 360, HP's one-stop portal for account, onboarding, contract, order-acceptance and invoice management: Master Agreements, Provider Contracts, Asset Deployment, Order Acceptance Checklist and Release Notes.",
            'Owned each page end to end, from SQL/PostgreSQL queries and API calls to JavaScript page logic and UI.',
            "Built the CBA Leasing and Release Notes pages in Lease 360, HP's single hub for leasing tools and lease-deal data, and reworked the legacy leasing pages.",
            'Built Retool Workflows that generate CSV/Excel exports based on the filters users select in the UI.',
            'Integrated external REST APIs as data sources and processed their responses in JavaScript for display.',
         ],
      },
      'jio-fs': {
         title: 'Full-Stack Developer',
         summary: 'Moved from frontend to full-stack ownership of the JioFit platform.',
         bullets: [
            'Built the JioFit admin platform full-stack: a React and TypeScript admin frontend, plus the Node.js, Express and MongoDB backend for the App and Admin, including CRUD APIs and database query optimisation.',
            'Secured and standardised JioFit APIs with OAuth2.0 token-based access, role-based access control (RBAC) and a custom error-code system.',
         ],
      },
      'jio-react': {
         title: 'React Developer',
         summary: 'Built publisher, audience and campaign portals across Jio’s ad-tech platforms.',
         bullets: [
            'Independently built the Jio Reels (Instreamo) frontend pages (Channel, Job, Analytics, Dashboard) in React.js and Redux, with filter-driven tables, dynamic columns and interactive dashboards.',
            'Developed the Dashboard, Audience Query, Users, Audience Overview and Audience Taxonomy pages of an internal audience-management portal (React.js, Node.js, MongoDB).',
            'Delivered core features of the Jio Unified Ads campaign platform for MyJio and Jio Pages in React.js.',
            'Modernised the UI codebase across Jio web platforms: migrated Material UI to Ant Design, refactored legacy code into modular components and built reusable React components.',
            'Mentored 3+ junior developers on coding practices and ES6+ standards.',
         ],
      },
   },
   companies: {
      mphasis: { note: 'Client: HP' },
      jio: { note: 'Assistant Manager, promoted to Deputy Manager' },
   },
   projects: {
      'cxe-360': {
         title: 'CXE 360',
         tagline: "HP's one-stop portal for accounts, onboarding, contracts, order acceptance and invoices.",
         summary: 'Five portal pages built end to end in Retool, from SQL/PostgreSQL queries and REST API calls to JavaScript page logic and UI.',
         context: 'CXE 360 is the portal HP specialists, managers and leadership use to manage accounts, onboarding, contracts, order acceptance and invoices in one place.',
         problem: 'Each team needed its slice of the customer lifecycle on one page: data from PostgreSQL and external REST services, filters that match how they work, and exports they can take into Excel.',
         role: 'Senior Software Engineer. I owned each of my five pages end to end: data queries, API calls, JavaScript page logic and UI.',
         built: [
            'Master Agreements and Provider Contracts pages backed by SQL/PostgreSQL queries.',
            'Asset Deployment page that combines database data with external REST API responses, processed in JavaScript for display.',
            'Order Acceptance Checklist with assigned and unassigned task tracking.',
            'Release Notes page so users can see what shipped in each release.',
            'Retool Workflows that generate CSV/Excel exports from the filters a user selects in the UI.',
         ],
         highlights: [
            'Exports respect the same filters the user picked in the UI, so the file matches what is on screen.',
            'External API responses are shaped in JavaScript before they reach the UI components.',
         ],
         outcome: 'Specialists, managers and leadership track agreements, contracts, deployments and order-acceptance tasks in one portal.',
      },
      'lease-360': {
         title: 'Lease 360',
         tagline: "HP's single hub for leasing tools and lease-deal lifecycle data.",
         summary: 'Built the CBA Leasing and Release Notes pages and reworked the legacy leasing pages in Retool.',
         context: "Lease 360 brings HP's leasing tools and the data behind each lease deal, from start to finish, into one hub.",
         problem: 'The hub needed new leasing pages, and the existing legacy leasing pages needed to be reworked to sit alongside them.',
         role: 'Senior Software Engineer building pages in Retool with JavaScript, SQL/PostgreSQL and REST APIs.',
         built: ['CBA Leasing page.', 'Release Notes page for the hub.', 'Reworked the legacy leasing pages.'],
         highlights: ['Same stack as CXE 360: SQL/PostgreSQL and REST APIs as data sources, JavaScript for page logic.'],
         outcome: 'Leasing teams work from one hub with new CBA Leasing tooling and refreshed legacy pages.',
      },
      jiofit: {
         title: 'JioFit Admin Platform',
         tagline: "Full-stack admin platform and backend for Jio's fitness app.",
         summary: 'Built the React + TypeScript admin frontend and the Node.js, Express and MongoDB backend that serves both the app and the admin.',
         context: 'JioFit is a fitness app on Google Play. Behind it, an admin platform lets the team manage what the app serves.',
         problem: 'The app and the admin needed one backend: secure, consistent APIs for different kinds of users, and errors every client could understand and handle.',
         role: 'Full-Stack Developer. I built the admin frontend and the backend for both the app and the admin.',
         built: [
            'Admin frontend in React and TypeScript.',
            'Node.js + Express backend for the App and the Admin, including CRUD APIs.',
            'MongoDB database query optimisation.',
            'OAuth2.0 token-based access to the APIs.',
            'Role-based access control (RBAC) so each role only reaches what it should.',
            'A custom error-code system that standardises API errors across clients.',
         ],
         highlights: ['Security and error handling are part of the API contract, not added route by route.'],
         outcome: 'One secured, standardised API layer for the JioFit app and its admin.',
      },
      'jio-reels': {
         title: 'Jio Reels (Instreamo)',
         tagline: 'Portal for ad publishers: channels, jobs, analytics and dashboards.',
         summary: 'Independently built the Channel, Job, Analytics and Dashboard pages in React and Redux, integrated with the platform APIs for ad publishers.',
         context: 'Instreamo powers ads on Jio Reels. Its portal is where ad publishers manage channels and jobs and follow their numbers.',
         problem: 'Publishers work with a lot of tabular data and want to slice it their own way, so tables had to follow filters and column choices instead of being hard-coded.',
         role: 'React Developer. I built these pages on my own.',
         built: ['Channel, Job, Analytics and Dashboard pages in React.js and Redux.', 'Filter-driven tables with dynamic columns.', 'Interactive dashboards.', 'API integration for ad publishers.'],
         highlights: ['Tables are driven by filters and column configuration, so one table pattern serves many views.'],
         outcome: 'Ad publishers get one portal for channels, jobs, analytics and dashboards.',
      },
      'audience-portal': {
         title: 'Audience Management Portal',
         tagline: 'Internal portal for querying, reviewing and organising audiences.',
         summary: 'Developed the Dashboard, Audience Query, Users, Audience Overview and Audience Taxonomy pages with React.js, Node.js and MongoDB.',
         context: 'An internal Jio tool for working with audience data.',
         problem: 'Teams needed to query audiences, see an overview of them, organise them into a taxonomy and manage who has access.',
         role: 'React Developer working with React.js, Node.js and MongoDB.',
         built: ['Dashboard page.', 'Audience Query page.', 'Audience Overview and Audience Taxonomy pages.', 'Users page.'],
         highlights: [],
         outcome: 'One place to query, review and organise audiences.',
      },
      'jio-unified-ads': {
         title: 'Jio Unified Ads',
         tagline: 'Campaign platform for advertising on MyJio and Jio Pages.',
         summary: 'Delivered core features of the campaign platform in React.js.',
         context: 'Jio Unified Ads lets advertisers run campaigns across MyJio and Jio Pages.',
         problem: "Advertisers needed one platform to set up and run campaigns across Jio's properties.",
         role: 'React Developer delivering core frontend features.',
         built: ['Core campaign platform features in React.js.', 'Reusable React components shared across Jio web platforms.'],
         highlights: [],
         outcome: 'Part of the team that shipped the campaign platform for MyJio and Jio Pages.',
      },
   },
};

const hi = {
   summary:
      'सीनियर फुल-स्टैक इंजीनियर, {{years}}+ साल का अनुभव: React, TypeScript, Node.js, Express, MongoDB और SQL में प्रोडक्शन वेब ऐप्स बनाना। डेटा क्वेरी और API से लेकर UI तक पूरा फ़ीचर मैं ख़ुद संभालता हूँ, जिसमें OAuth2.0, रोल-बेस्ड एक्सेस कंट्रोल, डेटा एक्सपोर्ट और एनालिटिक्स डैशबोर्ड शामिल हैं।',
   about: [
      '2020 में मैंने Jio Platforms में React डेवलपर के तौर पर शुरुआत की और वहाँ पाँच साल काम किया। Jio Reels (Instreamo) और Jio Unified Ads जैसे ऐड-टेक पोर्टल बनाए, फिर JioFit पर फुल-स्टैक ज़िम्मेदारी ली, जहाँ एडमिन फ्रंटएंड और उसके पीछे का Node.js/MongoDB बैकएंड बनाया। इसी दौरान Assistant Manager से Deputy Manager पर प्रमोशन मिला।',
      'आज मैं Mphasis में सीनियर सॉफ़्टवेयर इंजीनियर हूँ और HP के इंटरनल बिज़नेस पोर्टल बनाता हूँ। टूल बदले (Retool, SQL/PostgreSQL, Retool Workflows), पर काम वही है: लोग असल में कैसे काम करते हैं यह समझना, और फिर क्वेरी से पिक्सेल तक पूरा पेज ख़ुद बनाना।',
   ],
   principles: [
      { title: 'पूरा हिस्सा अपना', body: 'डेटा क्वेरी, API, ऑथ, पेज लॉजिक और UI. पाँच अधूरे पेज सौंपने से बेहतर एक पेज पूरा बनाना।' },
      { title: 'शुरू से सुरक्षित', body: 'OAuth2.0, RBAC और एक साफ़ एरर कॉन्ट्रैक्ट पहले वर्ज़न में ही होना चाहिए।' },
      { title: 'कोड को बेहतर छोड़ना', body: 'Jio वेब प्लेटफ़ॉर्म्स को Material UI से Ant Design पर माइग्रेट किया और पुराने कोड को री-यूज़ेबल कंपोनेंट्स में बदला।' },
      { title: 'टीम को आगे बढ़ाना', body: 'Agile/Scrum सेटअप में 3+ जूनियर डेवलपर्स को कोडिंग प्रैक्टिसेज़ और मॉडर्न JavaScript सिखाई।' },
   ],
   roles: {
      'mphasis-sse': {
         title: 'सीनियर सॉफ़्टवेयर इंजीनियर',
         summary: 'Retool में HP के इंटरनल बिज़नेस पोर्टल: पेज लॉजिक के लिए JavaScript, डेटा सोर्स के रूप में SQL/PostgreSQL क्वेरी और बाहरी REST APIs, और बैकएंड जॉब्स के लिए Retool Workflows.',
         bullets: [
            'CXE 360 में पाँच UI पेज बनाए (Master Agreements, Provider Contracts, Asset Deployment, Order Acceptance Checklist और Release Notes). यह HP का अकाउंट, ऑनबोर्डिंग, कॉन्ट्रैक्ट, ऑर्डर-एक्सेप्टेंस और इनवॉइस मैनेजमेंट का वन-स्टॉप पोर्टल है।',
            'हर पेज शुरू से अंत तक संभाला: SQL/PostgreSQL क्वेरी और API कॉल से लेकर JavaScript पेज लॉजिक और UI तक।',
            'Lease 360 (HP का लीज़िंग हब) में CBA Leasing और Release Notes पेज बनाए और पुराने लीज़िंग पेजों को नए सिरे से तैयार किया।',
            'Retool Workflows बनाए जो UI में चुने गए फ़िल्टर के आधार पर CSV/Excel एक्सपोर्ट बनाते हैं।',
            'बाहरी REST APIs को डेटा सोर्स के रूप में जोड़ा और उनके रिस्पॉन्स को JavaScript में प्रोसेस करके UI में दिखाया।',
         ],
      },
      'jio-fs': {
         title: 'फुल-स्टैक डेवलपर',
         summary: 'फ्रंटएंड से आगे बढ़कर JioFit प्लेटफ़ॉर्म की फुल-स्टैक ज़िम्मेदारी।',
         bullets: [
            'JioFit एडमिन प्लेटफ़ॉर्म फुल-स्टैक बनाया: React और TypeScript में एडमिन फ्रंटएंड, और ऐप व एडमिन के लिए Node.js, Express और MongoDB बैकएंड, जिसमें CRUD APIs और डेटाबेस क्वेरी ऑप्टिमाइज़ेशन शामिल है।',
            'OAuth2.0 टोकन-बेस्ड एक्सेस, रोल-बेस्ड एक्सेस कंट्रोल (RBAC) और कस्टम एरर-कोड सिस्टम से JioFit APIs को सुरक्षित और एक जैसा बनाया।',
         ],
      },
      'jio-react': {
         title: 'React डेवलपर',
         summary: 'Jio के ऐड-टेक प्लेटफ़ॉर्म्स पर पब्लिशर, ऑडियंस और कैंपेन पोर्टल।',
         bullets: [
            'Jio Reels (Instreamo) के फ्रंटएंड पेज (Channel, Job, Analytics, Dashboard) React.js और Redux में अकेले बनाए, जिनमें फ़िल्टर-आधारित टेबल, डायनेमिक कॉलम और इंटरैक्टिव डैशबोर्ड हैं।',
            'इंटरनल ऑडियंस-मैनेजमेंट पोर्टल के Dashboard, Audience Query, Users, Audience Overview और Audience Taxonomy पेज बनाए (React.js, Node.js, MongoDB).',
            'MyJio और Jio Pages के लिए Jio Unified Ads कैंपेन प्लेटफ़ॉर्म के मुख्य फ़ीचर React.js में डिलीवर किए।',
            'Jio वेब प्लेटफ़ॉर्म्स का UI आधुनिक किया: Material UI से Ant Design पर माइग्रेशन, पुराने कोड को मॉड्यूलर कंपोनेंट्स में बदला और री-यूज़ेबल React कंपोनेंट्स बनाए।',
            '3+ जूनियर डेवलपर्स को कोडिंग प्रैक्टिसेज़ और ES6+ स्टैंडर्ड्स पर मेंटर किया।',
         ],
      },
   },
   companies: {
      mphasis: { note: 'क्लाइंट: HP' },
      jio: { note: 'Assistant Manager, फिर Deputy Manager पर प्रमोशन' },
   },
   projects: {
      'cxe-360': {
         tagline: 'HP का अकाउंट, ऑनबोर्डिंग, कॉन्ट्रैक्ट, ऑर्डर-एक्सेप्टेंस और इनवॉइस के लिए वन-स्टॉप पोर्टल।',
         summary: 'Retool में पाँच पोर्टल पेज, SQL/PostgreSQL क्वेरी और REST API कॉल से लेकर JavaScript पेज लॉजिक और UI तक।',
         context: 'CXE 360 वह पोर्टल है जिसमें HP के स्पेशलिस्ट, मैनेजर और लीडरशिप अकाउंट, ऑनबोर्डिंग, कॉन्ट्रैक्ट, ऑर्डर-एक्सेप्टेंस और इनवॉइस एक ही जगह मैनेज करते हैं।',
         problem: 'हर टीम को अपना हिस्सा एक पेज पर चाहिए था: PostgreSQL और बाहरी REST सर्विसेज़ का डेटा, उनके काम के हिसाब से फ़िल्टर, और Excel में ले जाने लायक एक्सपोर्ट।',
         role: 'सीनियर सॉफ़्टवेयर इंजीनियर. अपने पाँचों पेज शुरू से अंत तक: डेटा क्वेरी, API कॉल, JavaScript पेज लॉजिक और UI.',
         built: [
            'SQL/PostgreSQL क्वेरी पर आधारित Master Agreements और Provider Contracts पेज।',
            'Asset Deployment पेज जो डेटाबेस डेटा को बाहरी REST API रिस्पॉन्स के साथ जोड़ता है।',
            'असाइन और अनअसाइन टास्क ट्रैकिंग वाला Order Acceptance Checklist.',
            'Release Notes पेज, ताकि यूज़र देख सकें हर रिलीज़ में क्या आया।',
            'Retool Workflows जो यूज़र के चुने फ़िल्टर से CSV/Excel एक्सपोर्ट बनाते हैं।',
         ],
         highlights: ['एक्सपोर्ट वही फ़िल्टर मानते हैं जो UI में चुने गए, इसलिए फ़ाइल वही दिखाती है जो स्क्रीन पर है।', 'बाहरी API रिस्पॉन्स UI तक पहुँचने से पहले JavaScript में तैयार किए जाते हैं।'],
         outcome: 'स्पेशलिस्ट, मैनेजर और लीडरशिप एग्रीमेंट, कॉन्ट्रैक्ट, डिप्लॉयमेंट और ऑर्डर-एक्सेप्टेंस टास्क एक ही पोर्टल में ट्रैक करते हैं।',
      },
      'lease-360': {
         tagline: 'HP के लीज़िंग टूल्स और लीज़-डील डेटा का एक हब।',
         summary: 'Retool में CBA Leasing और Release Notes पेज बनाए और पुराने लीज़िंग पेज नए सिरे से तैयार किए।',
         context: 'Lease 360 HP के लीज़िंग टूल्स और हर लीज़ डील का शुरू से अंत तक का डेटा एक हब में लाता है।',
         problem: 'हब में नए लीज़िंग पेज चाहिए थे, और पुराने लीज़िंग पेजों को उनके साथ फ़िट होने लायक बनाना था।',
         role: 'सीनियर सॉफ़्टवेयर इंजीनियर: Retool में JavaScript, SQL/PostgreSQL और REST APIs के साथ पेज।',
         built: ['CBA Leasing पेज।', 'हब के लिए Release Notes पेज।', 'पुराने लीज़िंग पेजों का रीवर्क।'],
         highlights: ['CXE 360 जैसा ही स्टैक: डेटा सोर्स के रूप में SQL/PostgreSQL और REST APIs, पेज लॉजिक के लिए JavaScript.'],
         outcome: 'लीज़िंग टीमें नए CBA Leasing टूल और बेहतर पुराने पेजों के साथ एक ही हब से काम करती हैं।',
      },
      jiofit: {
         title: 'JioFit एडमिन प्लेटफ़ॉर्म',
         tagline: 'Jio के फ़िटनेस ऐप के लिए फुल-स्टैक एडमिन प्लेटफ़ॉर्म और बैकएंड।',
         summary: 'React + TypeScript एडमिन फ्रंटएंड और Node.js, Express, MongoDB बैकएंड, जो ऐप और एडमिन दोनों को सर्व करता है।',
         context: 'JioFit Google Play पर एक फ़िटनेस ऐप है। इसके पीछे एक एडमिन प्लेटफ़ॉर्म है जिससे टीम तय करती है कि ऐप क्या दिखाए।',
         problem: 'ऐप और एडमिन को एक बैकएंड चाहिए था: अलग-अलग यूज़र्स के लिए सुरक्षित और एक जैसी APIs, और ऐसे एरर जिन्हें हर क्लाइंट समझ सके।',
         role: 'फुल-स्टैक डेवलपर. एडमिन फ्रंटएंड और ऐप व एडमिन दोनों का बैकएंड बनाया।',
         built: [
            'React और TypeScript में एडमिन फ्रंटएंड।',
            'ऐप और एडमिन के लिए Node.js + Express बैकएंड, CRUD APIs सहित।',
            'MongoDB क्वेरी ऑप्टिमाइज़ेशन।',
            'APIs के लिए OAuth2.0 टोकन-बेस्ड एक्सेस।',
            'रोल-बेस्ड एक्सेस कंट्रोल (RBAC), ताकि हर रोल सिर्फ़ अपनी चीज़ें देखे।',
            'कस्टम एरर-कोड सिस्टम जो सभी क्लाइंट्स के लिए API एरर एक जैसे बनाता है।',
         ],
         highlights: ['सिक्योरिटी और एरर हैंडलिंग API कॉन्ट्रैक्ट का हिस्सा हैं, हर रूट पर अलग से नहीं जोड़े गए।'],
         outcome: 'JioFit ऐप और एडमिन के लिए एक सुरक्षित, स्टैंडर्ड API लेयर।',
      },
      'jio-reels': {
         tagline: 'ऐड पब्लिशर्स के लिए पोर्टल: चैनल, जॉब, एनालिटिक्स और डैशबोर्ड।',
         summary: 'React और Redux में Channel, Job, Analytics और Dashboard पेज अकेले बनाए, ऐड पब्लिशर्स के लिए प्लेटफ़ॉर्म APIs के साथ।',
         context: 'Instreamo, Jio Reels पर ऐड चलाता है। इसके पोर्टल में ऐड पब्लिशर्स चैनल और जॉब मैनेज करते हैं और अपने आँकड़े देखते हैं।',
         problem: 'पब्लिशर्स के पास बहुत सारा टेबल डेटा होता है और वे उसे अपने तरीके से देखना चाहते हैं, इसलिए टेबल को फ़िल्टर और कॉलम चॉइस के हिसाब से चलना था।',
         role: 'React डेवलपर. ये पेज मैंने अकेले बनाए।',
         built: ['React.js और Redux में Channel, Job, Analytics और Dashboard पेज।', 'डायनेमिक कॉलम वाली फ़िल्टर-आधारित टेबल।', 'इंटरैक्टिव डैशबोर्ड।', 'ऐड पब्लिशर्स के लिए API इंटीग्रेशन।'],
         highlights: ['टेबल फ़िल्टर और कॉलम कॉन्फ़िगरेशन से चलती हैं, इसलिए एक ही पैटर्न कई व्यू में काम आता है।'],
         outcome: 'ऐड पब्लिशर्स को चैनल, जॉब, एनालिटिक्स और डैशबोर्ड के लिए एक पोर्टल मिला।',
      },
      'audience-portal': {
         title: 'ऑडियंस मैनेजमेंट पोर्टल',
         tagline: 'ऑडियंस को क्वेरी करने, देखने और व्यवस्थित करने का इंटरनल पोर्टल।',
         summary: 'React.js, Node.js और MongoDB के साथ Dashboard, Audience Query, Users, Audience Overview और Audience Taxonomy पेज बनाए।',
         context: 'ऑडियंस डेटा पर काम करने के लिए Jio का इंटरनल टूल।',
         problem: 'टीमों को ऑडियंस क्वेरी करनी थी, उनका ओवरव्यू देखना था, उन्हें टैक्सोनॉमी में व्यवस्थित करना था और एक्सेस मैनेज करना था।',
         role: 'React डेवलपर: React.js, Node.js और MongoDB.',
         built: ['Dashboard पेज।', 'Audience Query पेज।', 'Audience Overview और Audience Taxonomy पेज।', 'Users पेज।'],
         outcome: 'ऑडियंस को क्वेरी करने, देखने और व्यवस्थित करने की एक जगह।',
      },
      'jio-unified-ads': {
         tagline: 'MyJio और Jio Pages पर विज्ञापन के लिए कैंपेन प्लेटफ़ॉर्म।',
         summary: 'React.js में कैंपेन प्लेटफ़ॉर्म के मुख्य फ़ीचर डिलीवर किए।',
         context: 'Jio Unified Ads से विज्ञापनदाता MyJio और Jio Pages पर कैंपेन चलाते हैं।',
         problem: 'विज्ञापनदाताओं को Jio की सभी प्रॉपर्टीज़ पर कैंपेन सेट और चलाने के लिए एक प्लेटफ़ॉर्म चाहिए था।',
         role: 'React डेवलपर: मुख्य फ्रंटएंड फ़ीचर।',
         built: ['React.js में कैंपेन प्लेटफ़ॉर्म के मुख्य फ़ीचर।', 'Jio वेब प्लेटफ़ॉर्म्स में इस्तेमाल होने वाले री-यूज़ेबल React कंपोनेंट्स।'],
         outcome: 'MyJio और Jio Pages के लिए कैंपेन प्लेटफ़ॉर्म शिप करने वाली टीम का हिस्सा।',
      },
   },
};

export const text = { en, hi };

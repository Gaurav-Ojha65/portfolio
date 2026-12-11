export type Project = {
  id: string
  slug: string
  title: string
  category: 'Machine learning' | 'Software systems' | 'Infrastructure'
  subtitle: string
  description: string
  skills: readonly string[]
  facts: readonly string[]
  repo: string
  image: string
  imageAlt: string
  live?: string
  evidence: string
  readings: readonly (readonly [string, string])[]
}

export const owner = 'https://github.com/Gaurav-Ojha65'
const civic = owner + '/CivicResolveAI'
const mortgage = owner + '/AI_Mortgage_Decision_System'
const asl = owner + '/ASL-Gesture-Recognition'
const aws = owner + '/ha-three-tier-aws'
const college = owner + '/CollegeFind'
const banker = owner + '/Deadlock-Prevention-Bankers_Algorithm-Toolkit'
export const civicSrc =
  civic + '/blob/0a8a1dc5a87c2c2f208df6e3405b311160b837fc/'
export const mortgageSrc =
  mortgage + '/blob/4f150d52f017374e652eec904be2169ff9ce3a1a/'
export const aslSrc = asl + '/blob/ae8f2d4e48a4979db35deed288c2712312d60a6b/'
export const awsSrc = aws + '/blob/42d8968297e7e660d751d29aa4b91bbc1558d794/'
const collegeSrc = college + '/blob/55ae1687480fb6d67177cd695c8d5e9700e85529/'
const bankerSrc = banker + '/blob/b67e48f38c3c14ef8e538f43cc822af530041dfb/'
export const legacy =
  owner + '/portfolio/blob/04593a484dfee2df5a425568f8983563b8e83ac4/index.html'

export const projects: readonly Project[] = [
  {
    id: 'civic',
    slug: 'civicresolve-ai',
    title: 'CivicResolve AI',
    category: 'Software systems',
    subtitle: 'Financial complaint triage',
    description:
      'A financial grievance platform that helps reviewers make a traceable decision. A citizen submits a narrative, a classifier suggests a product category and a reviewer makes the final call.',
    skills: [
      'Java',
      'Python',
      'TypeScript',
      'SQL',
      'NLP',
      'scikit-learn',
      'Logistic Regression',
      'Spring Boot',
      'Spring Security',
      'FastAPI',
      'REST APIs',
      'React',
      'PostgreSQL',
      'Flyway',
      'Docker',
      'GitHub Actions',
    ],
    facts: [
      'TF-IDF and logistic regression classified eight financial product categories with 83.80% accuracy and 0.7453 macro-F1 on 12,726 held-out validation narratives.',
      'Spring Boot calls the Python FastAPI classifier. Spring Security protects reviewer actions and BCrypt hashes passwords.',
      'A review updates the case and audit history together. JPA optimistic locking rejects stale versions with HTTP 409. Flyway manages the PostgreSQL schema.',
    ],
    repo: civic,
    image: '/work/civic.webp',
    imageAlt:
      'CivicResolve AI complaint intake and tracking homepage showing the case timeline',
    evidence: civicSrc + 'docs/MODEL_CARD.md',
    readings: [
      [
        'Security configuration',
        civicSrc +
          'backend/src/main/java/ai/civicresolve/backend/config/SecurityConfig.java',
      ],
      [
        'Conflict handling',
        civicSrc +
          'backend/src/main/java/ai/civicresolve/backend/exception/GlobalExceptionHandler.java',
      ],
    ],
  },
  {
    id: 'mortgage',
    slug: 'mortgage-ai',
    title: 'Mortgage AI',
    category: 'Machine learning',
    subtitle: 'Explainable mortgage risk',
    description:
      'An underwriting prototype for exploring a loan decision, inspecting the factors behind a prediction and testing how a household might cope with repayment shocks.',
    skills: [
      'Python',
      'SQL',
      'Pandas',
      'NumPy',
      'scikit-learn',
      'XGBoost',
      'LightGBM',
      'SHAP',
      'Fairlearn',
      'FastAPI',
      'REST APIs',
      'React',
      'SQLite',
      'PostgreSQL',
      'Docker',
      'GitHub Actions',
    ],
    facts: [
      'The saved model comparison reports ROC AUC of 0.9438 for XGBoost and 0.9405 for LightGBM on the project evaluation set. Eligibility rules and model scoring serve different parts of the decision.',
      'The document pipeline combines PDF text extraction and OCR. SHAP explains model contributions and the fairness module compares outcomes across groups.',
      'The Monte Carlo simulator defaults to 10,000 scenarios. The repository includes Prometheus scrape and Grafana data-source configuration.',
    ],
    repo: mortgage,
    image: '/work/mortgage.webp',
    imageAlt:
      'Mortgage AI model analytics with feature importances and the model comparison table',
    live: 'https://ai-mortgage-decision-system-pied.vercel.app',
    evidence: mortgageSrc + 'ml/models/comparison_report.json',
    readings: [
      ['Scoring API', mortgageSrc + 'backend/api.py'],
      ['Fairness audit', mortgageSrc + 'risk/fairness.py'],
      ['Simulation', mortgageSrc + 'backend/monte_carlo.py'],
    ],
  },
  {
    id: 'asl',
    slug: 'asl-gesture-studio',
    title: 'ASL Gesture Studio',
    category: 'Machine learning',
    subtitle: 'Fingerspelling to speech',
    description:
      'A webcam-based studio for fingerspelling. A PyTorch classifier reads hand geometry, a motion detector handles J and Z, and the browser can speak the assembled text.',
    skills: [
      'Python',
      'TypeScript',
      'NumPy',
      'OpenCV',
      'PyTorch',
      'MediaPipe',
      'FastAPI',
      'WebSockets',
      'React',
    ],
    facts: [
      'A detected hand yields 21 three-dimensional landmarks. Wrist-relative normalization turns them into 63 coordinates for the classifier.',
      'A per-session state machine commits stable letters. J and Z depend on trajectories across frames. Speech operates on the resulting text.',
    ],
    repo: asl,
    image: '/work/asl.webp',
    imageAlt:
      'ASL Gesture Studio showing its fingerspelling and translation controls',
    live: 'https://asl-gesture-studio.vercel.app',
    evidence: aslSrc + 'src/api/recognition_service.py',
    readings: [
      ['Coordinate normalization', aslSrc + 'src/landmarks/normalizer.py'],
      ['Hand connections', aslSrc + 'frontend/src/utils/landmarkRenderer.ts'],
    ],
  },
  {
    id: 'aws',
    slug: 'three-tier-aws',
    title: 'Three-tier AWS',
    category: 'Infrastructure',
    subtitle: 'Infrastructure as code',
    description:
      'A public load balancer routes requests to private Nginx servers across two availability zones. Terraform provisions the AWS resources. Ansible configures the servers through a bastion host.',
    skills: [
      'AWS',
      'Terraform',
      'Ansible',
      'Nginx',
      'Linux',
      'MySQL',
      'Computer Networks',
    ],
    facts: [
      'Two public and two private subnets share one VPC. The load balancer health-checks each target every 30 seconds and requires two consecutive passes or failures to change its health status.',
      'The RDS subnet group spans both private subnets. The default creates one database instance. Multi-AZ standby is configurable.',
      'Private instances use NAT for outbound access. The Ansible playbook installs Nginx, deploys the page and checks web-tier connectivity to MySQL.',
    ],
    repo: aws,
    image: '/work/aws.webp',
    imageAlt:
      'AWS console resource map from the project, showing subnets, route tables and gateways',
    evidence: awsSrc + 'terraform/alb.tf',
    readings: [
      ['Network defaults', awsSrc + 'terraform/variables.tf'],
      ['Database subnet group', awsSrc + 'terraform/rds.tf'],
    ],
  },
  {
    id: 'college',
    slug: 'collegefind',
    title: 'CollegeFind',
    category: 'Software systems',
    subtitle: 'College search and comparison',
    description:
      'A college discovery tool for students weighing fees, location, placements and admission cutoffs. Its Next.js interface queries an Express API backed by PostgreSQL.',
    skills: [
      'JavaScript',
      'SQL',
      'Next.js',
      'React',
      'Node.js',
      'Express.js',
      'REST APIs',
      'JWT',
      'PostgreSQL',
      'Supabase',
      'Tailwind CSS',
      'Recharts',
    ],
    facts: [
      'Students can filter by location and budget, compare colleges side by side and keep a JWT-protected shortlist.',
      'The predictor uses the latest stored closing rank for the chosen branch, exam and category. It falls back to a rank-fit calculation when cutoff data is missing. The source includes generated development data.',
    ],
    repo: college,
    image: '/work/college.webp',
    imageAlt:
      'CollegeFind frontend with college prediction and browsing controls',
    evidence: collegeSrc + 'backend/src/controllers/collegeController.js',
    readings: [
      ['Development data', collegeSrc + 'backend/src/seed.js'],
      ['Stack and setup', collegeSrc + 'README.md'],
    ],
  },
  {
    id: 'banker',
    slug: 'deadlock-toolkit',
    title: 'Deadlock Toolkit',
    category: 'Software systems',
    subtitle: 'Operating system algorithms',
    description:
      'An operating systems simulator for investigating resource allocation. Change the inputs, run Banker’s safety check and inspect what each process returns to the system.',
    skills: ['React', 'JavaScript', 'Algorithms', 'Operating Systems', 'SVG'],
    facts: [
      'The safety trace records remaining needs and work vectors. A wait-for graph exposes cyclic dependencies.',
      'CPU schedulers draw Gantt charts. FIFO, LRU, Optimal and Clock page-replacement policies can be compared on a reference string. A guided message trace illustrates distributed deadlock detection.',
    ],
    repo: banker,
    image: '/work/banker.webp',
    imageAlt:
      'Deadlock Toolkit displaying a four-process safe sequence beside a wait-for graph',
    evidence: bankerSrc + 'src/App.jsx#L109-L136',
    readings: [['Simulator source', bankerSrc + 'src/App.jsx']],
  },
]

export function projectBySlug(slug: string) {
  return projects.find((p) => p.slug === slug)
}

export function projectPath(project: Pick<Project, 'slug'>) {
  return '/projects/' + project.slug
}

export const additionalProjects = [
  {
    name: 'News Aggregator',
    note: 'A browser news reader with article fetching, search and category filters.',
    link: 'Read the JavaScript',
    href:
      owner +
      '/cse_project/blob/c22301ca94d76c581f451106b6b0babb5001cc28/script.js',
  },
  {
    name: 'Voice-Controlled Arduino Car',
    note: 'A student hardware build that mapped spoken directions to movement over Bluetooth.',
    link: 'Read the original project account',
    href: legacy + '#L517-L530',
  },
  {
    name: 'BhoomiLens',
    note: 'A hackathon prototype for comparing land-document fields against reference records for human review.',
    link: 'Explore the repository',
    href: owner + '/bhoomilens/tree/ece1f8b22e56a151073c44b5f7b93f08eea5a3bc',
  },
  {
    name: 'Timeless Horizons',
    note: 'A single-page festival experience with themed events and a browser countdown, built for a webathon.',
    link: 'View the original page source',
    href:
      owner +
      '/hacksprint-webathon/blob/66e914eb312cd2dca17c8301cc39287169b50d96/index11.html',
  },
] as const

export type Project = {
  id: string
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
}

const owner = 'https://github.com/Gaurav-Ojha65'
const mortgage = owner + '/AI_Mortgage_Decision_System'
const asl = owner + '/ASL-Gesture-Recognition'
const civic = owner + '/CivicResolveAI'
const aws = owner + '/ha-three-tier-aws'
const college = owner + '/CollegeFind'
const banker = owner + '/Deadlock-Prevention-Bankers_Algorithm-Toolkit'

export const projects: readonly Project[] = [
  {
    id: 'mortgage',
    title: 'Mortgage AI',
    category: 'Machine learning',
    subtitle: 'Explainable mortgage risk',
    description:
      'An underwriting prototype that lets a reviewer explore default risk, inspect the factors behind a prediction and stress-test a repayment scenario.',
    skills: ['Python', 'XGBoost', 'FastAPI', 'React', 'SHAP'],
    facts: [
      'XGBoost scored 0.9438 ROC AUC in the published model comparison.',
      'The Monte Carlo simulator runs 10,000 scenarios by default, varying income, interest rates and unexpected expenses.',
    ],
    repo: mortgage,
    image: '/work/mortgage.webp',
    imageAlt:
      'Mortgage AI model analytics with feature importance bars and a model comparison table',
    live: 'https://ai-mortgage-decision-system-pied.vercel.app',
    evidence: mortgage + '/blob/main/ml/models/comparison_report.json',
  },
  {
    id: 'asl',
    title: 'ASL Gesture Studio',
    category: 'Machine learning',
    subtitle: 'Fingerspelling to speech',
    description:
      'A webcam-based studio for ASL fingerspelling. A PyTorch classifier reads hand geometry, a motion detector handles J and Z, and the browser can speak the assembled text.',
    skills: ['Python', 'PyTorch', 'MediaPipe', 'FastAPI', 'WebSockets'],
    facts: [
      'Each detected hand becomes 63 normalized coordinates from 21 landmarks.',
      'A per-session state machine waits for a stable gesture before adding a letter to the text buffer.',
    ],
    repo: asl,
    image: '/work/asl.webp',
    imageAlt:
      'ASL Gesture Studio home screen with the sign alphabet and translation controls',
    live: 'https://asl-gesture-studio.vercel.app',
    evidence: asl + '/blob/main/src/api/recognition_service.py',
  },
  {
    id: 'civic',
    title: 'CivicResolve AI',
    category: 'Software systems',
    subtitle: 'Financial complaint triage',
    description:
      'A complaint moves from citizen intake to model-assisted classification and human review. Reviewers can inspect which terms shaped the prediction and record their decision in the case history.',
    skills: [
      'Java',
      'Spring Boot',
      'PostgreSQL',
      'React',
      'FastAPI',
      'scikit-learn',
    ],
    facts: [
      'The TF-IDF and logistic regression baseline reached 83.80% accuracy on 12,726 validation narratives across eight product categories.',
      'The review service records the decision and audit event together. Version checks prevent a stale reviewer decision from overwriting a newer one.',
    ],
    repo: civic,
    image: '/work/civic.webp',
    imageAlt:
      'CivicResolve AI complaint intake and tracking homepage with an illustrative case timeline',
    evidence: civic + '/blob/main/docs/MODEL_CARD.md',
  },
  {
    id: 'aws',
    title: 'Three-tier AWS',
    category: 'Infrastructure',
    subtitle: 'Infrastructure as code',
    description:
      'A public load balancer routes traffic to private Nginx servers across two AWS Availability Zones. Terraform provisions the network, compute and MySQL database. Ansible configures the servers through a bastion host.',
    skills: ['AWS', 'Terraform', 'Ansible', 'Nginx', 'MySQL'],
    facts: [
      'The load balancer checks each web server every 30 seconds. It requires two consecutive passes or failures before changing the target’s health status.',
      'The playbook installs Nginx, deploys the sample web page and checks connectivity from the private web tier to RDS.',
    ],
    repo: aws,
    image: '/work/aws.webp',
    imageAlt:
      'AWS console resource map showing the project’s subnets, route tables and gateways',
    evidence: aws + '/blob/main/terraform/alb.tf',
  },
  {
    id: 'college',
    title: 'CollegeFind',
    category: 'Software systems',
    subtitle: 'College search and comparison',
    description:
      'A college search tool for students weighing fees, placements and admission cutoffs. A Next.js interface connects to an Express API that queries PostgreSQL and scores colleges against student preferences.',
    skills: ['Next.js', 'React', 'Express', 'PostgreSQL', 'Recharts'],
    facts: [
      'Students can filter by location and fee ceiling, compare colleges side by side and bookmark a shortlist.',
      'The predictor looks up the latest closing rank for the selected branch, exam and category. It uses a separate rank-fit calculation when cutoff data is missing.',
    ],
    repo: college,
    image: '/work/college.webp',
    imageAlt:
      'CollegeFind’s deployed homepage with college prediction and browse controls',
    evidence:
      college + '/blob/main/backend/src/controllers/collegeController.js',
  },
  {
    id: 'banker',
    title: 'Deadlock Toolkit',
    category: 'Software systems',
    subtitle: 'Operating system algorithms',
    description:
      'An interactive operating systems simulator. Students can edit resource allocations, run Banker’s safety check and inspect the work vector after each process releases its resources.',
    skills: ['React', 'JavaScript', 'Algorithms', 'SVG'],
    facts: [
      'The safety trace records each selected process, its remaining resource needs and the work vector before release.',
      'A wait-for graph visualizes process dependencies. The scheduler adds Gantt charts for algorithms including first-come first-served and round robin.',
    ],
    repo: banker,
    image: '/work/banker.webp',
    imageAlt:
      'Deadlock Toolkit displaying a four-process safe sequence beside a wait-for graph',
    evidence:
      banker +
      '/blob/b67e48f38c3c14ef8e538f43cc822af530041dfb/src/App.jsx#L109-L136',
  },
]

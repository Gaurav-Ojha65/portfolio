import { aslSrc, awsSrc, civicSrc, mortgageSrc } from './projects'

export type SystemId = 'civic' | 'mortgage' | 'asl' | 'aws'
export const systemIds: SystemId[] = ['civic', 'mortgage', 'asl', 'aws']
export function hasArchitecture(id: string): id is SystemId {
  return systemIds.some((item) => item === id)
}
type Step = {
  label: string
  heading: string
  note: string
  at: [number, number]
  source: string
}
type System = {
  name: string
  caption: string
  steps: Step[]
  paths: [number, number][]
  archive?: string
  archiveNote?: string
}
const civicService =
  civicSrc +
  'backend/src/main/java/ai/civicresolve/backend/service/GrievanceService.java'
export const systems: Record<SystemId, System> = {
  civic: {
    name: 'CivicResolve AI',
    caption: 'From a complaint to a reviewed decision',
    paths: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
    ],
    steps: [
      {
        label: 'Intake',
        heading: 'Start with the narrative',
        note: 'A citizen describes a financial complaint. Spring receives the submission and requests a category prediction.',
        at: [18, 25],
        source: civicService,
      },
      {
        label: 'Spring Boot',
        heading: 'Coordinate the request',
        note: 'The backend calls the FastAPI service, checks its response and prepares the case for storage.',
        at: [50, 25],
        source: civicService,
      },
      {
        label: 'NLP service',
        heading: 'Predict a product category',
        note: 'TF-IDF turns the narrative into features. Logistic regression scores eight product categories and returns a prediction to Spring.',
        at: [82, 25],
        source: civicSrc + 'docs/MODEL_CARD.md',
      },
      {
        label: 'Case record',
        heading: 'Keep the original prediction',
        note: 'Spring writes the grievance, prediction and initial audit event to PostgreSQL in one transaction. Flyway versions the database schema.',
        at: [50, 73],
        source: civicService,
      },
      {
        label: 'Reviewer',
        heading: 'Record a human decision',
        note: 'An authenticated reviewer can confirm or revise the category. The submitted version must match the stored case version.',
        at: [82, 73],
        source: civicService,
      },
    ],
  },
  mortgage: {
    name: 'Mortgage AI',
    caption: 'From an application to an explainable score',
    paths: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
    ],
    archive: '/architecture/mortgage-original.svg',
    archiveNote:
      'The original design drawing includes a proposed Redis cache. The walkthrough follows the scoring implementation.',
    steps: [
      {
        label: 'Application',
        heading: 'Read the application',
        note: 'The application accepts loan inputs. Its document tools extract text from PDFs and use OCR when an uploaded document needs it.',
        at: [18, 25],
        source: mortgageSrc + 'backend/ocr_extractor.py',
      },
      {
        label: 'Eligibility',
        heading: 'Apply lending rules',
        note: 'FastAPI evaluates eligibility rules. The result determines whether model scoring should adjust a conditional assessment.',
        at: [50, 25],
        source: mortgageSrc + 'backend/api.py',
      },
      {
        label: 'Model score',
        heading: 'Compare risk models',
        note: 'The saved comparison records XGBoost and LightGBM alongside a logistic regression baseline. ROC AUC measures the ranking of outcomes on this evaluation set.',
        at: [82, 25],
        source: mortgageSrc + 'ml/models/comparison_report.json',
      },
      {
        label: 'Explanation',
        heading: 'Inspect factors and fairness',
        note: 'SHAP attributes a prediction to input features. A separate Fairlearn audit compares outcomes across groups.',
        at: [82, 73],
        source: mortgageSrc + 'risk/fairness.py',
      },
      {
        label: 'Simulation',
        heading: 'Stress-test repayment',
        note: 'A separate Monte Carlo experiment varies income, interest rates and unexpected expenses across 10,000 scenarios by default.',
        at: [50, 73],
        source: mortgageSrc + 'backend/monte_carlo.py',
      },
    ],
  },
  asl: {
    name: 'ASL Gesture Studio',
    caption: 'A measured hand in three dimensions',
    paths: [],
    steps: [
      {
        label: 'Capture',
        heading: 'Read a webcam frame',
        note: 'The studio sends frames to its recognition service. The hand shown here was measured from the repository’s labelled Z sample.',
        at: [0, 0],
        source: aslSrc + 'reports/pilot_examples/detected_Z_Z683.jpg',
      },
      {
        label: 'Landmarks',
        heading: 'Describe the hand',
        note: 'MediaPipe estimates 21 XYZ points. The normalizer centers them on the wrist, scales for hand size and flattens them to 63 features.',
        at: [0, 0],
        source: aslSrc + 'src/landmarks/normalizer.py',
      },
      {
        label: 'Inference',
        heading: 'Resolve a letter over time',
        note: 'The PyTorch classifier reads static poses. J and Z also need motion across frames. This single Z frame illustrates only the hand geometry.',
        at: [0, 0],
        source: aslSrc + 'src/api/recognition_service.py',
      },
      {
        label: 'Speech',
        heading: 'Speak the assembled text',
        note: 'Stable predictions enter the text buffer. Its speech control asks the browser to read the assembled text aloud.',
        at: [0, 0],
        source:
          aslSrc + 'frontend/src/components/text-buffer/TextBufferPanel.tsx',
      },
    ],
  },
  aws: {
    name: 'Three-tier AWS',
    caption: 'One VPC across two availability zones',
    paths: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [1, 4],
      [2, 6],
      [5, 1],
      [5, 2],
    ],
    archive: '/architecture/aws-original.svg',
    archiveNote:
      'The original drawing shows separate database subnets. Terraform uses the two private subnets for the RDS subnet group.',
    steps: [
      {
        label: 'Public ALB',
        heading: 'Route incoming requests',
        note: 'An internet-facing Application Load Balancer spans the two public subnets. It sends traffic to healthy private EC2 targets.',
        at: [60, 12],
        source: awsSrc + 'terraform/alb.tf',
      },
      {
        label: 'EC2 · A',
        heading: 'Serve traffic in zone A',
        note: 'The first private web instance serves Nginx. The security group accepts application traffic from the load balancer.',
        at: [25, 65],
        source: awsSrc + 'terraform/ec2.tf',
      },
      {
        label: 'EC2 · B',
        heading: 'Serve traffic in zone B',
        note: 'A second private web instance provides another target for the load balancer. Ansible deploys the same application page to both.',
        at: [75, 65],
        source: awsSrc + 'ansible/site.yml',
      },
      {
        label: 'RDS MySQL',
        heading: 'Isolate the database',
        note: 'RDS sits in a subnet group spanning both private subnets. The project defaults to single-AZ MySQL, with optional Multi-AZ standby.',
        at: [50, 89],
        source: awsSrc + 'terraform/rds.tf',
      },
      {
        label: 'NAT · A',
        heading: 'Give private instances outbound access',
        note: 'The default provisions one NAT gateway per availability zone. A lower-cost configuration routes both private subnets through one gateway.',
        at: [25, 39],
        source: awsSrc + 'terraform/nat.tf',
      },
      {
        label: 'Bastion',
        heading: 'Configure the private web tier',
        note: 'The public bastion is the administrative entry point. Ansible reaches the private instances through it to install Nginx and check database connectivity.',
        at: [23, 12],
        source: awsSrc + 'ansible/site.yml',
      },
      {
        label: 'NAT · B',
        heading: 'Keep egress local to zone B',
        note: 'The default second NAT gateway serves the second private subnet. Outbound connections can return through the same availability zone.',
        at: [75, 39],
        source: awsSrc + 'terraform/route_tables.tf',
      },
    ],
  },
}
// Re-measured with the repository's hand_landmarker.task on detected_Z_Z683.jpg.
// Values are normalized image-space XYZ in MediaPipe landmark order, not classifier logits.
export const handPoints = [
  [0.159, 0.748, 0],
  [0.2617, 0.7142, -0.027],
  [0.3234, 0.6303, -0.0406],
  [0.3044, 0.5408, -0.0527],
  [0.2636, 0.482, -0.0649],
  [0.3612, 0.5718, -0.0397],
  [0.417, 0.4442, -0.0758],
  [0.4454, 0.361, -0.1012],
  [0.471, 0.2945, -0.1207],
  [0.302, 0.5483, -0.048],
  [0.2853, 0.447, -0.0873],
  [0.2496, 0.5027, -0.0955],
  [0.2475, 0.5568, -0.097],
  [0.2361, 0.5359, -0.0599],
  [0.2074, 0.4565, -0.0958],
  [0.1902, 0.5212, -0.087],
  [0.2076, 0.5704, -0.0766],
  [0.1669, 0.536, -0.0751],
  [0.1469, 0.4659, -0.0971],
  [0.1401, 0.5188, -0.0837],
  [0.1514, 0.5664, -0.0709],
] as const

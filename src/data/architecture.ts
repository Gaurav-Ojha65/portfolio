import { aslSrc, awsSrc, civicSrc, mortgageSrc } from './projects'

export type SystemId = 'civic' | 'mortgage' | 'asl' | 'aws'
export const systemIds: SystemId[] = ['civic', 'mortgage', 'asl', 'aws']
export function hasArchitecture(id: string): id is SystemId {
  return systemIds.some((item) => item === id)
}

export type ArchStep = {
  label: string
  heading: string
  note: string
  container: string
  inputs: string
  outputs: string
  boundary: string
  at: [number, number]
  source: string
}

export type ArchRelation = readonly [number, number, string]

export type System = {
  name: string
  caption: string
  overview: string
  implementationNote: string
  steps: ArchStep[]
  paths: ArchRelation[]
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
    overview:
      'Browser intake submits unstructured complaints to Spring Boot, which queries FastAPI for NLP prediction before committing grievance, suggestion and audit log transactionally in PostgreSQL.',
    implementationNote:
      'Implemented in Java Spring Boot, Python FastAPI & Flyway PostgreSQL · HTTP 409 check below illustrates GrievanceService optimistic locking.',
    paths: [
      [0, 1, '1 · Submit JSON'],
      [1, 2, '2 · POST /predict'],
      [1, 3, '3 · SQL Transaction'],
      [3, 4, '4 · Version check'],
    ],
    steps: [
      {
        label: 'Intake',
        heading: 'Start with the narrative',
        note: 'A citizen describes a financial complaint. Spring receives the submission and requests a category prediction.',
        container: 'React Client · Intake UI',
        inputs: 'Free-text financial narrative + optional tracking token',
        outputs: 'Validated JSON payload to Spring Boot /api/grievances',
        boundary: 'Public browser session',
        at: [18, 25],
        source: civicService,
      },
      {
        label: 'Spring Boot',
        heading: 'Coordinate the request',
        note: 'The backend calls the FastAPI service, checks its response and prepares the case for storage.',
        container: 'Java Spring Boot API',
        inputs: 'Validated intake DTO / Authenticated reviewer PATCH',
        outputs: 'Inference call to FastAPI + ACID DB commit or HTTP 409',
        boundary: 'Spring Security + BCrypt auth filter',
        at: [50, 25],
        source: civicService,
      },
      {
        label: 'NLP service',
        heading: 'Predict a product category',
        note: 'TF-IDF turns the narrative into features. Logistic regression scores eight product categories and returns a prediction to Spring.',
        container: 'Python FastAPI Classifier',
        inputs: 'Raw complaint narrative string',
        outputs: 'Predicted product category across 8 benchmarked classes',
        boundary: 'Internal HTTP inference service (83.80% val acc)',
        at: [82, 25],
        source: civicSrc + 'docs/MODEL_CARD.md',
      },
      {
        label: 'Case record',
        heading: 'Keep the original prediction',
        note: 'Spring writes the grievance, prediction and initial audit event to PostgreSQL in one transaction. Flyway versions the database schema.',
        container: 'PostgreSQL + Flyway Schema',
        inputs: 'Complaint entity + initial prediction + version=1',
        outputs: 'Committed case row paired with immutable AuditEvent',
        boundary: '@Transactional persistence boundary',
        at: [50, 73],
        source: civicService,
      },
      {
        label: 'Reviewer',
        heading: 'Record a human decision',
        note: 'An authenticated reviewer can confirm or revise the category. The submitted version must match the stored case version.',
        container: 'Reviewer Workspace · Optimistic Lock',
        inputs: 'Reviewer status update + expected version counter',
        outputs: 'Updated audit version or HTTP 409 Conflict via GlobalExceptionHandler',
        boundary: 'ROLE_REVIEWER security context',
        at: [82, 73],
        source: civicService,
      },
    ],
  },
  mortgage: {
    name: 'Mortgage AI',
    caption: 'From an application to an explainable score',
    overview:
      'Loan applications pass PDF/OCR extraction before hard deterministic eligibility rules gate probabilistic scoring (XGBoost/LightGBM), SHAP explanations, Fairlearn checks and 10k Monte Carlo trajectories.',
    implementationNote:
      'Benchmark comparison, API, fairness & Monte Carlo verified in repository · Gate toggle illustrates rule vs score boundary.',
    paths: [
      [0, 1, '1 · Parsed fields'],
      [1, 2, '2 · Conditional ML score'],
      [2, 3, '3 · SHAP & Fairlearn'],
      [1, 4, '4 · 10k Rate shocks'],
    ],
    archive: '/architecture/mortgage-original.svg',
    archiveNote:
      'The original design drawing includes a proposed Redis cache. The walkthrough follows the scoring implementation.',
    steps: [
      {
        label: 'Application',
        heading: 'Read the application',
        note: 'The application accepts loan inputs. Its document tools extract text from PDFs and use OCR when an uploaded document needs it.',
        container: 'Document Ingestion & OCR',
        inputs: 'Structured borrower fields + PDF/scanned income docs',
        outputs: 'Normalized applicant income, debt & loan-to-value vector',
        boundary: 'FastAPI ingestion (ocr_extractor.py)',
        at: [18, 25],
        source: mortgageSrc + 'backend/ocr_extractor.py',
      },
      {
        label: 'Eligibility',
        heading: 'Apply lending rules',
        note: 'FastAPI evaluates eligibility rules. The result determines whether model scoring should adjust a conditional assessment.',
        container: 'Deterministic Rule Gate',
        inputs: 'Income, DTI ratio, credit floor & down-payment inputs',
        outputs: 'Explicit rule pass/fail flag before ML scoring runs',
        boundary: 'Policy boundary (backend/api.py)',
        at: [50, 25],
        source: mortgageSrc + 'backend/api.py',
      },
      {
        label: 'Model score',
        heading: 'Compare risk models',
        note: 'The saved comparison records XGBoost and LightGBM alongside a logistic regression baseline. ROC AUC measures the ranking of outcomes on this evaluation set.',
        container: 'Risk Ensemble Service',
        inputs: 'Eligible feature vector',
        outputs: 'Default probability rank (0.9438 XGBoost / 0.9405 LightGBM AUC)',
        boundary: 'ML model comparison artifact',
        at: [82, 25],
        source: mortgageSrc + 'ml/models/comparison_report.json',
      },
      {
        label: 'Explanation',
        heading: 'Inspect factors and fairness',
        note: 'SHAP attributes a prediction to input features. A separate Fairlearn audit compares outcomes across groups.',
        container: 'Explainability & Fairness Module',
        inputs: 'Trained classifier + cohort predictions',
        outputs: 'Local SHAP feature deltas & group disparity metrics',
        boundary: 'Model transparency audit (risk/fairness.py)',
        at: [82, 73],
        source: mortgageSrc + 'risk/fairness.py',
      },
      {
        label: 'Simulation',
        heading: 'Stress-test repayment',
        note: 'A separate Monte Carlo experiment varies income, interest rates and unexpected expenses across 10,000 scenarios by default.',
        container: 'Stochastic Stress Engine',
        inputs: 'Base amortization schedule + variance distributions',
        outputs: '10,000 simulated distress outcomes (monte_carlo.py)',
        boundary: 'Offline sensitivity kernel',
        at: [50, 73],
        source: mortgageSrc + 'backend/monte_carlo.py',
      },
    ],
  },
  asl: {
    name: 'ASL Gesture Studio',
    caption: 'A measured hand in three dimensions',
    overview:
      'Browser webcam frames extract 21 3D hand landmarks normalized relative to the wrist (63 coordinates) before PyTorch classifies static poses, buffers J/Z trajectories and speaks text.',
    implementationNote:
      '3D geometry rendered from measured detected_Z_Z683.jpg sample using repo hand_landmarker.task (single frame illustrates coordinates only).',
    paths: [],
    steps: [
      {
        label: 'Capture',
        heading: 'Read a webcam frame',
        note: 'The studio sends frames to its recognition service. The hand shown here was measured from the repository’s labelled Z sample.',
        container: 'Camera / Frame Transport',
        inputs: 'RGB browser video frame / sample frame Z683',
        outputs: 'MediaPipe hand detection frame payload',
        boundary: 'Client webcam stream (WebSockets)',
        at: [0, 0],
        source: aslSrc + 'reports/pilot_examples/detected_Z_Z683.jpg',
      },
      {
        label: 'Landmarks',
        heading: 'Describe the hand',
        note: 'MediaPipe estimates 21 XYZ points. The normalizer centers them on the wrist, scales for hand size and flattens them to 63 features.',
        container: 'Wrist-Relative Normalizer',
        inputs: '21 raw MediaPipe XYZ image-space coordinates',
        outputs: '63 scale- & translation-normalized float features',
        boundary: 'Geometric transform (normalizer.py)',
        at: [0, 0],
        source: aslSrc + 'src/landmarks/normalizer.py',
      },
      {
        label: 'Inference',
        heading: 'Resolve a letter over time',
        note: 'The PyTorch classifier reads static poses. J and Z also need motion across frames. This single Z frame illustrates only the hand geometry.',
        container: 'PyTorch Pose + Trajectory Worker',
        inputs: 'Normalized 63-dim landmark vector + temporal buffer',
        outputs: 'Predicted sign label + confidence state (recognition_service.py)',
        boundary: 'FastAPI Python inference server',
        at: [0, 0],
        source: aslSrc + 'src/api/recognition_service.py',
      },
      {
        label: 'Speech',
        heading: 'Speak the assembled text',
        note: 'Stable predictions enter the text buffer. Its speech control asks the browser to read the assembled text aloud.',
        container: 'Text Buffer & Web Speech UI',
        inputs: 'Committed letter stream above stability window',
        outputs: 'Assembled sentence string & SpeechSynthesis utterance',
        boundary: 'Browser client (TextBufferPanel.tsx)',
        at: [0, 0],
        source:
          aslSrc + 'frontend/src/components/text-buffer/TextBufferPanel.tsx',
      },
    ],
  },
  aws: {
    name: 'Three-tier AWS',
    caption: 'One VPC across two availability zones',
    overview:
      'Terraform provisions public ALB & Bastion subnets plus private Nginx EC2 and RDS MySQL subnets across two zones; Ansible provisions servers through the Bastion host.',
    implementationNote:
      'Derived strictly from Terraform/Ansible source files · Failure toggle illustrates ALB health probe / single-AZ DB behavior (no live cloud claims).',
    paths: [
      [0, 1, '1 · ALB → Zone A'],
      [0, 2, '2 · ALB → Zone B'],
      [1, 3, '3 · SQL TX A'],
      [2, 3, '4 · SQL TX B'],
      [1, 4, '5 · NAT A'],
      [2, 6, '6 · NAT B'],
      [5, 1, '7 · SSH A'],
      [5, 2, '8 · SSH B'],
    ],
    archive: '/architecture/aws-original.svg',
    archiveNote:
      'The original drawing shows separate database subnets. Terraform uses the two private subnets for the RDS subnet group.',
    steps: [
      {
        label: 'Public ALB',
        heading: 'Route incoming requests',
        note: 'An internet-facing Application Load Balancer spans the two public subnets. It sends traffic to healthy private EC2 targets.',
        container: 'Public Application Load Balancer',
        inputs: 'Internet HTTP/HTTPS requests (0.0.0.0/0)',
        outputs: 'Target-checked HTTP requests to healthy private EC2 instances',
        boundary: 'Public subnets (AZ-A & AZ-B)',
        at: [60, 12],
        source: awsSrc + 'terraform/alb.tf',
      },
      {
        label: 'EC2 · A',
        heading: 'Serve traffic in zone A',
        note: 'The first private web instance serves Nginx. The security group accepts application traffic from the load balancer.',
        container: 'Private Web Instance (Zone A)',
        inputs: 'ALB target-group traffic + Ansible SSH via Bastion',
        outputs: 'Rendered HTML response / private RDS query',
        boundary: 'Private subnet · AZ-A (no public IP)',
        at: [25, 65],
        source: awsSrc + 'terraform/ec2.tf',
      },
      {
        label: 'EC2 · B',
        heading: 'Serve traffic in zone B',
        note: 'A second private web instance provides another target for the load balancer. Ansible deploys the same application page to both.',
        container: 'Private Web Instance (Zone B)',
        inputs: 'ALB target-group traffic + Ansible SSH via Bastion',
        outputs: 'Rendered HTML response / private RDS query',
        boundary: 'Private subnet · AZ-B (no public IP)',
        at: [75, 65],
        source: awsSrc + 'ansible/site.yml',
      },
      {
        label: 'RDS MySQL',
        heading: 'Isolate the database',
        note: 'RDS sits in a subnet group spanning both private subnets. The project defaults to single-AZ MySQL, with optional Multi-AZ standby.',
        container: 'Private RDS MySQL',
        inputs: 'SQL queries restricted to EC2 web security group (:3306)',
        outputs: 'Persisted relational records (optional Multi-AZ flag in Terraform)',
        boundary: 'Private DB subnet group (publicly_accessible = false)',
        at: [50, 89],
        source: awsSrc + 'terraform/rds.tf',
      },
      {
        label: 'NAT · A',
        heading: 'Give private instances outbound access',
        note: 'The default provisions one NAT gateway per availability zone. A lower-cost configuration routes both private subnets through one gateway.',
        container: 'NAT Gateway (Zone A)',
        inputs: 'Outbound OS package pulls from Private AZ-A',
        outputs: 'Translated internet egress via Zone A Elastic IP',
        boundary: 'Public subnet · AZ-A',
        at: [25, 39],
        source: awsSrc + 'terraform/nat.tf',
      },
      {
        label: 'Bastion',
        heading: 'Configure the private web tier',
        note: 'The public bastion is the administrative entry point. Ansible reaches the private instances through it to install Nginx and check database connectivity.',
        container: 'Public Bastion Jump Host',
        inputs: 'Admin SSH session (key-restricted CIDR)',
        outputs: 'Proxied Ansible SSH provisioning into private EC2 hosts',
        boundary: 'Public admin subnet (ansible/site.yml)',
        at: [23, 12],
        source: awsSrc + 'ansible/site.yml',
      },
      {
        label: 'NAT · B',
        heading: 'Keep egress local to zone B',
        note: 'The default second NAT gateway serves the second private subnet. Outbound connections can return through the same availability zone.',
        container: 'NAT Gateway (Zone B)',
        inputs: 'Outbound OS package pulls from Private AZ-B',
        outputs: 'Translated internet egress via Zone B Elastic IP',
        boundary: 'Public subnet · AZ-B',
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

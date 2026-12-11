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
  technology: string
  inputs: string
  outputs: string
  dependencies: string
  boundary: string
  failureScenario: string
  at: [number, number]
  source: string
}

export type ArchDecision = {
  decision: string
  rationale: string
}

export type ArchRelation = readonly [number, number, string]

export type System = {
  name: string
  caption: string
  overview: string
  deploymentNote?: string
  decisions: readonly ArchDecision[]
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
    deploymentNote:
      'Docker Compose orchestrates React client, Java Spring Boot backend, Python FastAPI NLP microservice and Flyway-migrated PostgreSQL.',
    decisions: [
      {
        decision: 'JPA @Version optimistic locking over coarse DB table locks',
        rationale:
          'Allows concurrent reviewer browsing while rejecting stale updates deterministically with HTTP 409 Conflict.',
      },
      {
        decision: 'Separate Python FastAPI process for TF-IDF + Logistic Regression',
        rationale:
          'Keeps scikit-learn vectorization isolated from transactional Java persistence and allows independent model swaps.',
      },
    ],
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
        technology: 'React · TypeScript · HTTP JSON',
        inputs: 'Free-text financial narrative + optional tracking token',
        outputs: 'Validated JSON payload to Spring Boot /api/grievances',
        dependencies: 'Spring Boot /api/grievances endpoint',
        boundary: 'Public browser session',
        failureScenario:
          'Blank narrative or malformed JSON fails schema validation cleanly before DB writes begin.',
        at: [18, 25],
        source: civicService,
      },
      {
        label: 'Spring Boot',
        heading: 'Coordinate the request',
        note: 'The backend calls the FastAPI service, checks its response and prepares the case for storage.',
        container: 'Java Spring Boot API',
        technology: 'Java · Spring Boot · Spring Security · BCrypt',
        inputs: 'Validated intake DTO / Authenticated reviewer PATCH',
        outputs: 'Inference call to FastAPI + ACID DB commit or HTTP 409',
        dependencies: 'FastAPI NLP worker + PostgreSQL datasource',
        boundary: 'Spring Security + BCrypt auth filter',
        failureScenario:
          'Unauthenticated reviewer requests or wrong roles terminate in SecurityConfig before GrievanceService executes.',
        at: [50, 25],
        source: civicService,
      },
      {
        label: 'NLP service',
        heading: 'Predict a product category',
        note: 'TF-IDF turns the narrative into features. Logistic regression scores eight product categories and returns a prediction to Spring.',
        container: 'Python FastAPI Classifier',
        technology: 'Python · FastAPI · scikit-learn (TF-IDF + LogReg)',
        inputs: 'Raw complaint narrative string',
        outputs: 'Predicted product category across 8 benchmarked classes',
        dependencies: 'Serialized TF-IDF vectorizer & classifier weights',
        boundary: 'Internal HTTP inference service (83.80% val acc)',
        failureScenario:
          'If inference fails or times out, Spring guards persistence state rather than storing unverified predictions silently.',
        at: [82, 25],
        source: civicSrc + 'docs/MODEL_CARD.md',
      },
      {
        label: 'Case record',
        heading: 'Keep the original prediction',
        note: 'Spring writes the grievance, prediction and initial audit event to PostgreSQL in one transaction. Flyway versions the database schema.',
        container: 'PostgreSQL + Flyway Schema',
        technology: 'PostgreSQL · Flyway Migrations · JPA @Transactional',
        inputs: 'Complaint entity + initial prediction + version=1',
        outputs: 'Committed case row paired with immutable AuditEvent',
        dependencies: 'Flyway migration baseline + database transaction manager',
        boundary: '@Transactional persistence boundary',
        failureScenario:
          'Mid-flight SQL write error rolls back both complaint row and initial AuditEvent atomically.',
        at: [50, 73],
        source: civicService,
      },
      {
        label: 'Reviewer',
        heading: 'Record a human decision',
        note: 'An authenticated reviewer can confirm or revise the category. The submitted version must match the stored case version.',
        container: 'Reviewer Workspace · Optimistic Lock',
        technology: 'JPA @Version · GlobalExceptionHandler',
        inputs: 'Reviewer status update + expected version counter',
        outputs: 'Updated audit version or HTTP 409 Conflict via GlobalExceptionHandler',
        dependencies: 'PostgreSQL row version check + ROLE_REVIEWER session',
        boundary: 'ROLE_REVIEWER security context',
        failureScenario:
          'Two reviewers editing the same complaint triggers OptimisticLockingFailureException -> HTTP 409 reload prompt.',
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
    deploymentNote:
      'React frontend (deployed on Vercel) communicates with FastAPI scoring backend; repo includes Docker configuration, monitoring Prometheus/Grafana templates and CI tests.',
    decisions: [
      {
        decision: 'Separate deterministic lending policy gate from ML risk probability scoring',
        rationale:
          'Ensures hard statutory rules (DTI, income floors) cannot be silently overridden by probabilistic model weighting.',
      },
      {
        decision: 'Track XGBoost (0.9438 AUC) and LightGBM (0.9405 AUC) alongside a logistic baseline',
        rationale:
          'Documents evaluation ranking trade-offs while pairing continuous predictions with SHAP feature attribution and Fairlearn parity metrics.',
      },
    ],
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
        technology: 'FastAPI · PDF Parser · OCR Pipeline',
        inputs: 'Structured borrower fields + PDF/scanned income docs',
        outputs: 'Normalized applicant income, debt & loan-to-value vector',
        dependencies: 'Document extractor (ocr_extractor.py)',
        boundary: 'FastAPI ingestion (ocr_extractor.py)',
        failureScenario:
          'Low-contrast or partial PDF scans fall back safely to OCR field parsing with validation checks.',
        at: [18, 25],
        source: mortgageSrc + 'backend/ocr_extractor.py',
      },
      {
        label: 'Eligibility',
        heading: 'Apply lending rules',
        note: 'FastAPI evaluates eligibility rules. The result determines whether model scoring should adjust a conditional assessment.',
        container: 'Deterministic Rule Gate',
        technology: 'Python Policy Evaluator · Pydantic',
        inputs: 'Income, DTI ratio, credit floor & down-payment inputs',
        outputs: 'Explicit rule pass/fail flag before ML scoring runs',
        dependencies: 'Parsed applicant metrics & threshold policy rules',
        boundary: 'Policy boundary (backend/api.py)',
        failureScenario:
          'Failing a hard eligibility floor returns explicit policy decline reasons without relying on ML scores.',
        at: [50, 25],
        source: mortgageSrc + 'backend/api.py',
      },
      {
        label: 'Model score',
        heading: 'Compare risk models',
        note: 'The saved comparison records XGBoost and LightGBM alongside a logistic regression baseline. ROC AUC measures the ranking of outcomes on this evaluation set.',
        container: 'Risk Ensemble Service',
        technology: 'XGBoost · LightGBM · scikit-learn',
        inputs: 'Eligible feature vector',
        outputs: 'Default probability rank (0.9438 XGBoost / 0.9405 LightGBM AUC)',
        dependencies: 'Serialized risk artifacts & evaluation schema',
        boundary: 'ML model comparison artifact',
        failureScenario:
          'Missing or out-of-range numeric features trigger schema rejection before tree traversal.',
        at: [82, 25],
        source: mortgageSrc + 'ml/models/comparison_report.json',
      },
      {
        label: 'Explanation',
        heading: 'Inspect factors and fairness',
        note: 'SHAP attributes a prediction to input features. A separate Fairlearn audit compares outcomes across groups.',
        container: 'Explainability & Fairness Module',
        technology: 'SHAP · Fairlearn · Pandas',
        inputs: 'Trained classifier + cohort predictions',
        outputs: 'Local SHAP feature deltas & group disparity metrics',
        dependencies: 'Active tree model + demographic evaluation slice',
        boundary: 'Model transparency audit (risk/fairness.py)',
        failureScenario:
          'Fairlearn parity metrics flag disparity imbalances across borrower cohorts during evaluation.',
        at: [82, 73],
        source: mortgageSrc + 'risk/fairness.py',
      },
      {
        label: 'Simulation',
        heading: 'Stress-test repayment',
        note: 'A separate Monte Carlo experiment varies income, interest rates and unexpected expenses across 10,000 scenarios by default.',
        container: 'Stochastic Stress Engine',
        technology: 'NumPy · Monte Carlo Kernel',
        inputs: 'Base amortization schedule + variance distributions',
        outputs: '10,000 simulated distress outcomes (monte_carlo.py)',
        dependencies: 'Amortization inputs & shock parameter distributions',
        boundary: 'Offline sensitivity kernel',
        failureScenario:
          'High interest rate + income shock draws identify repayment stress tails across simulated trajectories.',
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
    deploymentNote:
      'React frontend hosted on Vercel streams frames over WebSockets to FastAPI + MediaPipe + PyTorch recognition service.',
    decisions: [
      {
        decision: 'Wrist-centered 63-feature normalization over raw image CNNs',
        rationale:
          'Makes hand pose prediction invariant to frame position and distance while keeping feature vectors lightweight for real-time WebSocket responsiveness.',
      },
      {
        decision: 'Stateful trajectory handling separated for J and Z',
        rationale:
          'Captures dynamic stroke paths across consecutive frames without inflating static letter classifier complexity.',
      },
    ],
    implementationNote:
      '3D geometry rendered from measured detected_Z_Z683.jpg sample using repo hand_landmarker.task (single frame illustrates coordinates only).',
    paths: [],
    steps: [
      {
        label: 'Capture',
        heading: 'Read a webcam frame',
        note: 'The studio sends frames to its recognition service. The hand shown here was measured from the repository’s labelled Z sample.',
        container: 'Camera / Frame Transport',
        technology: 'React · TypeScript · WebSockets',
        inputs: 'RGB browser video frame / sample frame Z683',
        outputs: 'MediaPipe hand detection frame payload',
        dependencies: 'Active WebSocket transport + MediaPipe HandLandmarker',
        boundary: 'Client webcam stream (WebSockets)',
        failureScenario:
          'When no hand enters frame or camera access is disabled, pipeline enters idle awaiting detection cleanly.',
        at: [0, 0],
        source: aslSrc + 'reports/pilot_examples/detected_Z_Z683.jpg',
      },
      {
        label: 'Landmarks',
        heading: 'Describe the hand',
        note: 'MediaPipe estimates 21 XYZ points. The normalizer centers them on the wrist, scales for hand size and flattens them to 63 features.',
        container: 'Wrist-Relative Normalizer',
        technology: 'MediaPipe · NumPy · Python',
        inputs: '21 raw MediaPipe XYZ image-space coordinates',
        outputs: '63 scale- & translation-normalized float features',
        dependencies: 'Wrist origin landmark (#0) + scale reference norm',
        boundary: 'Geometric transform (normalizer.py)',
        failureScenario:
          'Zero-span degenerate bounding landmarks guard against divide-by-zero scaling errors.',
        at: [0, 0],
        source: aslSrc + 'src/landmarks/normalizer.py',
      },
      {
        label: 'Inference',
        heading: 'Resolve a letter over time',
        note: 'The PyTorch classifier reads static poses. J and Z also need motion across frames. This single Z frame illustrates only the hand geometry.',
        container: 'PyTorch Pose + Trajectory Worker',
        technology: 'PyTorch · FastAPI · State Machine',
        inputs: 'Normalized 63-dim landmark vector + temporal buffer',
        outputs: 'Predicted sign label + stability state (recognition_service.py)',
        dependencies: 'Trained PyTorch weights + rolling frame history buffer',
        boundary: 'FastAPI Python inference server',
        failureScenario:
          'Transient ambiguous intermediate hand shapes are suppressed by stability filtering before token commit.',
        at: [0, 0],
        source: aslSrc + 'src/api/recognition_service.py',
      },
      {
        label: 'Speech',
        heading: 'Speak the assembled text',
        note: 'Stable predictions enter the text buffer. Its speech control asks the browser to read the assembled text aloud.',
        container: 'Text Buffer & Web Speech UI',
        technology: 'React · Web Speech API',
        inputs: 'Committed letter stream above stability window',
        outputs: 'Assembled sentence string & SpeechSynthesis utterance',
        dependencies: 'Browser Web Speech synthesis engine',
        boundary: 'Browser client (TextBufferPanel.tsx)',
        failureScenario:
          'Unsupported speech synthesis browsers degrade gracefully to silent text buffer composition.',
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
    deploymentNote:
      'Terraform provisions dual-AZ AWS VPC infrastructure (`terraform/*.tf`); Ansible (`ansible/site.yml`) provisions Nginx + database connectivity tests via public Bastion jump host.',
    decisions: [
      {
        decision: 'Place RDS inside existing private AZ subnets instead of separate DB tier subnets',
        rationale:
          'Reuses the two private availability-zone subnets across Terraform modules while keeping `publicly_accessible = false` and optional Multi-AZ flag.',
      },
      {
        decision: 'Default single NAT Gateway vs per-AZ NAT toggle',
        rationale:
          'Documents the resilience vs hourly EIP/NAT cost trade-off explicitly in `terraform/nat.tf` and `variables.tf`.',
      },
    ],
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
        technology: 'AWS ALB · Terraform (`alb.tf`)',
        inputs: 'Internet HTTP/HTTPS requests (0.0.0.0/0)',
        outputs: 'Target-checked HTTP requests to healthy private EC2 instances',
        dependencies: 'Public subnets AZ-A & AZ-B + 30s×2 target health probes',
        boundary: 'Public subnets (AZ-A & AZ-B)',
        failureScenario:
          'Two consecutive 30s failed target health checks drain traffic cleanly away from an impaired EC2 zone.',
        at: [60, 12],
        source: awsSrc + 'terraform/alb.tf',
      },
      {
        label: 'EC2 · A',
        heading: 'Serve traffic in zone A',
        note: 'The first private web instance serves Nginx. The security group accepts application traffic from the load balancer.',
        container: 'Private Web Instance (Zone A)',
        technology: 'Amazon Linux EC2 · Nginx · Linux',
        inputs: 'ALB target-group traffic + Ansible SSH via Bastion',
        outputs: 'Rendered HTML response / private RDS query',
        dependencies: 'ALB Security Group + NAT-A egress for OS updates',
        boundary: 'Private subnet · AZ-A (no public IP)',
        failureScenario:
          'AZ-A instance loss triggers ALB rerouting solely to surviving EC2 Zone B capacity.',
        at: [25, 65],
        source: awsSrc + 'terraform/ec2.tf',
      },
      {
        label: 'EC2 · B',
        heading: 'Serve traffic in zone B',
        note: 'A second private web instance provides another target for the load balancer. Ansible deploys the same application page to both.',
        container: 'Private Web Instance (Zone B)',
        technology: 'Amazon Linux EC2 · Nginx · Ansible',
        inputs: 'ALB target-group traffic + Ansible SSH via Bastion',
        outputs: 'Rendered HTML response / private RDS query',
        dependencies: 'ALB Security Group + NAT-B egress + Bastion SSH',
        boundary: 'Private subnet · AZ-B (no public IP)',
        failureScenario:
          'Sustains full ingress traffic if Zone A web host becomes unhealthy until capacity recovers.',
        at: [75, 65],
        source: awsSrc + 'ansible/site.yml',
      },
      {
        label: 'RDS MySQL',
        heading: 'Isolate the database',
        note: 'RDS sits in a subnet group spanning both private subnets. The project defaults to single-AZ MySQL, with optional Multi-AZ standby.',
        container: 'Private RDS MySQL',
        technology: 'AWS RDS MySQL · Private Subnet Group',
        inputs: 'SQL queries restricted to EC2 web security group (:3306)',
        outputs: 'Persisted relational records (optional Multi-AZ flag in Terraform)',
        dependencies: 'Web security group ingress (:3306 only) + private subnet group',
        boundary: 'Private DB subnet group (publicly_accessible = false)',
        failureScenario:
          'When deployed with single-AZ default, database impairment disrupts both web zones until Multi-AZ standby is enabled.',
        at: [50, 89],
        source: awsSrc + 'terraform/rds.tf',
      },
      {
        label: 'NAT · A',
        heading: 'Give private instances outbound access',
        note: 'The default provisions one NAT gateway per availability zone. A lower-cost configuration routes both private subnets through one gateway.',
        container: 'NAT Gateway (Zone A)',
        technology: 'AWS NAT Gateway · Elastic IP',
        inputs: 'Outbound OS package pulls from Private AZ-A',
        outputs: 'Translated internet egress via Zone A Elastic IP',
        dependencies: 'Public route table -> Internet Gateway',
        boundary: 'Public subnet · AZ-A',
        failureScenario:
          'Zone-local NAT avoids cross-AZ egress failure during Zone B gateway disruption.',
        at: [25, 39],
        source: awsSrc + 'terraform/nat.tf',
      },
      {
        label: 'Bastion',
        heading: 'Configure the private web tier',
        note: 'The public bastion is the administrative entry point. Ansible reaches the private instances through it to install Nginx and check database connectivity.',
        container: 'Public Bastion Jump Host',
        technology: 'EC2 Bastion · SSH Proxy · Ansible Control',
        inputs: 'Admin SSH session (key-restricted CIDR)',
        outputs: 'Proxied Ansible SSH provisioning into private EC2 hosts',
        dependencies: 'Admin SSH key pair + restricted security group CIDR',
        boundary: 'Public admin subnet (ansible/site.yml)',
        failureScenario:
          'Private EC2 nodes reject direct SSH from the internet, preventing external admin access if Bastion is down.',
        at: [23, 12],
        source: awsSrc + 'ansible/site.yml',
      },
      {
        label: 'NAT · B',
        heading: 'Keep egress local to zone B',
        note: 'The default second NAT gateway serves the second private subnet. Outbound connections can return through the same availability zone.',
        container: 'NAT Gateway (Zone B)',
        technology: 'AWS NAT Gateway · Route Tables',
        inputs: 'Outbound OS package pulls from Private AZ-B',
        outputs: 'Translated internet egress via Zone B Elastic IP',
        dependencies: 'Public subnet AZ-B -> Internet Gateway',
        boundary: 'Public subnet · AZ-B',
        failureScenario:
          'Shared single-NAT fallback routes both private subnets through one AZ gateway at lower baseline cost.',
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

export interface TemperatureReading {
  index: number;
  timeLabel: string;
  fullTimestamp: string;
  payloadTemp: number;
  ambientTemp: number;
}

export interface ResponseOption {
  id: 'wait' | 'divert' | 'backup';
  code: string;
  title: string;
  theme: 'blue' | 'teal' | 'amber';
  estimateLabel: string;
  summary: string;
  requiredResources: string[];
  operationalAssumptions: string[];
  potentialRisks: string[];
}

export interface PersistedDecision {
  id: string;
  shipmentId: string;
  responseId: ResponseOption['id'];
  responseTitle: string;
  approverName: string;
  timestamp: string;
  notes: string;
}

export const SHIPMENT_META = {
  id: 'FW-001',
  title: 'Winter Vaccine Cold-Chain Shipment',
  destination: 'Primary Health Centre Rampur, North India',
  carrier: 'Regional Cold-Chain Van #04',
  shipmentStatus: 'DELAYED IN FOG',
  monitoringStatus: 'INSUFFICIENT MONITORING DATA',
  delayMinutes: 55,
  updatedEta: '15 Dec 2026, 12:35 AM IST',
  lowerLimit: 2.0,
  upperLimit: 8.0,
  sourceTag: 'FW-001_COLDCHAIN_STREAM',
  disclaimer:
    '2–8°C is configured for this vaccine shipment profile. Actual vaccine storage requirements and freeze sensitivity are product-specific.',
  footerDisclaimer:
    'Frostwatch is a decision-support platform. It does not independently determine vaccine viability or authorize administration. Product-specific guidance and authorized human verification remain essential.',
} as const;

export const FOG_SCENARIO_READINGS: TemperatureReading[] = [
  {
    index: 1,
    timeLabel: '11:15 PM',
    fullTimestamp: '14 Dec 2026, 11:15 PM IST',
    payloadTemp: 5.2,
    ambientTemp: -0.8,
  },
  {
    index: 2,
    timeLabel: '11:25 PM',
    fullTimestamp: '14 Dec 2026, 11:25 PM IST',
    payloadTemp: 4.8,
    ambientTemp: -1.1,
  },
  {
    index: 3,
    timeLabel: '11:35 PM',
    fullTimestamp: '14 Dec 2026, 11:35 PM IST',
    payloadTemp: 4.4,
    ambientTemp: -1.5,
  },
  {
    index: 4,
    timeLabel: '11:45 PM',
    fullTimestamp: '14 Dec 2026, 11:45 PM IST',
    payloadTemp: 4.0,
    ambientTemp: -1.8,
  },
  {
    index: 5,
    timeLabel: '11:55 PM',
    fullTimestamp: '14 Dec 2026, 11:55 PM IST',
    payloadTemp: 3.6,
    ambientTemp: -2.1,
  },
  {
    index: 6,
    timeLabel: '12:05 AM',
    fullTimestamp: '15 Dec 2026, 12:05 AM IST',
    payloadTemp: 3.2,
    ambientTemp: -2.4,
  },
  {
    index: 7,
    timeLabel: '12:15 AM',
    fullTimestamp: '15 Dec 2026, 12:15 AM IST',
    payloadTemp: 2.8,
    ambientTemp: -2.7,
  },
  {
    index: 8,
    timeLabel: '12:25 AM',
    fullTimestamp: '15 Dec 2026, 12:25 AM IST',
    payloadTemp: 2.4,
    ambientTemp: -2.9,
  },
  {
    index: 9,
    timeLabel: '12:35 AM',
    fullTimestamp: '15 Dec 2026, 12:35 AM IST',
    payloadTemp: 2.0,
    ambientTemp: -3.0,
  },
];

export const WHAT_SYSTEM_KNOWS: string[] = [
  'Payload temperature has declined monotonically by 3.2°C across 9 telemetry packets (5.2°C down to 2.0°C).',
  'The latest recorded payload reading (2.0°C) sits directly on the lower configured boundary with 0.0°C remaining thermal margin.',
  'External ambient air outside the insulated compartment is sub-zero (-3.0°C) under dense North India winter fog.',
  'Zero excursions below 2.0°C were logged within the 9-reading telemetry window prior to the last packet.',
];

export const WHAT_NEEDS_VERIFICATION: string[] = [
  'Current thermal state after 12:35 AM IST — telemetry freshness is stale and temperature may have crossed below 2.0°C during the ongoing fog delay.',
  'Internal vial-level temperature and physical shake-test or freeze-indicator (Freeze-tag) inspection upon van access.',
  'Exact vaccine inventory manifest inside FW-001 to determine product-specific freeze sensitivity.',
  'Whether passive carrier phase-change packs or van insulation seals remain intact while stationary.',
];

export const AI_INSIGHTS_DATA = {
  agentStatus: 'Strands-Powered Advisory Ready · Non-Diagnostic',
  situationSummary:
    'Shipment FW-001 is delayed by 55 minutes in dense winter fog en route to Primary Health Centre Rampur. Across 9 readings ending at 12:35 AM IST, payload temperature dropped steadily from 5.2°C to 2.0°C while external ambient air fell to -3.0°C.',
  evidenceObserved: [
    {
      label: 'Linear Cooling Rate',
      value: '-0.4°C / 10 min',
      detail: 'Consistent downward slope across all 9 intervals without thermal stabilization.',
    },
    {
      label: 'Lower Boundary Margin',
      value: '0.0°C Buffer',
      detail: 'Latest sensor reading sits exactly at the 2.0°C lower configured threshold.',
    },
    {
      label: 'Telemetry Continuity',
      value: 'Stale Freshness',
      detail: 'No new packet received after 12:35 AM IST; unmonitored drift cannot be ruled out.',
    },
  ],
  riskInterpretation:
    'Although zero threshold excursions were recorded in the captured window, extrapolating the -0.4°C per 10-minute trajectory against -3.0°C ambient conditions places the payload at elevated near-term risk of sub-2.0°C cooling. Because recent telemetry is stale, deterministic rules classify the shipment as having insufficient monitoring data rather than confirming thermal compliance.',
  missingInformation: [
    'Live payload sensor reading after 12:35 AM IST and confirmation of van heater or passive liner performance.',
    'Physical state of electronic freeze indicators and Vaccine Vial Monitors (VVMs) inside the carrier.',
    'Updated highway visibility and realistic clearance window from the transport driver.',
  ],
  suggestedAction:
    'Prepare contingency cold-chain transfer immediately rather than passively waiting out an unverified fog delay. Dispatching backup conditioned cold-chain equipment—or diverting the van to the nearest powered health sub-centre if reachable within 25–45 minutes—reduces unmonitored exposure below 2.0°C.',
  humanVerification: [
    'Contact driver directly to verify current location, visibility, and onboard logger display reading.',
    'Do not administer or discard any doses based solely on software alerts; quarantine payload on arrival until freeze indicators and supervisor checks are completed.',
    'Record the chosen operational path below with health worker identification for cold-chain audit traceability.',
  ],
};

export const RESPONSE_OPTIONS: ResponseOption[] = [
  {
    id: 'wait',
    code: 'Option 01',
    title: 'Wait for the Delivery Van',
    theme: 'blue',
    estimateLabel: 'Depends on remaining fog delay',
    summary:
      'Maintain the original route to PHC Rampur and await van arrival once highway visibility improves, while initiating periodic driver voice check-ins.',
    requiredResources: [
      'Direct phone contact with van driver for 15-minute logger readouts',
      'Prepared receiving ILR (Ice-Lined Refrigerator) space at PHC Rampur',
      'Quarantine tray and freeze-indicator inspection checklist on arrival',
    ],
    operationalAssumptions: [
      'Dense fog clears promptly enough to prevent prolonged stationary cooling',
      'Insulated vaccine carrier retains passive buffering near 2.0°C without crossing sub-zero',
      'Driver can safely read and relay the external digital logger display',
    ],
    potentialRisks: [
      'Continued -3.0°C ambient cooling could push payload below 2.0°C before arrival',
      'Stale telemetry leaves health staff without continuous confirmation during delay',
      'Extended delay may disrupt scheduled morning immunization clinic hours',
    ],
  },
  {
    id: 'divert',
    code: 'Option 02',
    title: 'Divert to an Alternative Clinic',
    theme: 'teal',
    estimateLabel: 'Illustrative estimate: 25–45 minutes',
    summary:
      'Reroute the delivery van to the nearest intermediate Block Primary Health Centre with active cold-chain storage ahead of the thickest fog corridor.',
    requiredResources: [
      'Receiving confirmation from alternate clinic cold-chain handler',
      'Verified backup ILR capacity (2–8°C) and continuous power/solar backup',
      'Updated manifest transfer record and district immunization officer approval',
    ],
    operationalAssumptions: [
      'Alternate route experiences lighter fog and remains passable for the van',
      'Intermediate clinic is staffed for overnight emergency cold-chain intake',
      'Payload can be transferred and re-logged later without compromising Rampur supply',
    ],
    potentialRisks: [
      'Coordination lag at night could still leave the van idling in sub-zero air',
      'Additional handling during intermediate transfer introduces brief door-open exposure',
      'PHC Rampur may face a temporary stock delay requiring secondary morning dispatch',
    ],
  },
  {
    id: 'backup',
    code: 'Option 03',
    title: 'Send Backup Cold-Chain Equipment',
    theme: 'amber',
    estimateLabel: 'Illustrative estimate: 30–60 minutes',
    summary:
      'Dispatch a local two-wheeler or support vehicle carrying pre-conditioned cold boxes, calibrated data loggers, and thermal blankets to intercept the stranded van.',
    requiredResources: [
      'Conditioned passive cold boxes (stabilized at +4°C) and calibrated digital logger',
      'Insulated thermal wrap / protective barrier packs for sub-zero ambient protection',
      'Field support courier and verified GPS milestone from the van driver',
    ],
    operationalAssumptions: [
      'Van location is within safe local two-wheeler / support vehicle intercept range',
      'Conditioned cold-box packs are pre-equilibrated (not straight from -20°C freezer)',
      'Roadside visual inspection and logger transfer can be performed rapidly',
    ],
    potentialRisks: [
      'Improperly conditioned ice packs could inadvertently worsen freeze risk if unverified',
      'Courier travel in winter fog poses road safety hazards requiring supervisor sign-off',
      'Brief ambient exposure during box transfer must be minimized under -3.0°C air',
    ],
  },
];

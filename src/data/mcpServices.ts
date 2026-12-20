import type {
  McpService,
  PharmacyHighlight,
  ServiceCategory,
} from '../types/pharmacy';

export const SERVICE_CATEGORIES: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'pharmacy', label: 'Pharmacy & Store' },
  { id: 'workspace', label: 'Google Workspace' },
  { id: 'research', label: 'Research & Utility' },
];

export const MCP_SERVICES: McpService[] = [
  {
    id: 'dwatson-lookup',
    name: 'D.Watson Medicine Lookup',
    category: 'pharmacy',
    categoryLabel: 'Live Inventory',
    description:
      'Search medicine details and availability across D.Watson stock listings, pack sizes, and current prices.',
    capabilities: 'Brand & generic lookup · Stock status · Pricing',
    samplePrompt:
      'Check availability and price for Panadol Extra 500mg tablets at D.Watson.',
    icon: 'pill',
    accent: 'teal',
  },
  {
    id: 'rag-knowledge-base',
    name: 'RAG Knowledge Base (Simple Vector Store)',
    category: 'pharmacy',
    categoryLabel: 'Store Policies',
    description:
      'Query store documents and medicine policies including prescription handling, return rules, and delivery hours.',
    capabilities: 'Semantic search · Return policy · Storage guidelines',
    samplePrompt:
      'What is MediPlus Medicine Store’s return policy for refrigerated medicines?',
    icon: 'database',
    accent: 'sky',
  },
  {
    id: 'gmail-integration',
    name: 'Gmail Integration',
    category: 'workspace',
    categoryLabel: 'Messaging',
    description:
      'Send order confirmations, receipts, or inquiry emails directly to customers or pharmacy staff.',
    capabilities: 'Order confirmations · Digital receipts · Inquiries',
    samplePrompt:
      'Draft and send an order confirmation email receipt to customer@example.com for Order #MP-2041.',
    icon: 'mail',
    accent: 'emerald',
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    category: 'workspace',
    categoryLabel: 'Scheduling',
    description:
      'Schedule medicine refill reminders or pharmacist consultations with clear date and dosage notes.',
    capabilities: 'Refill alerts · Pharmacist consultations · Follow-ups',
    samplePrompt:
      'Schedule a medicine refill reminder on Google Calendar for next Monday at 10:00 AM for Metformin 500mg.',
    icon: 'calendar',
    accent: 'amber',
  },
  {
    id: 'google-sheets-logger',
    name: 'Google Sheets Logger',
    category: 'workspace',
    categoryLabel: 'Order Records',
    description:
      'Append order/customer records automatically into the pharmacy tracking spreadsheet for clean auditing.',
    capabilities: 'Auto-append rows · Customer log · Order history',
    samplePrompt:
      'Log a new order in Google Sheets: Customer Ali Raza, 2 packs of Augmentin 625mg, Cash on Delivery.',
    icon: 'table',
    accent: 'green',
  },
  {
    id: 'wikipedia-search',
    name: 'Wikipedia Search',
    category: 'research',
    categoryLabel: 'Medical Reference',
    description:
      'Fetch general medical and drug reference information such as active ingredients, history, and pharmacology.',
    capabilities: 'Drug monographs · Active compounds · General context',
    samplePrompt:
      'Search Wikipedia for an overview of Amoxicillin, its drug class, and common clinical uses.',
    icon: 'book',
    accent: 'indigo',
  },
  {
    id: 'web-http-search',
    name: 'Web / HTTP Search',
    category: 'research',
    categoryLabel: 'Live Web',
    description:
      'Run real-time external search queries for manufacturer updates, drug recalls, or current healthcare guidance.',
    capabilities: 'Live lookups · Recall checks · External sources',
    samplePrompt:
      'Search the web for the latest storage instructions and adult dosing guidelines for Cetirizine 10mg.',
    icon: 'globe',
    accent: 'cyan',
  },
  {
    id: 'calculator',
    name: 'Calculator',
    category: 'research',
    categoryLabel: 'Precision Math',
    description:
      'Perform quick dosage, bill, or quantity calculations with accurate totals, discounts, and strip counts.',
    capabilities: 'Bill totals · Course quantity · Discount math',
    samplePrompt:
      'Calculate the total bill for 3 strips of tablets at Rs. 185 each and 2 syrups at Rs. 340 each with a 10% discount.',
    icon: 'calculator',
    accent: 'violet',
  },
];

export const PHARMACY_HIGHLIGHTS: PharmacyHighlight[] = [
  {
    id: 'inventory-lookup',
    eyebrow: 'Verified Stock',
    title: 'Real-Time Medicine Availability',
    description:
      'Check brand and generic stock details, strip counts, and transparent pricing across trusted pharmacy listings in seconds.',
    imageUrl: '/src/assets/images/pharmacy_inventory_shelves_1797761425913.jpg',
    imageAlt:
      'Sunlit modern pharmacy shelves lined with amber apothecary bottles and teal medicine boxes',
    prompt:
      'Check availability and price for Panadol Extra 500mg tablets at D.Watson.',
    actionLabel: 'Check Stock in Chat',
  },
  {
    id: 'pharmacist-guidance',
    eyebrow: 'Personal Care',
    title: 'Consultations & Refill Reminders',
    description:
      'Book pharmacist consultations and set timely Google Calendar alerts so ongoing prescriptions are never missed.',
    imageUrl: '/src/assets/images/pharmacist_tablet_consult_1797761425033.jpg',
    imageAlt:
      'Smiling pharmacist reviewing care notes on a digital tablet with a patient at a bright counter',
    prompt:
      'Schedule a pharmacist consultation and refill reminder for next Tuesday at 11:00 AM.',
    actionLabel: 'Schedule Reminder',
  },
  {
    id: 'care-delivery',
    eyebrow: 'Order Tracking',
    title: 'Seamless Logging & Digital Receipts',
    description:
      'Automatically record customer orders to Google Sheets and dispatch polished confirmation emails through Gmail.',
    imageUrl: '/src/assets/images/pharmacy_delivery_package_1797761425250.jpg',
    imageAlt:
      'Clean white and soft teal eco-friendly pharmacy delivery box arranged with medicine cartons',
    prompt:
      'Log a new delivery order in Google Sheets and prepare a Gmail confirmation receipt.',
    actionLabel: 'Log an Order',
  },
];

export const QUICK_SUGGESTIONS: string[] = [
  'Check price & stock for Panadol Extra',
  'Calculate a 30-day refill total',
  'Explain our return policy for syrups',
  'Schedule a refill reminder for Monday',
];

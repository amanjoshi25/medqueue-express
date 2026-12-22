import type { Medicine, StoreConfig } from '@/types/pharmacy';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  storeName: 'Maa Sharada Medical Store',
  tagline: 'Trusted Kanpur Pharmacy • Flat 15% OFF on All Medicines',
  address: 'Shop 14, Kidwai Nagar Main Road, Near Chauraha',
  city: 'Kanpur, Uttar Pradesh - 208011',
  phone: '+91 98390 45120',
  timings: '8:00 AM – 10:30 PM (All Days)',
  licenseNumber: 'UP-KN-20B-114820',
  gstNumber: '09AABCM4820R1Z5',
  discountPercent: 15,
  isOpen: true,
  closedMessage:
    'Online Express Pickup is currently paused. Please visit our counter during store hours (8:00 AM – 10:30 PM) or check back shortly.',
  nextTokenSequence: 101,
};

/**
 * 38 realistic, high-volume Indian pharmacy SKUs with exact salt compositions.
 * Multiple brands share identical salt strings to power the 1-click Same-Salt Matcher.
 * Dolo 650 and Augmentin 625 Duo are intentionally marked out of stock initially so
 * the Same-Salt substitution workflow can be demonstrated effortlessly.
 */
export const INITIAL_MEDICINES: Medicine[] = [
  // --- Paracetamol 650mg (Shared Salt Group 1) ---
  {
    id: 'med-dolo-650',
    brandName: 'Dolo 650',
    saltComposition: 'Paracetamol 650mg',
    packSize: 'Strip of 15 tablets',
    mrp: 35,
    category: 'Fever & Pain',
    manufacturer: 'Micro Labs',
    inStock: false,
    shelfLocation: 'Rack A-1',
  },
  {
    id: 'med-calpol-650',
    brandName: 'Calpol 650',
    saltComposition: 'Paracetamol 650mg',
    packSize: 'Strip of 15 tablets',
    mrp: 34,
    category: 'Fever & Pain',
    manufacturer: 'GSK',
    inStock: true,
    shelfLocation: 'Rack A-1',
  },
  {
    id: 'med-p-650',
    brandName: 'P-650',
    saltComposition: 'Paracetamol 650mg',
    packSize: 'Strip of 15 tablets',
    mrp: 29,
    category: 'Fever & Pain',
    manufacturer: 'Apex Labs',
    inStock: true,
    shelfLocation: 'Rack A-2',
  },

  // --- Pantoprazole 40mg + Domperidone 30mg (Shared Salt Group 2) ---
  {
    id: 'med-pan-d',
    brandName: 'Pan-D',
    saltComposition: 'Pantoprazole 40mg + Domperidone 30mg',
    packSize: 'Strip of 15 capsules',
    mrp: 229,
    category: 'Acidity & Gastro',
    manufacturer: 'Alkem Labs',
    inStock: true,
    shelfLocation: 'Rack B-2',
    prescriptionRequired: true,
  },
  {
    id: 'med-pantocid-dsr',
    brandName: 'Pantocid DSR',
    saltComposition: 'Pantoprazole 40mg + Domperidone 30mg',
    packSize: 'Strip of 15 capsules',
    mrp: 215,
    category: 'Acidity & Gastro',
    manufacturer: 'Sun Pharma',
    inStock: true,
    shelfLocation: 'Rack B-2',
    prescriptionRequired: true,
  },
  {
    id: 'med-pantop-d-sr',
    brandName: 'Pantop-D SR',
    saltComposition: 'Pantoprazole 40mg + Domperidone 30mg',
    packSize: 'Strip of 15 capsules',
    mrp: 198,
    category: 'Acidity & Gastro',
    manufacturer: 'Aristo Pharma',
    inStock: true,
    shelfLocation: 'Rack B-3',
    prescriptionRequired: true,
  },

  // --- Amoxycillin 500mg + Clavulanic Acid 125mg (Shared Salt Group 3) ---
  {
    id: 'med-augmentin-625',
    brandName: 'Augmentin 625 Duo',
    saltComposition: 'Amoxycillin 500mg + Clavulanic Acid 125mg',
    packSize: 'Strip of 10 tablets',
    mrp: 205,
    category: 'Antibiotic',
    manufacturer: 'GSK',
    inStock: false,
    shelfLocation: 'Rack C-1',
    prescriptionRequired: true,
  },
  {
    id: 'med-moxikind-cv-625',
    brandName: 'Moxikind-CV 625',
    saltComposition: 'Amoxycillin 500mg + Clavulanic Acid 125mg',
    packSize: 'Strip of 10 tablets',
    mrp: 182,
    category: 'Antibiotic',
    manufacturer: 'Mankind Pharma',
    inStock: true,
    shelfLocation: 'Rack C-1',
    prescriptionRequired: true,
  },
  {
    id: 'med-clavam-625',
    brandName: 'Clavam 625',
    saltComposition: 'Amoxycillin 500mg + Clavulanic Acid 125mg',
    packSize: 'Strip of 10 tablets',
    mrp: 199,
    category: 'Antibiotic',
    manufacturer: 'Alkem Labs',
    inStock: true,
    shelfLocation: 'Rack C-2',
    prescriptionRequired: true,
  },

  // --- Telmisartan 40mg (Shared Salt Group 4) ---
  {
    id: 'med-telma-40',
    brandName: 'Telma 40',
    saltComposition: 'Telmisartan 40mg',
    packSize: 'Strip of 15 tablets',
    mrp: 238,
    category: 'Blood Pressure',
    manufacturer: 'Glenmark',
    inStock: true,
    shelfLocation: 'Rack D-1',
    prescriptionRequired: true,
  },
  {
    id: 'med-telmikind-40',
    brandName: 'Telmikind 40',
    saltComposition: 'Telmisartan 40mg',
    packSize: 'Strip of 10 tablets',
    mrp: 112,
    category: 'Blood Pressure',
    manufacturer: 'Mankind Pharma',
    inStock: true,
    shelfLocation: 'Rack D-1',
    prescriptionRequired: true,
  },
  {
    id: 'med-tazloc-40',
    brandName: 'Tazloc 40',
    saltComposition: 'Telmisartan 40mg',
    packSize: 'Strip of 15 tablets',
    mrp: 195,
    category: 'Blood Pressure',
    manufacturer: 'USV Ltd',
    inStock: true,
    lowStock: true,
    shelfLocation: 'Rack D-2',
    prescriptionRequired: true,
  },

  // --- Glimepiride 1mg + Metformin 500mg (Shared Salt Group 5) ---
  {
    id: 'med-glycomet-gp-1',
    brandName: 'Glycomet-GP 1',
    saltComposition: 'Glimepiride 1mg + Metformin 500mg',
    packSize: 'Strip of 15 tablets',
    mrp: 185,
    category: 'Diabetes',
    manufacturer: 'USV Ltd',
    inStock: true,
    shelfLocation: 'Rack E-1',
    prescriptionRequired: true,
  },
  {
    id: 'med-glimestar-m1',
    brandName: 'Glimestar-M1',
    saltComposition: 'Glimepiride 1mg + Metformin 500mg',
    packSize: 'Strip of 15 tablets',
    mrp: 138,
    category: 'Diabetes',
    manufacturer: 'Mankind Pharma',
    inStock: true,
    shelfLocation: 'Rack E-1',
    prescriptionRequired: true,
  },
  {
    id: 'med-amaryl-m1',
    brandName: 'Amaryl M1',
    saltComposition: 'Glimepiride 1mg + Metformin 500mg',
    packSize: 'Strip of 15 tablets',
    mrp: 204,
    category: 'Diabetes',
    manufacturer: 'Sanofi',
    inStock: true,
    shelfLocation: 'Rack E-2',
    prescriptionRequired: true,
  },

  // --- Azithromycin 500mg (Shared Salt Group 6) ---
  {
    id: 'med-azithral-500',
    brandName: 'Azithral 500',
    saltComposition: 'Azithromycin 500mg',
    packSize: 'Strip of 5 tablets',
    mrp: 132,
    category: 'Antibiotic',
    manufacturer: 'Alembic',
    inStock: true,
    shelfLocation: 'Rack C-3',
    prescriptionRequired: true,
  },
  {
    id: 'med-azee-500',
    brandName: 'Azee 500',
    saltComposition: 'Azithromycin 500mg',
    packSize: 'Strip of 5 tablets',
    mrp: 124,
    category: 'Antibiotic',
    manufacturer: 'Cipla',
    inStock: true,
    shelfLocation: 'Rack C-3',
    prescriptionRequired: true,
  },

  // --- Allergy & Cold ---
  {
    id: 'med-allegra-120',
    brandName: 'Allegra 120',
    saltComposition: 'Fexofenadine 120mg',
    packSize: 'Strip of 10 tablets',
    mrp: 242,
    category: 'Allergy & Cold',
    manufacturer: 'Sanofi',
    inStock: true,
    shelfLocation: 'Rack F-1',
  },
  {
    id: 'med-montair-lc',
    brandName: 'Montair LC',
    saltComposition: 'Levocetirizine 5mg + Montelukast 10mg',
    packSize: 'Strip of 15 tablets',
    mrp: 315,
    category: 'Allergy & Cold',
    manufacturer: 'Cipla',
    inStock: true,
    shelfLocation: 'Rack F-2',
    prescriptionRequired: true,
  },
  {
    id: 'med-montek-lc',
    brandName: 'Montek LC',
    saltComposition: 'Levocetirizine 5mg + Montelukast 10mg',
    packSize: 'Strip of 15 tablets',
    mrp: 295,
    category: 'Allergy & Cold',
    manufacturer: 'Sun Pharma',
    inStock: true,
    shelfLocation: 'Rack F-2',
    prescriptionRequired: true,
  },
  {
    id: 'med-okacet',
    brandName: 'Okacet',
    saltComposition: 'Cetirizine 10mg',
    packSize: 'Strip of 10 tablets',
    mrp: 22,
    category: 'Allergy & Cold',
    manufacturer: 'Cipla',
    inStock: true,
    shelfLocation: 'Rack F-3',
  },
  {
    id: 'med-cetzine-10',
    brandName: 'Cetzine 10',
    saltComposition: 'Cetirizine 10mg',
    packSize: 'Strip of 10 tablets',
    mrp: 24,
    category: 'Allergy & Cold',
    manufacturer: 'GSK',
    inStock: true,
    shelfLocation: 'Rack F-3',
  },

  // --- Fever & Pain Essentials ---
  {
    id: 'med-crocin-advance',
    brandName: 'Crocin Advance',
    saltComposition: 'Paracetamol 500mg (Optizorb)',
    packSize: 'Strip of 20 tablets',
    mrp: 24,
    category: 'Fever & Pain',
    manufacturer: 'GSK',
    inStock: true,
    shelfLocation: 'Rack A-2',
  },
  {
    id: 'med-combiflam',
    brandName: 'Combiflam',
    saltComposition: 'Ibuprofen 400mg + Paracetamol 325mg',
    packSize: 'Strip of 20 tablets',
    mrp: 48,
    category: 'Fever & Pain',
    manufacturer: 'Sanofi',
    inStock: true,
    shelfLocation: 'Rack A-3',
  },
  {
    id: 'med-ibugesic-plus',
    brandName: 'Ibugesic Plus',
    saltComposition: 'Ibuprofen 400mg + Paracetamol 325mg',
    packSize: 'Strip of 20 tablets',
    mrp: 46,
    category: 'Fever & Pain',
    manufacturer: 'Cipla',
    inStock: true,
    shelfLocation: 'Rack A-3',
  },

  // --- Heart & Cholesterol ---
  {
    id: 'med-ecosprin-75',
    brandName: 'Ecosprin 75',
    saltComposition: 'Aspirin 75mg',
    packSize: 'Strip of 14 tablets',
    mrp: 6,
    category: 'Heart & Cholesterol',
    manufacturer: 'USV Ltd',
    inStock: true,
    shelfLocation: 'Rack D-3',
    prescriptionRequired: true,
  },
  {
    id: 'med-atorva-10',
    brandName: 'Atorva 10',
    saltComposition: 'Atorvastatin 10mg',
    packSize: 'Strip of 15 tablets',
    mrp: 98,
    category: 'Heart & Cholesterol',
    manufacturer: 'Zydus Cadila',
    inStock: true,
    shelfLocation: 'Rack D-4',
    prescriptionRequired: true,
  },
  {
    id: 'med-storvas-10',
    brandName: 'Storvas 10',
    saltComposition: 'Atorvastatin 10mg',
    packSize: 'Strip of 15 tablets',
    mrp: 102,
    category: 'Heart & Cholesterol',
    manufacturer: 'Sun Pharma',
    inStock: true,
    shelfLocation: 'Rack D-4',
    prescriptionRequired: true,
  },
  {
    id: 'med-rosuvas-10',
    brandName: 'Rosuvas 10',
    saltComposition: 'Rosuvastatin 10mg',
    packSize: 'Strip of 15 tablets',
    mrp: 298,
    category: 'Heart & Cholesterol',
    manufacturer: 'Sun Pharma',
    inStock: true,
    shelfLocation: 'Rack D-5',
    prescriptionRequired: true,
  },
  {
    id: 'med-rozavel-10',
    brandName: 'Rozavel 10',
    saltComposition: 'Rosuvastatin 10mg',
    packSize: 'Strip of 15 tablets',
    mrp: 265,
    category: 'Heart & Cholesterol',
    manufacturer: 'Sun Pharma',
    inStock: true,
    shelfLocation: 'Rack D-5',
    prescriptionRequired: true,
  },

  // --- Thyroid ---
  {
    id: 'med-thyronorm-50',
    brandName: 'Thyronorm 50mcg',
    saltComposition: 'Levothyroxine Sodium 50mcg',
    packSize: 'Bottle of 120 tablets',
    mrp: 214,
    category: 'Thyroid',
    manufacturer: 'Abbott',
    inStock: true,
    shelfLocation: 'Rack G-1',
    prescriptionRequired: true,
  },
  {
    id: 'med-eltroxin-50',
    brandName: 'Eltroxin 50mcg',
    saltComposition: 'Levothyroxine Sodium 50mcg',
    packSize: 'Bottle of 120 tablets',
    mrp: 208,
    category: 'Thyroid',
    manufacturer: 'GSK',
    inStock: true,
    shelfLocation: 'Rack G-1',
    prescriptionRequired: true,
  },

  // --- Diabetes extra ---
  {
    id: 'med-glycomet-500-sr',
    brandName: 'Glycomet 500 SR',
    saltComposition: 'Metformin 500mg SR',
    packSize: 'Strip of 20 tablets',
    mrp: 49,
    category: 'Diabetes',
    manufacturer: 'USV Ltd',
    inStock: true,
    shelfLocation: 'Rack E-2',
    prescriptionRequired: true,
  },

  // --- Vitamins & Supplements ---
  {
    id: 'med-shelcal-500',
    brandName: 'Shelcal 500',
    saltComposition: 'Calcium 500mg + Vitamin D3 250IU',
    packSize: 'Strip of 15 tablets',
    mrp: 144,
    category: 'Vitamins & Supplements',
    manufacturer: 'Torrent Pharma',
    inStock: true,
    shelfLocation: 'Rack H-1',
  },
  {
    id: 'med-cipcal-500',
    brandName: 'Cipcal 500',
    saltComposition: 'Calcium 500mg + Vitamin D3 250IU',
    packSize: 'Strip of 15 tablets',
    mrp: 108,
    category: 'Vitamins & Supplements',
    manufacturer: 'Cipla',
    inStock: true,
    shelfLocation: 'Rack H-1',
  },
  {
    id: 'med-neurobion-forte',
    brandName: 'Neurobion Forte',
    saltComposition: 'Vitamin B-Complex Forte (B1, B6, B12)',
    packSize: 'Strip of 30 tablets',
    mrp: 44,
    category: 'Vitamins & Supplements',
    manufacturer: 'P&G Health',
    inStock: true,
    shelfLocation: 'Rack H-2',
  },
  {
    id: 'med-limcee-500',
    brandName: 'Limcee 500mg',
    saltComposition: 'Ascorbic Acid (Vitamin C) 500mg',
    packSize: 'Strip of 15 chewable tablets',
    mrp: 26,
    category: 'Vitamins & Supplements',
    manufacturer: 'Abbott',
    inStock: true,
    shelfLocation: 'Rack H-2',
  },

  // --- First Aid & OTC ---
  {
    id: 'med-electral-ors',
    brandName: 'Electral Powder',
    saltComposition: 'ORS (WHO Oral Rehydration Salts)',
    packSize: 'Sachet of 21.8g',
    mrp: 23,
    category: 'First Aid & OTC',
    manufacturer: 'FDC Ltd',
    inStock: true,
    shelfLocation: 'Counter Front',
  },
  {
    id: 'med-volini-gel',
    brandName: 'Volini Gel',
    saltComposition: 'Diclofenac Diethylamine + Menthol + Methyl Salicylate',
    packSize: 'Tube of 30g',
    mrp: 122,
    category: 'First Aid & OTC',
    manufacturer: 'Sun Pharma',
    inStock: true,
    shelfLocation: 'Counter Front',
  },
  {
    id: 'med-digene-gel',
    brandName: 'Digene Gel Mint',
    saltComposition: 'Magnesium Hydroxide + Simethicone + Aluminium Hydroxide',
    packSize: 'Bottle of 200ml',
    mrp: 168,
    category: 'Acidity & Gastro',
    manufacturer: 'Abbott',
    inStock: true,
    shelfLocation: 'Rack B-4',
  },
];

/**
 * Built-in SVG data URL simulating an uploaded doctor's prescription (Parcha)
 * so demo seeded orders work completely offline with zero broken external links.
 */
export const SAMPLE_PARCHA_DATA_URL = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="780" viewBox="0 0 600 780">
  <rect width="600" height="780" fill="#fffdf7"/>
  <rect x="16" y="16" width="568" height="748" fill="none" stroke="#d1d5db" stroke-width="2" rx="8"/>
  <rect x="16" y="16" width="568" height="118" fill="#ecfdf5" rx="8"/>
  <line x1="16" y1="134" x2="584" y2="134" stroke="#047857" stroke-width="3"/>
  <text x="40" y="58" font-family="Georgia, serif" font-size="26" font-weight="bold" fill="#065f46">Dr. Arvind Mishra, MBBS, MD</text>
  <text x="40" y="84" font-family="Arial, sans-serif" font-size="14" fill="#047857">Consultant Physician • Reg. No. UP-48219</text>
  <text x="40" y="108" font-family="Arial, sans-serif" font-size="13" fill="#475569">Swaroop Nagar Clinic, Kanpur • Mon–Sat 5 PM – 9 PM</text>
  <text x="40" y="172" font-family="Arial, sans-serif" font-size="15" fill="#334155">Patient: <tspan font-weight="bold">Sunita Devi (54/F)</tspan></text>
  <text x="420" y="172" font-family="Arial, sans-serif" font-size="14" fill="#334155">Date: 21/12/2026</text>
  <line x1="40" y1="188" x2="560" y2="188" stroke="#cbd5e1" stroke-dasharray="4 4"/>
  <text x="44" y="242" font-family="Georgia, serif" font-size="44" font-style="italic" font-weight="bold" fill="#0f172a">Rx</text>
  <g font-family="Georgia, serif" font-size="22" fill="#1e293b">
    <text x="64" y="305">1. Cap. Pan-D  —  1-0-0 (Before Breakfast) x 15 days</text>
    <text x="64" y="365">2. Tab. Telma 40  —  1-0-0 (Morning) x 30 days</text>
    <text x="64" y="425">3. Tab. Glycomet-GP 1  —  1-0-0 x 15 days</text>
    <text x="64" y="485">4. Tab. Shelcal 500  —  0-1-0 (After Lunch) x 15 days</text>
    <text x="64" y="545">5. Tab. Dolo 650  —  SOS (If fever &gt; 100°F)</text>
  </g>
  <rect x="44" y="592" width="512" height="58" fill="#f8fafc" stroke="#cbd5e1" rx="6"/>
  <text x="62" y="618" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#334155">Advice:</text>
  <text x="62" y="638" font-family="Arial, sans-serif" font-size="14" fill="#475569">Low salt diet, daily 30 min walk. Review after 15 days with BP chart.</text>
  <line x1="390" y1="712" x2="545" y2="712" stroke="#1e293b" stroke-width="1.5"/>
  <text x="405" y="734" font-family="Georgia, serif" font-size="15" font-style="italic" fill="#0f172a">Dr. A. Mishra (Sign)</text>
  <text x="40" y="734" font-family="Arial, sans-serif" font-size="11" fill="#94a3b8">Sample Demo Prescription (Parcha)</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
})();

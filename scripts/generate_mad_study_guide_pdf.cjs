const fs = require('fs');
const path = require('path');
const { jsPDF } = require('jspdf');
const autoTable = require('jspdf-autotable').default || require('jspdf-autotable');

const doc = new jsPDF({
  orientation: 'portrait',
  unit: 'mm',
  format: 'a4',
});

// Color Scheme (No emojis, 100% clean typography)
const PRIMARY = [15, 118, 110];       // Teal #0f766e
const PRIMARY_DARK = [13, 90, 84];    // Dark Teal #0d5a54
const TEXT_DARK = [15, 23, 42];       // Slate Dark #0f172a
const TEXT_MUTED = [71, 85, 105];     // Slate Muted #475569
const BG_LIGHT = [248, 250, 252];     // Slate 50 #f8fafc
const BORDER_COLOR = [203, 213, 225]; // Border #cbd5e1
const CALLOUT_BG = [240, 253, 250];   // Light Teal #f0fdfa

let curY = 14;

// 1. TOP HEADER BANNER
doc.setFillColor(...PRIMARY);
doc.rect(0, 0, 210, 26, 'F');

doc.setFont('helvetica', 'bold');
doc.setFontSize(14);
doc.setTextColor(255, 255, 255);
doc.text('TEAM RENE - TIPIDLINK MOBILE APP', 14, 11);

doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.setTextColor(204, 251, 241);
doc.text('MAD Assessment: Step-by-Step Defense Guide & Code Navigator (App.js)', 14, 18);
doc.text('Framework: React Native / Expo Go | Author: TEAM RENE', 196, 18, { align: 'right' });

curY = 32;

// SECTION 1: QUICK CODE NAVIGATOR TABLE
doc.setFont('helvetica', 'bold');
doc.setFontSize(11);
doc.setTextColor(...PRIMARY_DARK);
doc.text('1. QUICK CODE NAVIGATOR (MOBILE/APP.JS AT A GLANCE)', 14, curY);
curY += 4;

const navHeaders = ['Milestone / Feature', 'Line in App.js', 'Core Function / Identifier', 'Purpose / What It Does'];
const navRows = [
  ['Week 1: Navigation Stack', 'Line 9 & Lines 425-446', 'createNativeStackNavigator()', 'Manages the 7 core screens and native back transitions'],
  ['Week 1: Parameter Passing', 'Line 212 & Line 238', 'navigation.navigate & route.params.id', 'Transfers clicked transaction ID to the Details screen'],
  ['Week 2: Live REST API', 'Lines 277-305', 'fetch(open.er-api.com/v6/latest/PHP)', 'Retrieves real-time foreign exchange currency rates'],
  ['Week 2: Offline API Cache', 'Line 285 & Lines 287-290', 'AsyncStorage.setItem(K.FX, ...)', 'Caches rates so currency converter works offline'],
  ['Week 3: Database Storage', 'Line 11 & Lines 35-43', 'AsyncStorage (K.TX, K.BILLS, etc.)', 'Embedded NoSQL key-value persistence for all data'],
  ['Week 4: Authentication', 'Lines 130-155 & 430-444', 'function Login() & user state', 'Conditional auth routing & Quick Demo Login'],
  ['Financial Math (Funds)', 'Lines 159-161', 'income - expense = remaining', 'Calculates Family Funds using array filter & reduce'],
  ['Bill Payment Auto-Deduct', 'Lines 55-68', 'payBill(id) -> new Expense tx', 'Deducts money from funds & updates budget category'],
  ['Dynamic Budget Tracker', 'Lines 338-340', 'spent / b.limit * 100', 'Calculates category expense utilization in real time']
];

autoTable(doc, {
  startY: curY,
  head: [navHeaders],
  body: navRows,
  theme: 'grid',
  headStyles: { fillColor: PRIMARY, textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
  bodyStyles: { textColor: TEXT_DARK, fontSize: 7, cellPadding: 2, lineColor: BORDER_COLOR, lineWidth: 0.15 },
  columnStyles: {
    0: { cellWidth: 38, fontStyle: 'bold' },
    1: { cellWidth: 32, textColor: PRIMARY_DARK, fontStyle: 'bold' },
    2: { cellWidth: 48 },
    3: { cellWidth: 64 }
  },
  margin: { left: 14, right: 14 }
});

curY = doc.lastAutoTable.finalY + 8;

// SECTION 2: WEEKLY ORAL DEFENSE Q&A (THE 4 SYLLABUS TASKS)
doc.setFont('helvetica', 'bold');
doc.setFontSize(11);
doc.setTextColor(...PRIMARY_DARK);
doc.text('2. ORAL DEFENSE Q&A: WEEKLY SYLLABUS MILESTONES', 14, curY);
curY += 4;

const qaHeaders = ['Week / Question', 'Code Location', 'Technical Explanation', 'Exact Answer to Say to Sir'];
const qaRows = [
  // Week 1
  [
    'WEEK 1: NAVIGATION\n\nQ1: Anong library ang gamit sa navigation at paano ito naka-setup?',
    'mobile/App.js\n\nLine 9 &\nLines 425-446',
    'Gumamit ng @react-navigation/native-stack. In-initialize ang Stack sa Line 9 at binalot sa NavigationContainer sa Line 425. May 7 screens: Dashboard, Transactions, Details, FX Rates, Budgets, Bills, at Savings.',
    '"Sir, we used React Navigation Native Stack. We wrapped the application inside NavigationContainer and configured Stack.Navigator to manage 7 distinct screens with native back transitions and headers."'
  ],
  [
    'WEEK 1: PARAMETER PASSING\n\nQ2: Paano nagpapasa ng data o parameters sa pagitan ng screens?',
    'mobile/App.js\n\nLine 212 (Send)\nLine 238 (Read)',
    'Sa Transactions screen (Line 212), ipinapasa ang record ID via:\nnavigation.navigate(\'Transaction Details\', { id: item.id }).\nSa Details screen (Line 238), binabasa ito via route.params.id.',
    '"Sir, we pass the clicked transaction ID through navigation.navigate with an ID payload. The Transaction Details screen receives it using route.params.id to look up and render the selected record."'
  ],
  // Week 2
  [
    'WEEK 2: API INTEGRATION\n\nQ3: Saan galing ang API at paano hinandle ang loading at errors?',
    'mobile/App.js\n\nLines 277-305\n(CurrencyRates)',
    'Gumagamit ng standard fetch(\'https://open.er-api.com/v6/latest/PHP\') sa Line 282. May ActivityIndicator spinner sa Line 300 habang loading=true, at may catch block para saluhin ang network errors.',
    '"Sir, we consume a live public exchange rates REST API using asynchronous fetch(). An ActivityIndicator displays during loading, and if the network fails, a catch block handles the error gracefully."'
  ],
  [
    'WEEK 2: OFFLINE CACHE\n\nQ4: Paano gumagana ang Offline Caching ng API data?',
    'mobile/App.js\n\nLine 285 (Save)\nLines 287-290 (Read)',
    'Pagka-fetch, sine-save ang rates sa AsyncStorage (Line 285). Kapag offline ang cellphone, awtomatikong babasahin ang dating naka-save na rates sa storage (Line 287) kaya functional pa rin ang converter.',
    '"Sir, every successful API fetch caches the exchange rates to AsyncStorage. When offline, the app automatically falls back to the saved rates so the currency calculator still functions."'
  ],
  // Week 3
  [
    'WEEK 3: DATABASE\n\nQ5: Anong database ang gamit at paano nagse-save ang data?',
    'mobile/App.js\n\nLine 11 (Keys)\nLines 35-43 (Save)',
    'Gumagamit ng @react-native-async-storage/async-storage. Naka-store under keys tl_tx, tl_bills, tl_bg, at tl_sav. Ang save() utility (Line 43) ay nagse-serialize ng records into JSON sa local phone storage.',
    '"Sir, our database is powered by AsyncStorage, an embedded NoSQL key-value database for React Native. Our save utility serializes data into JSON and commits it directly to sandboxed local storage."'
  ],
  [
    'WEEK 3: ARCHITECTURE\n\nQ6: Bakit AsyncStorage at hindi MySQL o phpMyAdmin ang gamit?',
    'Architecture Decision\n\n(Mobile Standard)',
    'Sa Mobile App Development, prayoridad ang Offline-First architecture para functional ang app kahit walang Wi-Fi sa palengke. Ang AsyncStorage ay zero-latency at hindi nagka-crash kapag walang signal.',
    '"Sir, in mobile engineering, best practice is Offline-First architecture. Remote MySQL fails when cellular signal drops. AsyncStorage ensures the app is 100% accessible even with zero internet."'
  ],
  // Week 4
  [
    'WEEK 4: AUTHENTICATION\n\nQ7: Paano gumagana ang authentication at paano napoprotektahan ang screens?',
    'mobile/App.js\n\nLines 130-155\nLines 430-444',
    'Conditional Routing pattern: kung user === null, Login screen lang ang naka-mount (Line 430). Kapag naka-login, saka lang magbubukas ang Dashboard. Naka-save ang active session sa storage (tl_user).',
    '"Sir, we use React Navigation conditional auth routing. If user session is null, only the Login screen is mounted. Once authenticated, session state is persisted and dashboard screens become accessible."'
  ]
];

autoTable(doc, {
  startY: curY,
  head: [qaHeaders],
  body: qaRows,
  theme: 'grid',
  headStyles: { fillColor: PRIMARY, textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
  bodyStyles: { textColor: TEXT_DARK, fontSize: 7, cellPadding: 2.5, lineColor: BORDER_COLOR, lineWidth: 0.15 },
  columnStyles: {
    0: { cellWidth: 42, fontStyle: 'bold' },
    1: { cellWidth: 28, textColor: PRIMARY_DARK, fontStyle: 'bold' },
    2: { cellWidth: 54 },
    3: { cellWidth: 58, textColor: [4, 120, 87] }
  },
  margin: { left: 14, right: 14 }
});

curY = doc.lastAutoTable.finalY + 8;

// SECTION 3: CORE FINANCIAL LOGIC DEFENSE
if (curY > 230) { doc.addPage(); curY = 16; }

doc.setFont('helvetica', 'bold');
doc.setFontSize(11);
doc.setTextColor(...PRIMARY_DARK);
doc.text('3. CORE FINANCIAL CALCULATIONS & LEDGER INTEGRATION', 14, curY);
curY += 4;

const mathHeaders = ['Feature / Calculation', 'Code Lines in App.js', 'Code Implementation Details', 'What to Explain to Sir'];
const mathRows = [
  [
    'Remaining Family Funds Computation',
    'Lines 159-161\n(Dashboard)',
    'const income = items.filter(x => x.type === \'Income\').reduce((a, x) => a + x.amount, 0);\nconst expense = items.filter(x => x.type === \'Expense\').reduce((a, x) => a + x.amount, 0);\nconst remaining = income - expense;',
    '"Sir, we dynamically calculate funds using JavaScript array filter and reduce methods. Remaining funds equal total income minus total expenses in real time."'
  ],
  [
    'Bill Payment Auto-Deduction & Budget Sync',
    'Lines 55-68\n(payBill)',
    'Sa Line 64, ang payBill() ay awtomatikong gumagawa ng Expense transaction na may tamang category (Electricity, Water, etc.). Nababawasan ang Remaining Funds at gumagalaw ang matching Budget bar.',
    '"Sir, paying a bill automatically generates a linked Expense transaction with category mapping. This deducts from Family Funds and updates the corresponding budget tracker simultaneously."'
  ],
  [
    'Dynamic Monthly Budget Utilization',
    'Lines 338-340\n(Budgets)',
    'Kino-compute ang nagastos gamit ang filter() sa transactions matching b.category. Kinukuha ang percentage: (spent / b.limit) * 100. Kapag lumagpas, lumalabas ang warning alert.',
    '"Sir, our budget meter dynamically aggregates all matching expenses and calculates percentage utilization. If expenses exceed the limit, it flags an over-budget visual alert."'
  ]
];

autoTable(doc, {
  startY: curY,
  head: [mathHeaders],
  body: mathRows,
  theme: 'grid',
  headStyles: { fillColor: PRIMARY, textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
  bodyStyles: { textColor: TEXT_DARK, fontSize: 7, cellPadding: 2.5, lineColor: BORDER_COLOR, lineWidth: 0.15 },
  columnStyles: {
    0: { cellWidth: 42, fontStyle: 'bold' },
    1: { cellWidth: 28, textColor: PRIMARY_DARK, fontStyle: 'bold' },
    2: { cellWidth: 54 },
    3: { cellWidth: 58, textColor: [4, 120, 87] }
  },
  margin: { left: 14, right: 14 }
});

curY = doc.lastAutoTable.finalY + 8;

// SECTION 4: LIVE DEMO CHECKLIST (WHAT TO TAP ON PHONE)
if (curY > 230) { doc.addPage(); curY = 16; }

doc.setFont('helvetica', 'bold');
doc.setFontSize(11);
doc.setTextColor(...PRIMARY_DARK);
doc.text('4. LIVE DEMO CHECKLIST: EXACT PHONE ACTIONS FOR EACH MILESTONE', 14, curY);
curY += 4;

const demoHeaders = ['Milestone to Demo', 'Step-by-Step Buttons to Press on Phone', 'What Sir Will See on Screen'];
const demoRows = [
  [
    'Week 1: Navigation & Params',
    '1. Pindutin ang [Transactions] sa dashboard.\n2. Pindutin ang kahit anong transaction sa listahan (e.g. Puregold Groceries).\n3. Pindutin ang [< Back] arrow sa upper-left header.',
    'Lilipat ang screen sa Transaction Details kung saan ipinasa ang unique record ID. Pindot ng back, babalik sa Transactions list nang walang lag.'
  ],
  [
    'Week 2: Live FX REST API',
    '1. Pindutin ang [Live FX Rates] sa dashboard.\n2. Pindutin ang [Refresh Rates] button sa taas.\n3. Mag-type ng 5000 sa Currency Converter input field.',
    'Lalabas ang ActivityIndicator loading spinner habang nagfe-fetch galing sa open.er-api.com. Magko-compute agad ng live USD, EUR, at JPY equivalents.'
  ],
  [
    'Week 3: Database Persistence',
    '1. Pindutin ang [Transactions] -> [Add Income or Expense].\n2. Mag-type ng "Pamasahe - 50", i-save.\n3. I-swipe up ang Expo Go para i-force close / i-kill ang app sa phone.\n4. Buksan ulit ang Expo Go sa phone.',
    'Pagbukas ulit ng app, nandoon pa rin ang "Pamasahe - 50"! Patunay ito na naka-save ang records sa AsyncStorage local storage at hindi sa temporary memory lang.'
  ],
  [
    'Week 4: Authentication',
    '1. Sa Dashboard, pindutin ang [Logout] button sa upper-right.\n2. I-confirm ang sign out dialog.\n3. Sa Login screen, pindutin ang [Demo Login (Maria Santos)].',
    'Babalik agad sa Login screen (protektado ang dashboard). Pagpindot ng Demo Login, isang tap lang ay agad makakapasok ulit sa Dashboard.'
  ]
];

autoTable(doc, {
  startY: curY,
  head: [demoHeaders],
  body: demoRows,
  theme: 'grid',
  headStyles: { fillColor: PRIMARY, textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
  bodyStyles: { textColor: TEXT_DARK, fontSize: 7, cellPadding: 2.5, lineColor: BORDER_COLOR, lineWidth: 0.15 },
  columnStyles: {
    0: { cellWidth: 38, fontStyle: 'bold' },
    1: { cellWidth: 74 },
    2: { cellWidth: 70, textColor: [4, 120, 87] }
  },
  margin: { left: 14, right: 14 }
});

// Render Footer on all pages
const totalPages = doc.getNumberOfPages();
for (let i = 1; i <= totalPages; i++) {
  doc.setPage(i);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('TEAM RENE - TipidLink Mobile (MAD Final Assessment & Defense Manual)', 14, 288);
  doc.text(`Page ${i} of ${totalPages}`, 196, 288, { align: 'right' });
}

// Write to files
const outMobile = path.join(__dirname, '..', 'mobile', 'TEAM_RENE_MAD_DEFENSE_STUDY_GUIDE.pdf');
const outPublic = path.join(__dirname, '..', 'public', 'TEAM_RENE_MAD_DEFENSE_STUDY_GUIDE.pdf');

const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
fs.writeFileSync(outMobile, pdfBuffer);
fs.writeFileSync(outPublic, pdfBuffer);

console.log(`Clean PDF generated successfully: ${outMobile} (${(pdfBuffer.length / 1024).toFixed(1)} KB, ${totalPages} pages)`);

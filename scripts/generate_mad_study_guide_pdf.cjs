const fs = require('fs');
const path = require('path');
const { jsPDF } = require('jspdf');
const autoTable = require('jspdf-autotable').default || require('jspdf-autotable');

const doc = new jsPDF({
  orientation: 'portrait',
  unit: 'mm',
  format: 'a4',
});

// Colors
const EMERALD = [15, 118, 110]; // #0f766e
const EMERALD_DARK = [13, 90, 84];
const SLATE = [15, 23, 42]; // #0f172a
const MUTED = [71, 85, 105]; // #475569
const LIGHT_BG = [248, 250, 252];
const CARD_BG = [241, 245, 249];
const BORDER = [203, 213, 225];

let curY = 15;

function checkPage(needed = 25) {
  if (curY + needed > 275) {
    doc.addPage();
    curY = 18;
  }
}

// Header
doc.setFillColor(...EMERALD);
doc.rect(0, 0, 210, 26, 'F');

doc.setFont('helvetica', 'bold');
doc.setFontSize(14);
doc.setTextColor(255, 255, 255);
doc.text('TEAM RENE • TIPIDLINK MOBILE', 14, 11);

doc.setFont('helvetica', 'normal');
doc.setFontSize(9);
doc.setTextColor(204, 251, 241);
doc.text('MAD Assessment Q&A Defense & Code Navigation Guide (App.js)', 14, 18);
doc.text('Target: Physical Phone Demo & Oral Defense', 196, 18, { align: 'right' });

curY = 33;

function addSectionTitle(title, week) {
  checkPage(20);
  doc.setFillColor(...CARD_BG);
  doc.roundedRect(14, curY, 182, 8, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...EMERALD_DARK);
  doc.text(`${week.toUpperCase()} • ${title.toUpperCase()}`, 18, curY + 5.5);
  curY += 12;
}

function addQA(qNum, question, lines, explanation, speech) {
  checkPage(35);
  
  // Question Box
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE);
  doc.text(`Q${qNum}: ${question}`, 14, curY);
  curY += 4.5;

  // Code Line Box
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...EMERALD);
  doc.text(`📍 CODE LOCATION: mobile/App.js -> ${lines}`, 14, curY);
  curY += 4.5;

  // Explanation
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  const expLines = doc.splitTextToSize(`• Technical Logic: ${explanation}`, 182);
  doc.text(expLines, 14, curY);
  curY += expLines.length * 4;

  // Speech Box (What to say to Sir)
  const speechLines = doc.splitTextToSize(`🗣️ Answer to Sir: "${speech}"`, 176);
  const speechHeight = speechLines.length * 3.8 + 5;
  checkPage(speechHeight + 5);

  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(14, curY, 182, speechHeight, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(4, 120, 87);
  doc.text(speechLines, 17, curY + 4);

  curY += speechHeight + 5;
}

// 1. WEEK 1: NAVIGATION
addSectionTitle('Navigation Stack & Parameter Passing', 'Week 1');
addQA(
  1,
  'Anong library ang gamit sa navigation at paano ito naka-setup?',
  'Line 9 at Lines 425–446',
  'Gumamit ng @react-navigation/native-stack. In-initialize ang Stack navigator sa Line 9 at binalot sa NavigationContainer sa MainNavigator (Line 425). Naglalaman ng 7 screens: Dashboard, Transactions, Details, CurrencyRates, Budgets, Bills, at Savings.',
  'Sir, we used @react-navigation/native-stack. We configured a Stack.Navigator inside NavigationContainer with 7 screens, enabling native transitions, deep routing, and automated header back navigation.'
);

addQA(
  2,
  'Paano kayo nagpapasa ng parameters sa pagitan ng screens?',
  'Line 212 (Passing) at Line 238 (Receiving)',
  'Sa Line 212 (Transactions), ipinapasa ang ID via navigation.navigate(\'Transaction Details\', { id: item.id }). Sa Line 238 (Details), tinatanggap ito gamit ang route.params.id para hanapin ang record.',
  'Sir, we pass the record ID using navigation.navigate with an id payload, and the Details screen accesses it using route.params.id to display the selected transaction data.'
);

// 2. WEEK 2: API INTEGRATION
addSectionTitle('Live FX REST API Integration & Offline Cache', 'Week 2');
addQA(
  3,
  'Saan galing ang API at paano hinandle ang loading at errors?',
  'Lines 277–305 (function CurrencyRates)',
  'Gumagamit ng standard fetch(\'https://open.er-api.com/v6/latest/PHP\') sa Line 282. May ActivityIndicator sa Line 300 habang loading=true, at may try-catch block para saluhin ang network errors.',
  'Sir, we integrated a public foreign exchange REST API using asynchronous fetch(). It has full state management with an ActivityIndicator during loading and a catch block for error resilience.'
);

addQA(
  4,
  'Paano gumagana ang Offline Caching ng API data?',
  'Line 285 (Save) at Lines 287–290 (Offline Fallback)',
  'Pagka-fetch, sine-save ang rates sa AsyncStorage gamit ang key K.FX (Line 285). Kapag offline ang phone, babasahin ang lumang cache galing sa storage (Line 287) kaya gumagana pa rin ang converter.',
  'Sir, every successful API response is cached to AsyncStorage. If the network drops, the app gracefully loads the cached rates so the currency calculator remains fully operational offline.'
);

// 3. WEEK 3: DATABASE INTEGRATION
addSectionTitle('Offline-First Local Database (AsyncStorage)', 'Week 3');
addQA(
  5,
  'Anong database ang gamit at paano nagse-save ang data?',
  'Line 11 (Keys) at Lines 35–43 (StoreProvider & save utility)',
  'Gumagamit ng @react-native-async-storage/async-storage. Naka-store under keys tl_tx, tl_bills, tl_bg, tl_sav, at tl_user. Ang save() helper (Line 43) ay nagse-serialize ng state to JSON strings papuntang device storage.',
  'Sir, we implemented an offline-first embedded database using AsyncStorage. It serializes transactions, bills, and budgets into JSON and commits them directly to native phone storage.'
);

addQA(
  6,
  'Bakit AsyncStorage at hindi MySQL / phpMyAdmin ang ginamit?',
  'Architecture Decision',
  'Sa Mobile App Development, prayoridad ang Offline-First para gumana ang app sa palengke o mall kahit walang Wi-Fi o data. Ang AsyncStorage ay standard NoSQL local database para sa React Native.',
  'Sir, mobile applications require offline-first availability. MySQL requires a remote connection that fails when offline. AsyncStorage keeps data local, fast, and 100% accessible anytime.'
);

// 4. WEEK 4: AUTHENTICATION
addSectionTitle('User Authentication & Session Management', 'Week 4');
addQA(
  7,
  'Paano pinoprotektahan ang mga screens kapag hindi pa naka-login?',
  'Lines 430–444 (Conditional Routing) at Lines 130–155 (Login)',
  'Sa MainNavigator (Line 430), kapag user === null, Login screen lang ang naka-render. Kapag naka-login na (user !== null), saka lang magma-mount ang Dashboard at ibang screens. Naka-save ang session sa tl_user.',
  'Sir, we use React Navigation conditional auth routing. If user is null, only the Login screen is mounted. Once authenticated, the session is saved to storage and dashboard screens become accessible.'
);

// 5. CORE FINANCIAL LOGIC
addSectionTitle('Financial Math, Bill Payment & Budget Linking', 'Core Logic');
addQA(
  8,
  'Paano naco-compute ang Remaining Family Funds sa Dashboard?',
  'Lines 159–161 (Dashboard)',
  'Kinakalkula gamit ang JavaScript array filter() at reduce(): income = suma ng Income tx, expense = suma ng Expense tx, remaining = income - expense.',
  'Sir, we dynamically calculate funds using array filter and reduce. Remaining balance equals total income minus total expenses.'
);

addQA(
  9,
  'Bakit bumabawas ang pera at gumagalaw ang budget kapag nagbayad ng bill?',
  'Lines 55–68 (payBill)',
  'Sa Line 64, ang payBill() ay awtomatikong gumagawa ng Expense transaction na may matching category (Electricity, Water, etc.). Dahil naging Expense tx ito, awtomatikong bababa ang funds sa Dashboard at gagalaw ang budget progress bar.',
  'Sir, paying a bill automatically generates a linked Expense transaction with category matching. This reduces the Dashboard Family Funds and updates the corresponding budget meter in real-time.'
);

// 6. LIVE DEMO QUICK REFERENCE TABLE
checkPage(50);
doc.setFillColor(...CARD_BG);
doc.roundedRect(14, curY, 182, 8, 2, 2, 'F');
doc.setFont('helvetica', 'bold');
doc.setFontSize(10.5);
doc.setTextColor(...EMERALD_DARK);
doc.text('LIVE DEMO CHEAT SHEET (WHAT TO TAP ON PHONE)', 18, curY + 5.5);
curY += 12;

const tableData = [
  ['Week 1: Navigation', 'Pindutin ang Transactions -> Pindutin ang kahit anong item -> Bukas ang Details with route.params.id -> Pindutin ang Header Back Arrow.'],
  ['Week 2: API Integration', 'Pindutin ang Live FX Rates -> Pindutin ang Refresh Rates (ipakita ang loading spinner) -> Mag-type ng 5000 sa currency converter.'],
  ['Week 3: Database', 'Mag-add ng transaction (Pamasahe - 50) -> I-force close / swipe up ang Expo Go sa phone -> Buksan ulit: nandoon pa rin ang data!'],
  ['Week 4: Authentication', 'Pindutin ang Logout button sa Dashboard -> Ipakita ang Login screen -> Pindutin ang Demo Login (Maria Santos) para makapasok.'],
];

autoTable(doc, {
  startY: curY,
  head: [['Milestone', 'Live Demo Action on Mobile Phone']],
  body: tableData,
  theme: 'grid',
  headStyles: { fillColor: [...EMERALD], textColor: 255, fontSize: 8.5, fontStyle: 'bold' },
  bodyStyles: { textColor: [...SLATE], fontSize: 8, cellPadding: 3 },
  columnStyles: { 0: { cellWidth: 42, fontStyle: 'bold' }, 1: { cellWidth: 140 } },
  margin: { left: 14, right: 14 }
});

// Render Footer on all pages
const totalPages = doc.getNumberOfPages();
for (let i = 1; i <= totalPages; i++) {
  doc.setPage(i);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('TEAM RENE • TipidLink Mobile (MAD Final Assessment Guide)', 14, 288);
  doc.text(`Page ${i} of ${totalPages}`, 196, 288, { align: 'right' });
}

// Save PDF
const outPath = path.join(__dirname, '..', 'mobile', 'TEAM_RENE_MAD_DEFENSE_STUDY_GUIDE.pdf');
const publicPath = path.join(__dirname, '..', 'public', 'TEAM_RENE_MAD_DEFENSE_STUDY_GUIDE.pdf');

const pdfBytes = doc.output('arraybuffer');
fs.writeFileSync(outPath, Buffer.from(pdfBytes));
fs.writeFileSync(publicPath, Buffer.from(pdfBytes));

console.log(`PDF successfully generated at: ${outPath} (${(pdfBytes.byteLength / 1024).toFixed(1)} KB)`);

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// 1. CONFIG & SEEDS
const Stack = createNativeStackNavigator(), Store = createContext();
const php = n => '₱' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const K = { TX: 'tl_tx', BILLS: 'tl_bills', BG: 'tl_bg', SAV: 'tl_sav', FX: 'tl_fx', USER: 'tl_user' };
const CATS = ['Groceries', 'Electricity', 'Transportation', 'Water', 'Other'];

const seedTx = [
  { id: 'tx-1', type: 'Income', title: 'Mid-month Salary (Juan)', amount: 48000, category: 'Salary', date: 'Oct 15', method: 'Bank' },
  { id: 'tx-2', type: 'Expense', title: 'Puregold Family Groceries', amount: 6850, category: 'Groceries', date: 'Oct 16', method: 'GCash' },
  { id: 'tx-3', type: 'Expense', title: 'Meralco Electric Bill', amount: 4200, category: 'Electricity', date: 'Oct 17', method: 'Maya' },
];
const seedBills = [
  { id: 'b-1', name: 'Meralco Electric Bill', amount: 4200, due: 'Oct 28', paid: false, txId: null },
  { id: 'b-2', name: 'Maynilad Water Services', amount: 1150, due: 'Nov 02', paid: true, txId: null },
  { id: 'b-3', name: 'Converge Fiber Internet', amount: 1500, due: 'Nov 05', paid: false, txId: null },
];
const seedBudgets = [
  { id: 'bg-1', name: 'Groceries & Palengke', category: 'Groceries', limit: 16000 },
  { id: 'bg-2', name: 'Electricity (Meralco)', category: 'Electricity', limit: 4500 },
  { id: 'bg-3', name: 'Transportation & Fuel', category: 'Transportation', limit: 5000 },
];
const seedSavings = [
  { id: 'sv-1', name: 'Family Emergency Fund', current: 68500, target: 100000 },
  { id: 'sv-2', name: 'Holiday Noche Buena Fund', current: 12000, target: 15000 },
];

// 2. GLOBAL STORE & STORAGE
// [WEEK 3: DATABASE INTEGRATION] Local embedded persistence with AsyncStorage for transactions, bills, and budgets
function StoreProvider({ children }) {
  const [items, setItems] = useState(seedTx), [bills, setBills] = useState(seedBills), [budgets, setBudgets] = useState(seedBudgets), [savings, setSavings] = useState(seedSavings), [user, setUser] = useState(null), [notice, setNotice] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [t, b, bg, s, u] = await Promise.all([AsyncStorage.getItem(K.TX), AsyncStorage.getItem(K.BILLS), AsyncStorage.getItem(K.BG), AsyncStorage.getItem(K.SAV), AsyncStorage.getItem(K.USER)]);
        if (t) setItems(JSON.parse(t)); if (b) setBills(JSON.parse(b)); if (bg) setBudgets(JSON.parse(bg)); if (s) setSavings(JSON.parse(s));
        if (u) setUser(JSON.parse(u));
      } catch {}
    })();
  }, []);

  const flash = msg => { setNotice(msg); setTimeout(() => setNotice(null), 3500); };
  const save = (k, v, setFn) => { setFn(v); AsyncStorage.setItem(k, JSON.stringify(v)); };

  const login = (email, name) => {
    const u = { email, name: name || email.split('@')[0] };
    save(K.USER, u, setUser);
    flash(`Welcome, ${u.name}! Session established.`);
  };

  const logout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to log out of TipidLink?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => { setUser(null); AsyncStorage.removeItem(K.USER); flash('Signed out successfully.'); } }
    ]);
  };

  const addTx = tx => { save(K.TX, [tx, ...items], setItems); flash('Transaction saved! Record stored locally.'); };
  const updateTx = (id, patch) => { save(K.TX, items.map(i => i.id === id ? { ...i, ...patch } : i), setItems); flash('Transaction updated!'); };
  const removeTx = id => { save(K.TX, items.filter(i => i.id !== id), setItems); flash('Transaction deleted!'); };

  // Bill payment: automatically adds expense transaction, deducting from Family Funds & moving the budget!
  const payBill = id => {
    const b = bills.find(x => x.id === id); if (!b) return;
    const txId = 'tx-b-' + Date.now();
    let cat = 'Other';
    const low = b.name.toLowerCase();
    if (low.includes('meralco') || low.includes('electric')) cat = 'Electricity';
    else if (low.includes('water') || low.includes('maynilad')) cat = 'Water';
    else if (low.includes('transport') || low.includes('gas')) cat = 'Transportation';
    else if (low.includes('grocery') || low.includes('food')) cat = 'Groceries';
    const exp = { id: txId, type: 'Expense', title: `Bill: ${b.name}`, amount: b.amount, category: cat, date: 'Today', method: 'GCash' };
    save(K.TX, [exp, ...items], setItems);
    save(K.BILLS, bills.map(x => x.id === id ? { ...x, paid: true, txId } : x), setBills);
    flash(`Bill paid! ${php(b.amount)} deducted from Family Funds.`);
  };

  const unpayBill = id => {
    const b = bills.find(x => x.id === id); if (!b) return;
    if (b.txId) save(K.TX, items.filter(x => x.id !== b.txId), setItems);
    save(K.BILLS, bills.map(x => x.id === id ? { ...x, paid: false, txId: null } : x), setBills);
    flash('Payment undone! Funds restored.');
  };

  const addBill = (name, amount, due) => {
    save(K.BILLS, [...bills, { id: 'b-' + Date.now(), name, amount, due: due || 'Upcoming', paid: false, txId: null }], setBills);
    flash(`Bill "${name}" added!`);
  };

  const setBudgetLimit = (id, limit) => { save(K.BG, budgets.map(b => b.id === id ? { ...b, limit } : b), setBudgets); flash('Budget limit updated!'); };
  const setSavingsTarget = (id, target) => { save(K.SAV, savings.map(s => s.id === id ? { ...s, target } : s), setSavings); flash('Savings target updated!'); };

  const depositSavings = (id, amount) => {
    const s = savings.find(x => x.id === id); if (!s) return;
    const txId = 'tx-s-' + Date.now();
    const exp = { id: txId, type: 'Expense', title: `Savings: ${s.name}`, amount, category: 'Other', date: 'Today', method: 'Bank' };
    save(K.TX, [exp, ...items], setItems);
    save(K.SAV, savings.map(x => x.id === id ? { ...x, current: x.current + amount } : x), setSavings);
    flash(`Deposited ${php(amount)} into ${s.name}! Deducted from funds.`);
  };

  return <Store.Provider value={{ user, login, logout, items, bills, budgets, savings, notice, addTx, updateTx, removeTx, payBill, unpayBill, addBill, setBudgetLimit, setSavingsTarget, depositSavings }}>{children}</Store.Provider>;
}

// 3. REUSABLE UI HELPERS
const useStore = () => useContext(Store);
const Screen = ({ children }) => <SafeAreaView style={s.safe}>{children}</SafeAreaView>;
const Banner = () => { const { notice } = useStore(); return notice ? <View style={s.banner}><Text style={s.bannerText}>✓ {notice}</Text></View> : null; };

function ValueModal({ visible, title, value, setValue, onConfirm, onCancel }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.modalOverlay}><View style={s.modalBox}>
        <Text style={s.modalTitle}>{title}</Text>
        <View style={s.inputRow}><Text style={s.curr}>₱</Text><TextInput style={s.amountInput} value={value} onChangeText={setValue} keyboardType="decimal-pad" placeholder="0.00" autoFocus /></View>
        <Pressable style={s.primaryBtn} onPress={onConfirm}><Text style={s.primaryBtnText}>✓ Confirm & Save</Text></Pressable>
        <Pressable style={s.cancelBtn} onPress={onCancel}><Text style={s.cancelText}>Cancel</Text></Pressable>
      </View></View>
    </Modal>
  );
}

const Action = ({ name, icon, onPress }) => <Pressable onPress={onPress} style={s.action}><Text style={s.actionIcon}>{icon}</Text><Text style={s.actionText}>{name}</Text></Pressable>;

const TxRow = ({ item, onPress }) => {
  const good = item.type === 'Income';
  return (
    <Pressable onPress={onPress} style={s.txRow}>
      <View style={[s.circle, good ? s.goodBg : s.badBg]}><Text style={[s.circleText, good ? s.good : s.bad]}>{good ? '↓' : '↑'}</Text></View>
      <View style={{ flex: 1, marginHorizontal: 10 }}><Text numberOfLines={1} style={s.txTitle}>{item.title}</Text><Text style={s.sub}>{item.category} · {item.date}</Text></View>
      <Text style={[s.txAmount, good ? s.good : s.bad]}>{good ? '+' : '−'}{php(item.amount)}</Text>
    </Pressable>
  );
};

// 4. SCREENS
// [WEEK 4: AUTHENTICATION] User sign-in, session state, quick demo login, and secure sign-out
function Login() {
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  const submit = () => {
    if (!email.trim() || !pass.trim()) {
      return Alert.alert('Required Fields', 'Please enter your email and password to proceed.');
    }
    login(email.trim());
  };

  return (
    <Screen><ScrollView contentContainerStyle={[s.page, { justifyContent: 'center', flexGrow: 1 }]}>
      <View style={[s.box, { padding: 20 }]}>
        <Text style={s.eyebrow}>TEAM RENE • MAD PROJECT 🇵🇭</Text>
        <Text style={s.title}>TipidLink Mobile</Text>
        <Text style={s.sub}>Smart Family Budgeting & Expense Tracker</Text>

        <Text style={[s.label, { marginTop: 18 }]}>Email Address</Text>
        <TextInput
          style={s.input}
          placeholder="e.g. maria@tipidlink.ph"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={s.label}>Password</Text>
        <TextInput
          style={s.input}
          placeholder="••••••••"
          value={pass}
          onChangeText={setPass}
          secureTextEntry
        />

        <Pressable style={s.primaryBtn} onPress={submit}>
          <Text style={s.primaryBtnText}>Sign In to Account</Text>
        </Pressable>

        <Pressable
          style={[s.primaryBtn, { backgroundColor: '#0284c7', marginTop: 8 }]}
          onPress={() => login('maria@tipidlink.ph', 'Maria Santos')}
        >
          <Text style={s.primaryBtnText}>⚡ Demo Login (Maria Santos)</Text>
        </Pressable>
        <Text style={[s.sub, { textAlign: 'center', marginTop: 10 }]}>Week 4: Mobile Authentication & Session</Text>
      </View>
    </ScrollView></Screen>
  );
}

function Dashboard({ navigation }) {
  const { items, user, logout } = useStore();
  const income = items.filter(x => x.type === 'Income').reduce((a, x) => a + x.amount, 0);
  const expense = items.filter(x => x.type === 'Expense').reduce((a, x) => a + x.amount, 0);
  const remaining = income - expense;
  return (
    <Screen><ScrollView contentContainerStyle={s.page}>
      <Banner />
      <View style={s.rowBetween}>
        <View style={{ flex: 1 }}>
          <Text style={s.eyebrow}>TEAM RENE • TIPIDLINK 🇵🇭</Text>
          <Text style={s.title}>Welcome, {user?.name || 'Maria'}!</Text>
          <Text style={s.sub}>Your shared family budget at a glance.</Text>
        </View>
        <Pressable style={s.smallBtn} onPress={logout}>
          <Text style={[s.smallBtnText, { color: '#e11d48' }]}>🚪 Logout</Text>
        </Pressable>
      </View>
      <View style={s.balance}><Text style={s.balanceLight}>Remaining Family Funds</Text><Text style={s.balanceNum}>{php(remaining)}</Text><Text style={s.balanceLight}>{remaining >= 0 ? '✓ On track' : '⚠️ Over budget'}</Text></View>
      <View style={s.row}><View style={s.card}><Text style={s.sub}>Income</Text><Text style={[s.amount, s.good]}>{php(income)}</Text></View><View style={s.card}><Text style={s.sub}>Expenses</Text><Text style={[s.amount, s.bad]}>{php(expense)}</Text></View></View>
      <Text style={s.heading}>Quick Actions</Text>
      <View style={s.actions}>
        <Action name="Transactions" icon="↕" onPress={() => navigation.navigate('Transactions')} /><Action name="Live FX Rates" icon="₱" onPress={() => navigation.navigate('Currency Rates')} />
        <Action name="Budgets" icon="◔" onPress={() => navigation.navigate('Budgets')} /><Action name="Bills" icon="▤" onPress={() => navigation.navigate('Bills')} />
        <Action name="Savings" icon="★" onPress={() => navigation.navigate('Savings')} />
      </View>
      <View style={s.rowBetween}><Text style={s.heading}>Recent Activity</Text><Pressable onPress={() => navigation.navigate('Transactions')}><Text style={s.linkText}>View All →</Text></Pressable></View>
      {items.slice(0, 3).map(x => <TxRow key={x.id} item={x} onPress={() => navigation.navigate('Transaction Details', { id: x.id })} />)}
    </ScrollView></Screen>
  );
}

function Transactions({ navigation }) {
  const { items, addTx } = useStore();
  const [modal, setModal] = useState(false), [type, setType] = useState('Expense'), [cat, setCat] = useState(CATS[0]), [title, setTitle] = useState(''), [amount, setAmount] = useState('');

  const handleSave = () => {
    if (!title.trim()) return Alert.alert('Verification Error', 'Please enter a title.');
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return Alert.alert('Verification Error', 'Please enter a valid amount > 0.');
    Alert.alert('Verify Transaction', `Save ${type.toUpperCase()} of ${php(num)} under "${cat}" for "${title.trim()}"?`, [
      { text: 'Review', style: 'cancel' },
      { text: 'Save', onPress: () => {
        addTx({ id: 'tx-' + Date.now(), type, title: title.trim(), amount: num, category: cat, date: 'Today', method: 'GCash' });
        setTitle(''); setAmount(''); setModal(false);
        Alert.alert('Transaction Saved!', `Successfully recorded ${php(num)} under ${cat}.`);
      }},
    ]);
  };

  return (
    <Screen>
      <Banner />
      <FlatList
        data={items} keyExtractor={x => x.id} contentContainerStyle={s.page}
        ListHeaderComponent={<><Text style={s.title}>Transactions</Text><Text style={s.sub}>Saved locally on your phone with AsyncStorage.</Text><Pressable style={s.primaryBtn} onPress={() => setModal(true)}><Text style={s.primaryBtnText}>＋ Add Income or Expense</Text></Pressable></>}
        renderItem={({ item }) => <TxRow item={item} onPress={() => navigation.navigate('Transaction Details', { id: item.id })} />}
      />
      <Modal visible={modal} transparent animationType="slide">
        <View style={s.modalOverlay}><View style={s.modalBox}>
          <Text style={s.modalTitle}>New Transaction</Text>
          <View style={s.typeRow}>
            <Pressable style={[s.typeBtn, type === 'Expense' && s.typeExpenseActive]} onPress={() => { setType('Expense'); setCat(CATS[0]); }}><Text style={[s.typeText, type === 'Expense' && s.typeTextActive]}>− Expense</Text></Pressable>
            <Pressable style={[s.typeBtn, type === 'Income' && s.typeIncomeActive]} onPress={() => { setType('Income'); setCat('Salary'); }}><Text style={[s.typeText, type === 'Income' && s.typeTextActive]}>+ Income</Text></Pressable>
          </View>
          <Text style={s.label}>ASSIGN CATEGORY (AFFECTS BUDGET)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 6 }}>
            {(type === 'Expense' ? CATS : ['Salary', 'Business', 'Padala', 'Other']).map(c => (
              <Pressable key={c} onPress={() => setCat(c)} style={[s.chip, cat === c && s.chipActive]}><Text style={[s.chipText, cat === c && s.chipTextActive]}>{c}</Text></Pressable>
            ))}
          </ScrollView>
          <Text style={s.label}>AMOUNT (₱) *</Text><TextInput style={s.input} placeholder="0.00" keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
          <Text style={s.label}>TITLE / DESCRIPTION *</Text><TextInput style={s.input} placeholder="e.g. Groceries, Electricity, Fuel" value={title} onChangeText={setTitle} />
          <Pressable style={s.primaryBtn} onPress={handleSave}><Text style={s.primaryBtnText}>✓ Verify & Save Transaction</Text></Pressable>
          <Pressable style={s.cancelBtn} onPress={() => setModal(false)}><Text style={s.cancelText}>Cancel</Text></Pressable>
        </View></View>
      </Modal>
    </Screen>
  );
}

function Details({ route, navigation }) {
  const { items, updateTx, removeTx } = useStore();
  const tx = items.find(x => x.id === route.params.id);
  const [edit, setEdit] = useState(false), [title, setTitle] = useState(tx?.title || ''), [amount, setAmount] = useState(tx?.amount ? String(tx.amount) : '');
  if (!tx) return <Screen><Text style={s.page}>Record not found.</Text></Screen>;

  const handleSave = () => {
    const num = parseFloat(amount);
    if (!title.trim() || isNaN(num) || num <= 0) return Alert.alert('Verification Error', 'Enter valid title and amount.');
    Alert.alert('Confirm Changes', `Update record to "${title.trim()}" with ${php(num)}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Save', onPress: () => { updateTx(tx.id, { title: title.trim(), amount: num }); setEdit(false); } }
    ]);
  };

  const handleDelete = () => Alert.alert('Delete Record?', `Remove "${tx.title}"?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { removeTx(tx.id); navigation.goBack(); } }
  ]);

  return (
    <Screen><ScrollView contentContainerStyle={s.page}>
      <View style={[s.hero, tx.type === 'Income' ? s.goodBg : s.badBg]}><Text style={tx.type === 'Income' ? s.good : s.bad}>{tx.type.toUpperCase()}</Text><Text style={s.heroTitle}>{tx.title}</Text><Text style={[s.heroNum, tx.type === 'Income' ? s.good : s.bad]}>{php(tx.amount)}</Text></View>
      {edit ? (
        <View style={s.box}>
          <Text style={s.label}>TITLE</Text><TextInput style={s.input} value={title} onChangeText={setTitle} />
          <Text style={s.label}>AMOUNT (₱)</Text><TextInput style={s.input} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
          <Pressable style={s.primaryBtn} onPress={handleSave}><Text style={s.primaryBtnText}>✓ Save Changes</Text></Pressable>
          <Pressable style={s.cancelBtn} onPress={() => setEdit(false)}><Text style={s.cancelText}>Cancel</Text></Pressable>
        </View>
      ) : (
        <View style={s.box}>
          <Text style={s.sub}>Category: {tx.category}</Text><Text style={s.sub}>Date: {tx.date}</Text><Text style={s.sub}>Method: {tx.method}</Text>
          <Pressable style={s.primaryBtn} onPress={() => setEdit(true)}><Text style={s.primaryBtnText}>✏️ Edit Record</Text></Pressable>
          <Pressable style={s.deleteBtn} onPress={handleDelete}><Text style={s.deleteBtnText}>🗑️ Delete Record</Text></Pressable>
        </View>
      )}
    </ScrollView></Screen>
  );
}

// [WEEK 2: API INTEGRATION] Live FX rates fetch, loading spinner, error handling, offline caching & converter
function CurrencyRates() {
  const [rates, setRates] = useState(null), [updated, setUpdated] = useState(''), [loading, setLoading] = useState(true), [error, setError] = useState(''), [amount, setAmount] = useState('1000');
  const load = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/PHP');
      const data = await res.json();
      setRates(data.rates); setUpdated(data.time_last_update_utc);
      AsyncStorage.setItem(K.FX, JSON.stringify({ rates: data.rates, updated: data.time_last_update_utc }));
    } catch {
      const old = await AsyncStorage.getItem(K.FX);
      if (old) { const val = JSON.parse(old); setRates(val.rates); setUpdated(val.updated); setError('Network offline. Showing saved rates.'); }
      else setError('Unable to load rates. Check connection.');
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const num = parseFloat(amount) || 0;

  return (
    <Screen><ScrollView contentContainerStyle={s.page}>
      <Text style={s.title}>Live FX Rates</Text><Text style={s.sub}>Real-time foreign exchange from public API.</Text>
      <Pressable style={s.primaryBtn} onPress={load}><Text style={s.primaryBtnText}>↻ Refresh Rates</Text></Pressable>
      {loading && <ActivityIndicator size="large" color="#0f766e" style={{ marginVertical: 20 }} />}
      {!!error && <Text style={s.bad}>{error}</Text>}
      {rates && (
        <>
          <View style={s.box}>
            <Text style={s.eyebrow}>1 PHP EQUALS:</Text>
            <Text style={s.amount}>🇺🇸 USD: ${Number(rates.USD).toFixed(4)}</Text>
            <Text style={s.amount}>🇯🇵 JPY: ¥{Number(rates.JPY).toFixed(2)}</Text>
            <Text style={s.amount}>🇪🇺 EUR: €{Number(rates.EUR).toFixed(4)}</Text>
            <Text style={[s.sub, { marginTop: 6 }]}>Updated: {updated}</Text>
          </View>
          <View style={[s.box, { marginTop: 10 }]}>
            <Text style={s.cardTitle}>Currency Converter</Text><Text style={s.sub}>Enter PHP amount to calculate equivalent values:</Text>
            <View style={s.inputRow}><Text style={s.curr}>₱</Text><TextInput style={s.amountInput} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="1000" /></View>
            <Text style={[s.amount, { marginTop: 8 }]}>🇺🇸 USD: ${(num * rates.USD).toFixed(2)}</Text>
            <Text style={s.amount}>🇯🇵 JPY: ¥{(num * rates.JPY).toFixed(0)}</Text>
            <Text style={s.amount}>🇪🇺 EUR: €{(num * rates.EUR).toFixed(2)}</Text>
          </View>
        </>
      )}
    </ScrollView></Screen>
  );
}

// 5. BUDGETS (MOVES DYNAMICALLY WHEN TRANSACTION MATCHES CATEGORY)
function Budgets() {
  const { budgets, items, setBudgetLimit } = useStore();
  const [target, setTarget] = useState(null), [val, setVal] = useState('');
  const saveLimit = () => {
    const num = parseFloat(val);
    if (isNaN(num) || num <= 0) return Alert.alert('Verification Error', 'Enter valid limit > 0.');
    Alert.alert('Confirm Limit', `Set limit for ${target.name} to ${php(num)}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Save Limit', onPress: () => { setBudgetLimit(target.id, num); setTarget(null); } }
    ]);
  };
  return (
    <Screen><ScrollView contentContainerStyle={s.page}>
      <Banner /><Text style={s.title}>Monthly Budgets</Text><Text style={s.sub}>Budgets dynamically update according to assigned transactions.</Text>
      {budgets.map(b => {
        // Automatically tallies expenses assigned to this category
        const spent = items.filter(x => x.type === 'Expense' && (
          x.category.toLowerCase() === b.category.toLowerCase() ||
          x.title.toLowerCase().includes(b.category.toLowerCase()) ||
          b.name.toLowerCase().includes(x.category.toLowerCase())
        )).reduce((a, x) => a + x.amount, 0);
        const pc = b.limit > 0 ? Math.min(100, Math.round((spent / b.limit) * 100)) : 0;
        const isOver = spent > b.limit;
        return (
          <View key={b.id} style={s.box}>
            <View style={s.rowBetween}><Text style={s.cardTitle}>{b.name}</Text><Pressable style={s.smallBtn} onPress={() => { setTarget(b); setVal(String(b.limit)); }}><Text style={s.smallBtnText}>⚙️ Set Limit</Text></Pressable></View>
            <Text style={s.sub}>{php(spent)} of {php(b.limit)} ({pc}% used)</Text>
            <View style={s.track}><View style={[s.fill, { width: `${pc}%`, backgroundColor: isOver ? '#e11d48' : '#10b981' }]} /></View>
            {isOver && <Text style={[s.sub, { color: '#e11d48', fontWeight: '700' }]}>⚠️ Over budget limit by {php(spent - b.limit)}!</Text>}
          </View>
        );
      })}
      <ValueModal visible={!!target} title={`Set Limit: ${target?.name}`} value={val} setValue={setVal} onConfirm={saveLimit} onCancel={() => setTarget(null)} />
    </ScrollView></Screen>
  );
}

// 6. HOUSEHOLD BILLS
function Bills() {
  const { bills, payBill, unpayBill, addBill } = useStore();
  const [modal, setModal] = useState(false), [name, setName] = useState(''), [amount, setAmount] = useState(''), [due, setDue] = useState('');

  const handlePay = b => Alert.alert('Verify Payment', `Pay ${php(b.amount)} for "${b.name}"?\n\n⚠️ Deducts ${php(b.amount)} from Family Funds.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Confirm & Deduct', onPress: () => payBill(b.id) }
  ]);
  const handleUndo = b => Alert.alert('Undo Payment', `Revert payment for "${b.name}" and restore ${php(b.amount)} to Family Funds?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Undo & Restore', onPress: () => unpayBill(b.id) }
  ]);

  const handleSaveBill = () => {
    if (!name.trim()) return Alert.alert('Verification Error', 'Please enter a bill name.');
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return Alert.alert('Verification Error', 'Please enter a valid amount > 0.');
    Alert.alert('Confirm New Bill', `Add "${name.trim()}" for ${php(num)}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Save Bill', onPress: () => {
        addBill(name.trim(), num, due.trim());
        setName(''); setAmount(''); setDue(''); setModal(false);
        Alert.alert('Bill Saved!', `Successfully recorded "${name.trim()}".`);
      }}
    ]);
  };

  return (
    <Screen><ScrollView contentContainerStyle={s.page}>
      <Banner /><Text style={s.title}>Household Bills</Text><Text style={s.sub}>Paying a bill automatically deducts from Family Funds.</Text>
      <Pressable style={s.primaryBtn} onPress={() => setModal(true)}><Text style={s.primaryBtnText}>＋ Add Household Bill</Text></Pressable>
      {bills.map(b => (
        <View key={b.id} style={s.box}>
          <View style={s.rowBetween}><Text style={s.cardTitle}>{b.name}</Text><Text style={[s.badge, b.paid ? s.badgePaid : s.badgeUnpaid]}>{b.paid ? 'PAID ✓' : 'PENDING'}</Text></View>
          <Text style={s.sub}>Due: {b.due}</Text><Text style={s.amount}>{php(b.amount)}</Text>
          <Pressable style={[s.primaryBtn, b.paid && { backgroundColor: '#059669' }]} onPress={() => b.paid ? handleUndo(b) : handlePay(b)}>
            <Text style={s.primaryBtnText}>{b.paid ? '✓ Paid (Tap to Undo & Restore Funds)' : '💳 Pay Bill & Deduct Funds'}</Text>
          </Pressable>
        </View>
      ))}
      <Modal visible={modal} transparent animationType="slide">
        <View style={s.modalOverlay}><View style={s.modalBox}>
          <Text style={s.modalTitle}>Add Household Bill</Text>
          <Text style={s.label}>BILL NAME / SERVICE *</Text><TextInput style={s.input} placeholder="e.g. Converge Fiber, Manila Water" value={name} onChangeText={setName} />
          <Text style={s.label}>AMOUNT (₱) *</Text><TextInput style={s.input} placeholder="0.00" keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
          <Text style={s.label}>DUE DATE</Text><TextInput style={s.input} placeholder="e.g. Nov 20" value={due} onChangeText={setDue} />
          <Pressable style={s.primaryBtn} onPress={handleSaveBill}><Text style={s.primaryBtnText}>✓ Verify & Save Bill</Text></Pressable>
          <Pressable style={s.cancelBtn} onPress={() => setModal(false)}><Text style={s.cancelText}>Cancel</Text></Pressable>
        </View></View>
      </Modal>
    </ScrollView></Screen>
  );
}

// 7. SAVINGS GOALS
function Savings() {
  const { savings, depositSavings, setSavingsTarget } = useStore();
  const [goal, setGoal] = useState(null), [mode, setMode] = useState('deposit'), [val, setVal] = useState('');
  const handleConfirm = () => {
    const num = parseFloat(val);
    if (isNaN(num) || num <= 0) return Alert.alert('Verification Error', 'Enter valid amount > 0.');
    if (mode === 'deposit') {
      Alert.alert('Confirm Deposit', `Deposit ${php(num)} into "${goal.name}"?\n\n⚠️ Deducts ${php(num)} from Family Funds.`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm & Deposit', onPress: () => { depositSavings(goal.id, num); setGoal(null); } }
      ]);
    } else {
      Alert.alert('Confirm Target', `Set target for "${goal.name}" to ${php(num)}?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Save Target', onPress: () => { setSavingsTarget(goal.id, num); setGoal(null); } }
      ]);
    }
  };
  return (
    <Screen><ScrollView contentContainerStyle={s.page}>
      <Banner /><Text style={s.title}>Savings Goals</Text><Text style={s.sub}>Depositing sets aside money from Family Funds.</Text>
      {savings.map(sv => {
        const pc = sv.target > 0 ? Math.min(100, Math.round((sv.current / sv.target) * 100)) : 0;
        return (
          <View key={sv.id} style={s.box}>
            <View style={s.rowBetween}><Text style={s.cardTitle}>{sv.name}</Text><Pressable style={s.smallBtn} onPress={() => { setGoal(sv); setMode('target'); setVal(String(sv.target)); }}><Text style={s.smallBtnText}>⚙️ Set Target</Text></Pressable></View>
            <Text style={s.amount}>{php(sv.current)} of {php(sv.target)} ({pc}%)</Text>
            <View style={s.track}><View style={[s.fill, { width: `${pc}%` }]} /></View>
            <Pressable style={s.primaryBtn} onPress={() => { setGoal(sv); setMode('deposit'); setVal(''); }}><Text style={s.primaryBtnText}>＋ Deposit Funds (Deduct from Funds)</Text></Pressable>
          </View>
        );
      })}
      <ValueModal visible={!!goal} title={mode === 'deposit' ? `Deposit to: ${goal?.name}` : `Set Target: ${goal?.name}`} value={val} setValue={setVal} onConfirm={handleConfirm} onCancel={() => setGoal(null)} />
    </ScrollView></Screen>
  );
}

// 5. APP NAVIGATION & COMPACT STYLES
function MainNavigator() {
  const { user } = useStore();
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{ headerShadowVisible: false, headerTintColor: '#0f766e', headerTitleStyle: { fontWeight: '800' }, contentStyle: { backgroundColor: '#f8fafc' } }}>
        {!user ? (
          <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="TipidLink" component={Dashboard} options={{ headerShown: false }} />
            <Stack.Screen name="Transactions" component={Transactions} options={{ title: 'Transactions' }} />
            <Stack.Screen name="Transaction Details" component={Details} options={{ title: 'Transaction Details' }} />
            <Stack.Screen name="Currency Rates" component={CurrencyRates} options={{ title: 'Live FX Rates' }} />
            <Stack.Screen name="Budgets" component={Budgets} options={{ title: 'Monthly Budgets' }} />
            <Stack.Screen name="Bills" component={Bills} options={{ title: 'Household Bills' }} />
            <Stack.Screen name="Savings" component={Savings} options={{ title: 'Savings Goals' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <MainNavigator />
    </StoreProvider>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' }, page: { padding: 16, paddingBottom: 40 },
  eyebrow: { color: '#0f766e', fontSize: 11, fontWeight: '800', letterSpacing: 1 }, title: { fontSize: 25, color: '#0f172a', fontWeight: '800', marginTop: 2 },
  sub: { color: '#64748b', fontSize: 13, marginTop: 2 }, heading: { color: '#0f172a', fontSize: 16, fontWeight: '800', marginTop: 14, marginBottom: 8 }, linkText: { color: '#0f766e', fontWeight: '700', fontSize: 13 },
  balance: { backgroundColor: '#0f766e', borderRadius: 16, padding: 18, marginTop: 12 }, balanceLight: { color: '#ccfbf1', fontSize: 13 }, balanceNum: { color: '#fff', fontSize: 28, fontWeight: '800', marginVertical: 4 },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 }, rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  card: { flex: 1, padding: 12, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0' }, cardTitle: { fontSize: 15, fontWeight: '800', color: '#0f172a' },
  amount: { fontSize: 15, fontWeight: '800', marginTop: 3 }, good: { color: '#059669', fontWeight: '800' }, bad: { color: '#e11d48', fontWeight: '800' }, goodBg: { backgroundColor: '#d1fae5' }, badBg: { backgroundColor: '#ffe4e6' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, action: { width: '48%', backgroundColor: '#fff', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  actionIcon: { fontSize: 18, color: '#0f766e', fontWeight: '800' }, actionText: { color: '#334155', fontSize: 12, fontWeight: '700', marginTop: 3 },
  box: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e2e8f0', padding: 14, marginTop: 10 },
  primaryBtn: { alignItems: 'center', backgroundColor: '#0f766e', borderRadius: 10, padding: 12, marginTop: 10 }, primaryBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  cancelBtn: { alignItems: 'center', padding: 8, marginTop: 2 }, cancelText: { color: '#64748b', fontWeight: '700' },
  deleteBtn: { alignItems: 'center', backgroundColor: '#fff1f2', borderColor: '#fecdd3', borderWidth: 1, borderRadius: 10, padding: 12, marginTop: 6 }, deleteBtnText: { color: '#e11d48', fontWeight: '800' },
  smallBtn: { backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }, smallBtnText: { fontSize: 11, fontWeight: '700', color: '#0f766e' },
  track: { height: 8, borderRadius: 8, backgroundColor: '#e2e8f0', overflow: 'hidden', marginVertical: 6 }, fill: { height: '100%', backgroundColor: '#10b981', borderRadius: 8 },
  badge: { fontSize: 10, fontWeight: '800', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 }, badgePaid: { backgroundColor: '#d1fae5', color: '#059669' }, badgeUnpaid: { backgroundColor: '#ffe4e6', color: '#e11d48' },
  txRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', padding: 10, marginBottom: 8 },
  circle: { height: 32, width: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, circleText: { fontSize: 14, fontWeight: '800' },
  txTitle: { color: '#1e293b', fontSize: 13, fontWeight: '700' }, txAmount: { fontSize: 13, fontWeight: '800' },
  hero: { borderRadius: 16, padding: 16, marginBottom: 10 }, heroTitle: { fontSize: 20, color: '#0f172a', fontWeight: '800', marginTop: 4 }, heroNum: { fontSize: 24, marginTop: 6 },
  label: { color: '#64748b', fontSize: 10, fontWeight: '800', marginTop: 8, textTransform: 'uppercase' }, input: { borderColor: '#cbd5e1', borderWidth: 1, borderRadius: 8, padding: 8, color: '#1e293b', fontSize: 14, marginTop: 3, backgroundColor: '#f8fafc' },
  typeRow: { flexDirection: 'row', gap: 8, marginTop: 6 }, typeBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#f8fafc' },
  typeExpenseActive: { backgroundColor: '#ffe4e6', borderColor: '#e11d48' }, typeIncomeActive: { backgroundColor: '#d1fae5', borderColor: '#059669' }, typeText: { fontWeight: '800', fontSize: 12, color: '#64748b' }, typeTextActive: { color: '#0f172a' },
  banner: { backgroundColor: '#047857', borderRadius: 8, padding: 10, marginBottom: 10 }, bannerText: { color: '#fff', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'center', padding: 16 }, modalBox: { backgroundColor: '#fff', borderRadius: 16, padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a' }, inputRow: { flexDirection: 'row', alignItems: 'center', borderColor: '#cbd5e1', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, marginTop: 8, backgroundColor: '#f8fafc' },
  curr: { fontSize: 18, fontWeight: '800', color: '#0f766e', marginRight: 4 }, amountInput: { flex: 1, fontSize: 18, fontWeight: '800', color: '#0f172a', paddingVertical: 6 },
  chip: { backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, marginRight: 6 }, chipActive: { backgroundColor: '#0f766e', borderColor: '#0f766e' },
  chipText: { fontSize: 11, fontWeight: '700', color: '#475569' }, chipTextActive: { color: '#fff' },
});

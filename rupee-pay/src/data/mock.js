// All data here is fake. Do not put real names, numbers or bank details in this file.

export const user = {
  name: 'Arjun Mehta',
  phone: '+91 98765 43210',
  upi: 'arjun.mehta@okaxis',
  color: '#a8c7fa',
}

export const banks = [
  { id: 'sbi', name: 'State Bank of India', last4: '4821', balance: 24580.5, color: '#2a74c9' },
  { id: 'hdfc', name: 'HDFC Bank', last4: '7310', balance: 61240.0, color: '#1f4e9c' },
  { id: 'icici', name: 'ICICI Bank', last4: '0957', balance: 8935.75, color: '#b8452f' },
  { id: 'axis', name: 'Axis Bank', last4: '2264', balance: 15400.2, color: '#9c2a55' },
]

export const contacts = [
  { id: 'priya', name: 'Priya Sharma', phone: '+91 98450 11223', upi: 'priya.sharma@okhdfcbank', color: '#f28b82' },
  { id: 'rahul', name: 'Rahul Verma', phone: '+91 99001 45678', upi: 'rahulv@okicici', color: '#fdd663' },
  { id: 'ananya', name: 'Ananya Iyer', phone: '+91 90030 87654', upi: 'ananya.iyer@oksbi', color: '#81c995' },
  { id: 'karthik', name: 'Karthik Raj', phone: '+91 97890 22110', upi: 'karthikraj@okaxis', color: '#a8c7fa' },
  { id: 'meera', name: 'Meera Nair', phone: '+91 94470 33445', upi: 'meera.nair@okhdfcbank', color: '#c58af9' },
  { id: 'vikram', name: 'Vikram Singh', phone: '+91 98110 99887', upi: 'vikram.s@okicici', color: '#fcad70' },
  { id: 'sneha', name: 'Sneha Patel', phone: '+91 98250 66778', upi: 'sneha.patel@oksbi', color: '#78d9ec' },
  { id: 'dev', name: 'Dev Kapoor', phone: '+91 99580 12345', upi: 'devkapoor@okaxis', color: '#ff8bcb' },
]

export const merchants = [
  { id: 'chai', name: 'Chai Junction', upi: 'chaijunction@okbiz', color: '#81c995', merchant: true, icon: 'local_cafe' },
  { id: 'fresh', name: 'FreshMart Groceries', upi: 'freshmart@okbiz', color: '#fdd663', merchant: true, icon: 'local_grocery_store' },
  { id: 'metro', name: 'City Metro Card', upi: 'citymetro@okbiz', color: '#a8c7fa', merchant: true, icon: 'directions_subway' },
  { id: 'medplus', name: 'Wellness Pharmacy', upi: 'wellnesspharma@okbiz', color: '#f28b82', merchant: true, icon: 'local_pharmacy' },
]

export const people = [...contacts, ...merchants]

export const findPerson = (id) => people.find((p) => p.id === id)

export const seedTransactions = [
  { id: 't1', personId: 'priya', amount: 450, direction: 'paid', note: 'Dinner', date: '2026-10-30T20:15:00' },
  { id: 't2', personId: 'rahul', amount: 1200, direction: 'received', note: 'Movie tickets', date: '2026-10-28T18:02:00' },
  { id: 't3', personId: 'chai', amount: 60, direction: 'paid', note: '', date: '2026-10-27T09:40:00' },
  { id: 't4', personId: 'ananya', amount: 2500, direction: 'paid', note: 'Rent share', date: '2026-10-20T11:00:00' },
  { id: 't5', personId: 'karthik', amount: 300, direction: 'received', note: 'Lunch', date: '2026-09-29T14:20:00' },
  { id: 't6', personId: 'fresh', amount: 842, direction: 'paid', note: '', date: '2026-09-25T19:05:00' },
  { id: 't7', personId: 'priya', amount: 150, direction: 'received', note: 'Auto fare', date: '2026-09-18T08:45:00' },
]

export const seedRequests = [
  { id: 'r1', personId: 'meera', amount: 345, note: 'I paid for the cab, this is your half', date: '2026-11-01T19:30:00' },
]

export const quickActions = [
  { label: 'Scan any QR code', icon: 'qr_code_scanner', to: '/scan' },
  { label: 'Pay anyone', icon: 'send_to_mobile', to: '/people' },
  { label: 'Bank transfer', icon: 'account_balance', to: '/people' },
  { label: 'Mobile recharge', icon: 'charging_station', to: '/lab' },
]

export const bills = [
  { label: 'Prepaid recharge', icon: 'sim_card' },
  { label: 'Mobile recharge', icon: 'charging_station' },
  { label: 'DTH / Cable TV', icon: 'tv' },
  { label: 'Electricity', icon: 'lightbulb' },
  { label: 'FASTag recharge', icon: 'local_taxi' },
  { label: 'Postpaid mobile', icon: 'smartphone' },
  { label: 'Broadband / Landline', icon: 'router' },
  { label: 'Prahari Play', icon: 'play_arrow' },
]

export const credit = [
  { label: 'CIBIL score', icon: 'speed' },
  { label: 'Personal loan', icon: 'savings' },
  { label: 'Flex credit card', icon: 'credit_card' },
  { label: 'Gold loan', icon: 'diamond' },
]

export const offers = [
  { label: 'Rewards', icon: 'emoji_events', bg: 'linear-gradient(180deg,#fdd663 0%,#f9ab00 100%)', ink: '#7a4f00' },
  { label: 'Offers', icon: 'sell', bg: 'linear-gradient(135deg,#d93a6a 0%,#f06b5a 100%)', ink: '#ffe1e4' },
  { label: 'Referrals', icon: 'group_add', bg: 'linear-gradient(135deg,#4c8df6 0%,#8ab4f8 100%)', ink: '#ffffff', to: '/invite' },
  { label: 'Pocket money', icon: 'volunteer_activism', bg: '#2d2f31', ink: '#f9ab00' },
]

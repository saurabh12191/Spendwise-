import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard, ArrowLeftRight, ChartNoAxesCombined, Wallet, Settings,
  Search, Bell, Plus, ArrowUpRight, ArrowDownRight, IndianRupee,
  Utensils, Car, ShoppingBag, House, Clapperboard, HeartPulse,
  BriefcaseBusiness, MoreHorizontal, CalendarDays, Trash2, X, Menu,
  TrendingUp, CreditCard, CircleHelp, Download,
} from 'lucide-react'
import { Doughnut, Line } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Tooltip, Filler, Legend,
} from 'chart.js'
import { categories, starterTransactions } from './data'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Filler, Legend)

const money = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(value)

const categoryIcons = {
  'Food & Dining': Utensils, Transport: Car, Shopping: ShoppingBag,
  'Bills & Utilities': House, Entertainment: Clapperboard, Health: HeartPulse,
  Salary: BriefcaseBusiness, Freelance: BriefcaseBusiness, Other: MoreHorizontal,
}
const categoryColors = {
  'Food & Dining': '#b8ef65', Transport: '#75c8ff', Shopping: '#c5a5ff',
  'Bills & Utilities': '#ffb86b', Entertainment: '#ff8eaa', Health: '#70dbc2',
  Salary: '#b8ef65', Freelance: '#75c8ff', Other: '#a3aaa4',
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('spendwise-transactions')
      return saved ? JSON.parse(saved) : starterTransactions
    } catch { return starterTransactions }
  })
  const [activeNav, setActiveNav] = useState('Overview')
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [form, setForm] = useState({
    title: '', amount: '', type: 'expense', category: 'Food & Dining',
    date: new Date().toISOString().slice(0, 10), note: '',
  })

  useEffect(() => {
    localStorage.setItem('spendwise-transactions', JSON.stringify(transactions))
  }, [transactions])

  const totals = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
    const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
    return { income, expense, balance: income - expense, savings: income ? Math.round(((income - expense) / income) * 100) : 0 }
  }, [transactions])

  const filtered = useMemo(() => transactions
    .filter(t => `${t.title} ${t.category} ${t.note || ''}`.toLowerCase().includes(query.toLowerCase()))
    .filter(t => typeFilter === 'all' || t.type === typeFilter)
    .filter(t => categoryFilter === 'all' || t.category === categoryFilter)
    .sort((a, b) => new Date(b.date) - new Date(a.date)), [transactions, query, typeFilter, categoryFilter])

  const expenseByCategory = categories.map(category => ({
    category,
    total: transactions.filter(t => t.type === 'expense' && t.category === category).reduce((s, t) => s + Number(t.amount), 0),
  })).filter(item => item.total > 0).sort((a, b) => b.total - a.total)

  const lineData = {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      { label: 'Income', data: [36000, 39000, 38000, 42000, 40000, totals.income], borderColor: '#b8ef65', backgroundColor: '#b8ef6518', fill: true, tension: .4, pointRadius: 3 },
      { label: 'Expenses', data: [18000, 22000, 19500, 24000, 21000, totals.expense], borderColor: '#75c8ff', backgroundColor: '#75c8ff12', fill: true, tension: .4, pointRadius: 3 },
    ],
  }
  const doughnutData = {
    labels: expenseByCategory.map(x => x.category),
    datasets: [{ data: expenseByCategory.map(x => x.total), backgroundColor: expenseByCategory.map(x => categoryColors[x.category]), borderWidth: 0, hoverOffset: 5 }],
  }
  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#242b25', titleColor: '#fff', bodyColor: '#dce4dc', padding: 12, cornerRadius: 10 } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#7f8b80' }, border: { display: false } },
      y: { grid: { color: '#29312b' }, ticks: { color: '#7f8b80', callback: v => `₹${v / 1000}k` }, border: { display: false } },
    },
  }

  const addTransaction = (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.amount || Number(form.amount) <= 0) return
    setTransactions(prev => [{ ...form, id: Date.now(), amount: Number(form.amount) }, ...prev])
    setForm({ title: '', amount: '', type: 'expense', category: 'Food & Dining', date: new Date().toISOString().slice(0, 10), note: '' })
    setShowModal(false)
  }

  const deleteTransaction = (id) => setTransactions(prev => prev.filter(t => t.id !== id))
  const exportCSV = () => {
    const rows = [['Title', 'Type', 'Category', 'Amount', 'Date'], ...transactions.map(t => [t.title, t.type, t.category, t.amount, t.date])]
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a'); a.href = url; a.download = 'spendwise-transactions.csv'; a.click(); URL.revokeObjectURL(url)
  }

  const navItems = [
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'Transactions', icon: ArrowLeftRight },
    { label: 'Analytics', icon: ChartNoAxesCombined },
  ]

  return (
    <div className="min-h-screen bg-[#101311] text-[#f4f5f2]">
      <aside className={`${mobileMenu ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#29312b] bg-[#151a16] p-5 transition-transform md:translate-x-0`}>
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b8ef65] text-[#17200f]"><Wallet size={21}/></div>
          <div><div className="text-lg font-bold tracking-tight">SpendWise</div><div className="text-xs text-[#829087]">PERSONAL FINANCE</div></div>
          <button className="ml-auto text-[#829087] md:hidden" onClick={() => setMobileMenu(false)}><X size={19}/></button>
        </div>
        <div className="mb-3 px-3 text-[10px] font-bold tracking-[.18em] text-[#758078]">WORKSPACE</div>
        <nav className="space-y-1">
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} onClick={() => { setActiveNav(label); setMobileMenu(false) }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${activeNav === label ? 'bg-[#b8ef65] font-semibold text-[#17200f]' : 'text-[#a6b0a7] hover:bg-[#222a23] hover:text-white'}`}>
              <Icon size={18}/>{label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-1">
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#a6b0a7] hover:bg-[#222a23]"><Settings size={18}/>Settings</button>
          <div className="mt-4 rounded-2xl border border-[#354033] bg-[#1c241c] p-4">
            <div className="mb-2 flex items-center gap-2 text-[#b8ef65]"><CircleHelp size={16}/><span className="text-xs font-semibold">Spend smarter</span></div>
            <p className="text-xs leading-5 text-[#9aa69b]">Track every rupee. Small steps today build better habits tomorrow.</p>
          </div>
          <div className="mt-4 flex items-center gap-3 border-t border-[#29312b] px-2 pt-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#344137] text-sm font-bold text-[#b8ef65]">SK</div>
            <div><div className="text-sm font-medium">Saurabh Kumar</div><div className="text-xs text-[#829087]">Personal account</div></div>
            <MoreHorizontal className="ml-auto text-[#829087]" size={18}/>
          </div>
        </div>
      </aside>

      {mobileMenu && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setMobileMenu(false)}/>}

      <main className="min-h-screen md:ml-64">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#29312b] bg-[#101311]/90 px-5 backdrop-blur-xl md:px-9">
          <div className="flex items-center gap-3">
            <button className="text-[#b8c1b9] md:hidden" onClick={() => setMobileMenu(true)}><Menu/></button>
            <div><div className="text-sm text-[#829087]">Good afternoon, Saurabh 👋</div><div className="text-lg font-semibold">{activeNav}</div></div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-[#29312b] bg-[#181d19] px-3 py-2 text-xs text-[#9ba69c] sm:flex"><CalendarDays size={14}/> December 2026</div>
            <button className="relative rounded-xl border border-[#29312b] p-2.5 text-[#aab4ab] hover:bg-[#202720]"><Bell size={17}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#b8ef65]"/></button>
            <button className="btn-primary hidden items-center gap-2 text-sm sm:flex" onClick={() => setShowModal(true)}><Plus size={16}/> Add transaction</button>
          </div>
        </header>

        <div className="mx-auto max-w-[1440px] space-y-7 p-5 md:p-9">
          <section className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="mb-1 text-sm text-[#879389]">Your financial snapshot</p><h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Money overview</h1><p className="mt-2 text-sm text-[#879389]">Here’s what’s happening with your money.</p></div>
            <button className="btn-primary flex items-center gap-2 text-sm sm:hidden" onClick={() => setShowModal(true)}><Plus size={16}/> Add transaction</button>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total balance" value={money(totals.balance)} icon={Wallet} accent="lime" subtitle="Income minus expenses"/>
            <StatCard title="Total income" value={money(totals.income)} icon={ArrowDownRight} accent="blue" subtitle="Money received"/>
            <StatCard title="Total expenses" value={money(totals.expense)} icon={ArrowUpRight} accent="orange" subtitle="Money spent"/>
            <StatCard title="Savings rate" value={`${totals.savings}%`} icon={TrendingUp} accent="purple" subtitle="Of your total income"/>
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
            <div className="panel p-5 md:p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-semibold">Cash flow</h2><p className="mt-1 text-xs text-[#829087]">Income vs expenses · Last 6 months</p></div>
                <span className="rounded-lg border border-[#303a32] px-3 py-1.5 text-xs text-[#aab4ab]">6 months</span>
              </div>
              <div className="h-[245px]"><Line data={lineData} options={chartOptions}/></div>
              <div className="mt-4 flex gap-5 text-xs text-[#aab4ab]"><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[#b8ef65]"/>Income</span><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-[#75c8ff]"/>Expenses</span></div>
            </div>
            <div className="panel p-5 md:p-6">
              <div className="mb-5"><h2 className="font-semibold">Spending breakdown</h2><p className="mt-1 text-xs text-[#829087]">Where your money goes</p></div>
              {expenseByCategory.length ? <>
                <div className="relative mx-auto h-[190px] max-w-[230px]">
                  <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, cutout: '76%', plugins: { legend: { display: false }, tooltip: { backgroundColor: '#242b25' } } }}/>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-xs text-[#829087]">Total spent</span><strong className="mt-1 text-xl">{money(totals.expense)}</strong></div>
                </div>
                <div className="mt-5 space-y-3">
                  {expenseByCategory.slice(0, 4).map(item => <div key={item.category} className="flex items-center justify-between text-xs"><span className="flex items-center gap-2 text-[#b8c1b9]"><i className="h-2.5 w-2.5 rounded-full" style={{ background: categoryColors[item.category] }}/>{item.category}</span><span className="font-medium">{money(item.total)}</span></div>)}
                </div>
              </> : <EmptyState text="Add expenses to see your spending breakdown."/>}
            </div>
          </section>

          <section className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#29312b] p-5 md:px-6">
              <div><h2 className="font-semibold">Recent transactions</h2><p className="mt-1 text-xs text-[#829087]">A quick look at your latest activity</p></div>
              <button onClick={exportCSV} className="btn-muted flex items-center gap-2 text-xs"><Download size={14}/> Export CSV</button>
            </div>
            <div className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:px-6">
              <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#718076]" size={16}/><input className="field pl-10" placeholder="Search transactions..." value={query} onChange={e => setQuery(e.target.value)}/></div>
              <select className="field md:w-40" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expenses</option></select>
              <select className="field md:w-48" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}><option value="all">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-[#1d231e] text-[10px] uppercase tracking-[.12em] text-[#829087]"><tr><th className="px-6 py-3 font-semibold">Transaction</th><th className="px-4 py-3 font-semibold">Category</th><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 text-right font-semibold">Amount</th><th className="px-5 py-3"/></tr></thead>
                <tbody className="divide-y divide-[#29312b]">
                  {filtered.slice(0, 8).map(t => <TransactionRow key={t.id} transaction={t} onDelete={deleteTransaction}/>)}
                </tbody>
              </table>
              {!filtered.length && <div className="p-10 text-center text-sm text-[#829087]">No transactions found. Try another search or add a transaction.</div>}
            </div>
            <div className="flex items-center justify-between border-t border-[#29312b] px-6 py-4 text-xs text-[#829087]"><span>Showing {Math.min(filtered.length, 8)} of {filtered.length} transactions</span><button onClick={() => setActiveNav('Transactions')} className="font-semibold text-[#b8ef65] hover:underline">View all activity</button></div>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-2 pb-3 text-xs text-[#68756b]"><span>© 2026 SpendWise. Built to help you spend wisely.</span><span>Data is saved locally on this device.</span></footer>
        </div>
      </main>

      {showModal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={e => { if (e.target === e.currentTarget) setShowModal(false) }}>
        <form onSubmit={addTransaction} className="w-full max-w-lg rounded-2xl border border-[#354036] bg-[#181d19] p-6 shadow-2xl">
          <div className="mb-6 flex items-center justify-between"><div><h2 className="text-xl font-semibold">Add transaction</h2><p className="mt-1 text-xs text-[#829087]">Record money coming in or going out.</p></div><button type="button" onClick={() => setShowModal(false)} className="rounded-lg p-2 text-[#9aa69b] hover:bg-[#29312b]"><X size={18}/></button></div>
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-[#111612] p-1">
            {['expense', 'income'].map(type => <button key={type} type="button" onClick={() => setForm(f => ({ ...f, type, category: type === 'income' ? 'Salary' : 'Food & Dining' }))} className={`rounded-lg py-2.5 text-sm font-semibold capitalize ${form.type === type ? (type === 'income' ? 'bg-[#b8ef65] text-[#17200f]' : 'bg-[#ffb86b] text-[#26190b]') : 'text-[#9aa69b]'}`}>{type}</button>)}
          </div>
          <div className="space-y-4">
            <label className="block text-xs font-medium text-[#aab4ab]">Transaction name<input required className="field mt-2" placeholder="e.g. Grocery shopping" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}/></label>
            <label className="block text-xs font-medium text-[#aab4ab]">Amount (₹)<input required min="1" step="1" type="number" className="field mt-2" placeholder="0" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}/></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-[#aab4ab]">Category<select className="field mt-2" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>{categories.filter(c => form.type === 'income' ? ['Salary', 'Freelance', 'Other'].includes(c) : !['Salary', 'Freelance'].includes(c)).map(c => <option key={c}>{c}</option>)}</select></label>
              <label className="block text-xs font-medium text-[#aab4ab]">Date<input required type="date" className="field mt-2" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}/></label>
            </div>
            <label className="block text-xs font-medium text-[#aab4ab]">Note (optional)<input className="field mt-2" placeholder="Add a short note" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}/></label>
          </div>
          <div className="mt-7 flex justify-end gap-3"><button type="button" className="btn-muted text-sm" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="btn-primary text-sm">Save transaction</button></div>
        </form>
      </div>}
    </div>
  )
}

function StatCard({ title, value, icon: Icon, accent, subtitle }) {
  const styles = { lime: 'bg-[#b8ef6518] text-[#b8ef65]', blue: 'bg-[#75c8ff18] text-[#75c8ff]', orange: 'bg-[#ffb86b18] text-[#ffb86b]', purple: 'bg-[#c5a5ff18] text-[#c5a5ff]' }
  return <div className="panel p-5 transition hover:-translate-y-0.5 hover:border-[#465447]">
    <div className="mb-5 flex items-center justify-between"><span className="text-sm text-[#9aa69b]">{title}</span><span className={`rounded-xl p-2.5 ${styles[accent]}`}><Icon size={18}/></span></div>
    <div className="text-2xl font-semibold tracking-tight md:text-[27px]">{value}</div>
    <div className="mt-2 text-xs text-[#77847a]">{subtitle}</div>
  </div>
}

function TransactionRow({ transaction: t, onDelete }) {
  const Icon = categoryIcons[t.category] || CreditCard
  return <tr className="group hover:bg-[#202720]/60">
    <td className="px-6 py-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#283229] text-[#b8ef65]"><Icon size={17}/></span><div><div className="font-medium text-[#e8ece8]">{t.title}</div><div className="mt-0.5 text-xs text-[#77847a]">{t.note || 'Personal transaction'}</div></div></div></td>
    <td className="px-4 py-4 text-xs text-[#aab4ab]">{t.category}</td>
    <td className="px-4 py-4 text-xs text-[#aab4ab]">{new Date(`${t.date}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
    <td className={`px-4 py-4 text-right font-semibold ${t.type === 'income' ? 'text-[#b8ef65]' : 'text-[#f0a17f]'}`}>{t.type === 'income' ? '+' : '−'}{money(t.amount)}</td>
    <td className="px-5 py-4 text-right"><button aria-label={`Delete ${t.title}`} title="Delete transaction" onClick={() => onDelete(t.id)} className="rounded-lg p-2 text-[#718076] opacity-0 transition hover:bg-[#3a2824] hover:text-[#ff9a82] group-hover:opacity-100"><Trash2 size={15}/></button></td>
  </tr>
}

function EmptyState({ text }) {
  return <div className="flex h-[230px] flex-col items-center justify-center text-center"><ChartNoAxesCombined className="mb-3 text-[#647166]" size={28}/><p className="max-w-[210px] text-sm text-[#829087]">{text}</p></div>
}

export default App

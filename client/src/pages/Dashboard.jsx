import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Users,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Home,
  Wallet,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  X,
  Copy,
  Check,
  CalendarDays,
  IndianRupee,
  Menu,
} from 'lucide-react';

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

import api from '../services/api';
import { logoutUser } from '../services/authService';
import AccommodationSetup from '../components/AccommodationSetup';

const CATEGORIES = [
  'RENT',
  'ELECTRICITY',
  'WATER',
  'WIFI',
  'GROCERIES',
  'MAINTENANCE',
  'OTHER',
];

const CATEGORY_COLORS = [
  '#6366f1',
  '#0ea5e9',
  '#14b8a6',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#64748b',
];

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getId = (value) => {
  if (!value) return '';
  return String(value._id || value.id || value);
};

const getList = (data, key) => {
  if (Array.isArray(data)) return data;
  return data?.[key] || [];
};

const today = () => new Date().toISOString().slice(0, 10);

const emptyExpense = () => ({
  description: '',
  category: 'GROCERIES',
  amount: '',
  paidBy: '',
  expenseDate: today(),
  notes: '',
  splitType: 'equal',
  splits: {},
});

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [accommodation, setAccommodation] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [activePage, setActivePage] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [expenseForm, setExpenseForm] = useState(emptyExpense());
  const [expenseSaving, setExpenseSaving] = useState(false);
  const [expenseModalError, setExpenseModalError] = useState('');

  const [settlementForm, setSettlementForm] = useState({
    paidBy: '',
    receivedBy: '',
    amount: '',
    paymentDate: today(),
    note: '',
  });

  const [settlementSaving, setSettlementSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [indexingStatus, setIndexingStatus] = useState('checking');

  const accommodationId = accommodation?._id;
  const members = dashboard?.members || [];
  const accommodationMembers = accommodation?.members || [];

  const memberOptions = useMemo(() => {
    if (members.length > 0) {
      return members
        .map((member) => ({
          id: getId(member.id || member.user || member._id),
          name: member.name || member.user?.name || 'Member',
        }))
        .filter((member) => member.id);
    }

    return accommodationMembers
      .map((member) => {
        const person = member.user || member.member || member;

        return {
          id: getId(person),
          name: person?.name || 'Member',
        };
      })
      .filter((member) => member.id);
  }, [members, accommodationMembers]);

  const loadData = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const userResponse = await api.get('/auth/me');
      setUser(userResponse.data);

      const accommodationResponse = await api.get('/accommodations/my');

      const accommodationList = getList(
        accommodationResponse.data,
        'accommodations'
      );

      if (accommodationList.length === 0) {
        setAccommodation(null);
        setDashboard(null);
        setExpenses([]);
        setSettlements([]);
        return;
      }

      const selectedAccommodation = accommodationList[0];
      setAccommodation(selectedAccommodation);

      const id = selectedAccommodation._id;

      const requests = await Promise.all([
        api.get(`/dashboard/${id}`),
        api.get(`/expenses/${id}`),
        api.get(`/settlements/${id}`).catch(() => ({ data: [] })),
      ]);

      setDashboard(requests[0].data);
      setExpenses(getList(requests[1].data, 'expenses'));
      setSettlements(getList(requests[2].data, 'settlements'));
    } catch (err) {
      if (err.response?.status === 401) {
        logoutUser();
        navigate('/login');
        return;
      }

      setError(
        err.response?.data?.message ||
          'Unable to load your dashboard. Please try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    let active = true;

    const loadIndexingStatus = async () => {
      try {
        const response = await api.get('/health');
        if (active) {
          setIndexingStatus(response.data?.indexing?.status || 'unknown');
        }
      } catch {
        if (active) {
          setIndexingStatus('unavailable');
        }
      }
    };

    loadIndexingStatus();
    const intervalId = window.setInterval(loadIndexingStatus, 30000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const showMessage = (message) => {
    setSuccess(message);
    setError('');

    window.setTimeout(() => {
      setSuccess('');
    }, 3500);
  };

  // Open the Add Expense modal.
  const openAddExpense = () => {
    setEditingExpenseId(null);
    setExpenseModalError('');

    setExpenseForm({
      ...emptyExpense(),
      paidBy: user?.id || user?._id || memberOptions[0]?.id || '',
    });

    setExpenseModalOpen(true);
  };

  // Open the Edit Expense modal and load existing expense details.
  const openEditExpense = (expense) => {
    const splits = {};

    (expense.splits || []).forEach((split) => {
      const memberId = getId(split.user);

      if (memberId) {
        splits[memberId] = String(split.amount ?? 0);
      }
    });

    setExpenseModalError('');
    setEditingExpenseId(expense._id);

    setExpenseForm({
      description: expense.description || '',
      category: expense.category || 'OTHER',
      amount: String(expense.amount ?? ''),
      paidBy: getId(expense.paidBy),
      expenseDate: expense.expenseDate
        ? new Date(expense.expenseDate).toISOString().slice(0, 10)
        : today(),
      notes: expense.notes || '',
      splitType: 'custom',
      splits,
    });

    setExpenseModalOpen(true);
  };

  const updateExpenseField = (field, value) => {
    setExpenseForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setExpenseModalError('');
  };

  // Calculate equal or custom expense splits.
  const calculateSplits = () => {
    const total = Number(expenseForm.amount);

    if (!Number.isFinite(total) || total <= 0) {
      throw new Error('Enter a valid expense amount.');
    }

    if (memberOptions.length === 0) {
      throw new Error('No accommodation members found.');
    }

    if (expenseForm.splitType === 'equal') {
      const cents = Math.round(total * 100);
      const base = Math.floor(cents / memberOptions.length);
      let remainder = cents - base * memberOptions.length;

      return memberOptions.map((member) => {
        const amount = base + (remainder > 0 ? 1 : 0);

        if (remainder > 0) {
          remainder -= 1;
        }

        return {
          user: member.id,
          amount: amount / 100,
        };
      });
    }

    const splits = memberOptions.map((member) => ({
      user: member.id,
      amount: Number(expenseForm.splits[member.id] || 0),
    }));

    const splitTotal = splits.reduce(
      (sum, split) => sum + split.amount,
      0
    );

    if (splits.some((split) => split.amount < 0)) {
      throw new Error('Split amounts cannot be negative.');
    }

    if (Math.abs(splitTotal - total) > 0.01) {
      throw new Error(
        `Split total must equal ${money(total)}. Current split: ${money(splitTotal)}.`
      );
    }

    return splits;
  };

  // Save a new expense or update an existing expense.
  const handleSaveExpense = async (event) => {
    event.preventDefault();

    if (expenseSaving) return;

    const isEditing = Boolean(editingExpenseId);

    try {
      setExpenseSaving(true);
      setError('');
      setExpenseModalError('');

      if (!accommodationId) {
        throw new Error(
          'Accommodation not found. Please refresh the page.'
        );
      }

      if (!expenseForm.description.trim()) {
        throw new Error('Enter an expense description.');
      }

      if (!CATEGORIES.includes(expenseForm.category)) {
        throw new Error('Select a valid expense category.');
      }

      if (!expenseForm.paidBy) {
        throw new Error('Select who paid for this expense.');
      }

      if (!expenseForm.expenseDate) {
        throw new Error('Select the expense date.');
      }

      const amount = Number(expenseForm.amount);

      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error('Enter an expense amount greater than zero.');
      }

      const splits = calculateSplits();

      const payload = {
        description: expenseForm.description.trim(),
        category: expenseForm.category,
        amount,
        paidBy: expenseForm.paidBy,
        splits,
        expenseDate: expenseForm.expenseDate,
        notes: (expenseForm.notes || '').trim(),
      };

      if (isEditing) {
        await api.put(
          `/expenses/${accommodationId}/${editingExpenseId}`,
          payload
        );
      } else {
        await api.post(
          `/expenses/${accommodationId}`,
          payload
        );
      }

      setExpenseModalOpen(false);
      setExpenseForm(emptyExpense());
      setEditingExpenseId(null);
      setExpenseModalError('');

      await loadData(true);

      showMessage(
        isEditing
          ? 'Expense updated successfully.'
          : 'Expense added successfully.'
      );
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Unable to save expense.';

      setExpenseModalError(message);
    } finally {
      setExpenseSaving(false);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this expense?'
    );

    if (!confirmed) return;

    try {
      setError('');

      await api.delete(
        `/expenses/${accommodationId}/${expenseId}`
      );

      showMessage('Expense deleted successfully.');
      await loadData(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to delete expense.'
      );
    }
  };

  const handleSaveSettlement = async (event) => {
    event.preventDefault();

    try {
      setSettlementSaving(true);
      setError('');

      if (!settlementForm.paidBy || !settlementForm.receivedBy) {
        throw new Error('Select both members.');
      }

      if (settlementForm.paidBy === settlementForm.receivedBy) {
        throw new Error('Payer and receiver must be different.');
      }

      if (Number(settlementForm.amount) <= 0) {
        throw new Error('Enter a valid settlement amount.');
      }

      await api.post(`/settlements/${accommodationId}`, {
        paidBy: settlementForm.paidBy,
        receivedBy: settlementForm.receivedBy,
        amount: Number(settlementForm.amount),
        paymentDate: settlementForm.paymentDate,
        note: settlementForm.note.trim(),
      });

      setSettlementForm({
        paidBy: '',
        receivedBy: '',
        amount: '',
        paymentDate: today(),
        note: '',
      });

      showMessage('Settlement recorded successfully.');
      await loadData(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Unable to record settlement.'
      );
    } finally {
      setSettlementSaving(false);
    }
  };

  const handleDeleteSettlement = async (settlementId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this settlement?'
    );

    if (!confirmed) return;

    try {
      await api.delete(
        `/settlements/${accommodationId}/${settlementId}`
      );

      showMessage('Settlement deleted successfully.');
      await loadData(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to delete settlement. Only the accommodation owner may be allowed to do this.'
      );
    }
  };

  const copyInviteCode = async () => {
    const code = accommodation?.inviteCode;

    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Unable to copy invite code.');
    }
  };

  const currentMember = members.find(
    (member) =>
      getId(member.id || member.user || member._id) ===
      getId(user?.id || user?._id)
  );

  const myBalance = Number(currentMember?.netBalance || 0);
  const totalExpenses = Number(dashboard?.totalExpenses || 0);

  const categoryData = useMemo(() => {
    const totals = {};

    expenses.forEach((expense) => {
      const category = expense.category || 'OTHER';

      totals[category] =
        (totals[category] || 0) + Number(expense.amount || 0);
    });

    return Object.entries(totals).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
    }));
  }, [expenses]);

  const monthlyData = useMemo(() => {
    const totals = {};

    expenses.forEach((expense) => {
      const date = new Date(expense.expenseDate || expense.createdAt);

      if (Number.isNaN(date.getTime())) return;

      const key = date.toLocaleString('en-IN', {
        month: 'short',
        year: '2-digit',
      });

      totals[key] =
        (totals[key] || 0) + Number(expense.amount || 0);
    });

    return Object.entries(totals)
      .map(([month, amount]) => ({
        month,
        amount: Number(amount.toFixed(2)),
      }))
      .slice(-6);
  }, [expenses]);

  const navigation = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'settlements', label: 'Settlements', icon: ArrowLeftRight },
    { id: 'analytics', label: 'Analytics', icon: ChartNoAxesCombined },
    { id: 'members', label: 'Members', icon: Users },
  ];

  const changePage = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    setError('');
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <h2>Loading RentMate...</h2>
        <p>Preparing your shared home dashboard.</p>
      </div>
    );
  }

  if (!accommodation) {
    return (
      <div className="dashboard-page">
        <header className="dashboard-header">
          <div>
            <h1>RentMate</h1>
            <p>Shared living. Smarter spending.</p>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={17} /> Logout
          </button>
        </header>

        <main className="dashboard-content">
          <div className="dashboard-heading">
            <div>
              <span className="eyebrow">WELCOME TO RENTMATE</span>
              <h2>Set up your shared home</h2>
              <p>Create a home or join an existing accommodation.</p>
            </div>
          </div>

          <AccommodationSetup />
        </main>
      </div>
    );
  }

  return (
    <div className="rentmate-app">
      <aside
        className={`dashboard-sidebar ${
          mobileMenuOpen ? 'sidebar-open' : ''
        }`}
      >
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Home size={22} />
          </div>

          <div>
            <h2>RentMate</h2>
            <span>Shared living, simplified</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${
                  activePage === item.id ? 'active' : ''
                }`}
                onClick={() => changePage(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-home-card">
          <div className="home-card-icon">
            <Home size={18} />
          </div>

          <span className="sidebar-label">YOUR HOME</span>
          <h3>{accommodation.name}</h3>
          <p>{accommodation.address || 'Shared accommodation'}</p>

          <div className="home-card-members">
            <Users size={15} />
            {memberOptions.length || accommodationMembers.length} members
          </div>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>

          <div className="profile-info">
            <strong>{user?.name || 'User'}</strong>
            <span>{user?.email || ''}</span>
          </div>

          <button
            className="profile-logout"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="dashboard-main">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <Menu size={22} />
          </button>

          <div className="topbar-title">
            <span>YOUR WORKSPACE</span>
            <h2>
              {navigation.find((item) => item.id === activePage)?.label}
            </h2>
          </div>

          <div className="topbar-actions">
            <div
              className={`indexing-status indexing-status-${indexingStatus}`}
              title="MongoDB index status"
            >
              <span className="indexing-status-dot" />
              Indexing: {indexingStatus === 'ready'
                ? 'Ready'
                : indexingStatus === 'building'
                  ? 'In progress'
                  : indexingStatus === 'checking'
                    ? 'Checking'
                    : indexingStatus === 'unavailable'
                      ? 'Unavailable'
                      : 'Error'}
            </div>

            <button
              className="refresh-button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              title="Refresh dashboard"
            >
              <RefreshCw
                size={17}
                className={refreshing ? 'spin' : ''}
              />
            </button>

            <div className="topbar-user">
              <div className="profile-avatar small">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <span>{user?.name || 'User'}</span>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {error && (
            <div className="alert-message error-alert">
              <span>{error}</span>
              <button onClick={() => setError('')}>
                <X size={16} />
              </button>
            </div>
          )}

          {success && (
            <div className="alert-message success-alert">
              <Check size={17} />
              <span>{success}</span>
              <button onClick={() => setSuccess('')}>
                <X size={16} />
              </button>
            </div>
          )}

          {activePage === 'overview' && (
            <>
              <section className="welcome-section">
                <div>
                  <span className="eyebrow">YOUR SHARED HOME</span>
                  <h1>
                    Welcome back, {user?.name?.split(' ')[0] || 'there'}!
                  </h1>
                  <p>
                    Here's what's happening with your accommodation.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={openAddExpense}
                >
                  <Plus size={18} /> Add Expense
                </button>
              </section>

              <section className="accommodation-banner">
                <div className="accommodation-banner-icon">
                  <Home size={25} />
                </div>

                <div className="accommodation-banner-info">
                  <span>YOUR ACCOMMODATION</span>
                  <h2>{accommodation.name}</h2>
                  <p>
                    {accommodation.address || 'Address not provided'}
                  </p>
                </div>

                <div className="invite-code-area">
                  <span>INVITE CODE</span>

                  <div className="invite-code-value">
                    <strong>
                      {accommodation.inviteCode || 'Not available'}
                    </strong>

                    {accommodation.inviteCode && (
                      <button
                        onClick={copyInviteCode}
                        title="Copy invite code"
                      >
                        {copied ? (
                          <Check size={16} />
                        ) : (
                          <Copy size={16} />
                        )}
                      </button>
                    )}
                  </div>

                  <small>Share this code with your roommates</small>
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Total Expenses</span>
                    <div className="stat-icon purple">
                      <Wallet size={20} />
                    </div>
                  </div>

                  <h2>{money(totalExpenses)}</h2>
                  <p>All recorded accommodation expenses</p>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Total Members</span>
                    <div className="stat-icon blue">
                      <Users size={20} />
                    </div>
                  </div>

                  <h2>{members.length || memberOptions.length}</h2>
                  <p>People sharing this accommodation</p>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>My Net Balance</span>

                    <div
                      className={`stat-icon ${
                        myBalance >= 0 ? 'green' : 'orange'
                      }`}
                    >
                      {myBalance >= 0 ? (
                        <TrendingUp size={20} />
                      ) : (
                        <TrendingDown size={20} />
                      )}
                    </div>
                  </div>

                  <h2
                    className={
                      myBalance >= 0 ? 'positive' : 'negative'
                    }
                  >
                    {myBalance > 0 ? '+' : ''}
                    {money(myBalance)}
                  </h2>

                  <p>
                    {myBalance > 0
                      ? 'You are owed money'
                      : myBalance < 0
                        ? 'You owe money'
                        : 'Your balance is settled'}
                  </p>
                </div>
              </section>

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Member Balances</h2>
                    <p>
                      See how expenses are distributed among members.
                    </p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => changePage('members')}
                  >
                    View all <span>→</span>
                  </button>
                </div>

                {members.length > 0 ? (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>MEMBER</th>
                          <th>PAID</th>
                          <th>FAIR SHARE</th>
                          <th>NET BALANCE</th>
                        </tr>
                      </thead>

                      <tbody>
                        {members.map((member) => (
                          <tr
                            key={getId(
                              member.id || member.user || member._id
                            )}
                          >
                            <td>
                              <div className="member-cell">
                                <div className="table-avatar">
                                  {(member.name || 'M')
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>

                                <strong>
                                  {member.name || 'Member'}
                                </strong>
                              </div>
                            </td>

                            <td>{money(member.paidAmount)}</td>
                            <td>{money(member.fairShare)}</td>

                            <td
                              className={
                                Number(member.netBalance) >= 0
                                  ? 'positive'
                                  : 'negative'
                              }
                            >
                              {Number(member.netBalance) > 0 ? '+' : ''}
                              {money(member.netBalance)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <Users size={30} />
                    <p>No member balance information available yet.</p>
                  </div>
                )}
              </section>

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Recent Expenses</h2>
                    <p>
                      Your latest shared accommodation expenses.
                    </p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => changePage('expenses')}
                  >
                    View all <span>→</span>
                  </button>
                </div>

                <ExpenseTable
                  expenses={expenses.slice(0, 5)}
                  onEdit={openEditExpense}
                  onDelete={handleDeleteExpense}
                />
              </section>
            </>
          )}

          {activePage === 'expenses' && (
            <>
              <section className="welcome-section">
                <div>
                  <span className="eyebrow">TRACK YOUR SPENDING</span>
                  <h1>Expenses</h1>
                  <p>
                    Manage and split your shared household expenses.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={openAddExpense}
                >
                  <Plus size={18} /> Add Expense
                </button>
              </section>

              <section className="stats-grid two-stats">
                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Total Expenses</span>
                    <div className="stat-icon purple">
                      <Wallet size={20} />
                    </div>
                  </div>
                  <h2>{money(totalExpenses)}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Number of Transactions</span>
                    <div className="stat-icon blue">
                      <Receipt size={20} />
                    </div>
                  </div>
                  <h2>{expenses.length}</h2>
                </div>
              </section>

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>All Expenses</h2>
                    <p>View, edit or remove recorded expenses.</p>
                  </div>
                </div>

                <ExpenseTable
                  expenses={expenses}
                  onEdit={openEditExpense}
                  onDelete={handleDeleteExpense}
                />
              </section>
            </>
          )}

          {activePage === 'settlements' && (
            <>
              <section className="welcome-section">
                <div>
                  <span className="eyebrow">BALANCE UP</span>
                  <h1>Settlements</h1>
                  <p>Record payments between roommates.</p>
                </div>
              </section>

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Record a Settlement</h2>
                    <p>
                      Enter who paid and who received the money.
                    </p>
                  </div>
                </div>

                <form
                  className="data-form settlement-form"
                  onSubmit={handleSaveSettlement}
                >
                  <div className="form-grid">
                    <div className="form-field">
                      <label>Paid By</label>

                      <select
                        value={settlementForm.paidBy}
                        onChange={(e) =>
                          setSettlementForm({
                            ...settlementForm,
                            paidBy: e.target.value,
                          })
                        }
                        required
                      >
                        <option value="">Select member</option>

                        {memberOptions.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Received By</label>

                      <select
                        value={settlementForm.receivedBy}
                        onChange={(e) =>
                          setSettlementForm({
                            ...settlementForm,
                            receivedBy: e.target.value,
                          })
                        }
                        required
                      >
                        <option value="">Select member</option>

                        {memberOptions.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Amount (₹)</label>

                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="Enter amount"
                        value={settlementForm.amount}
                        onChange={(e) =>
                          setSettlementForm({
                            ...settlementForm,
                            amount: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Payment Date</label>

                      <input
                        type="date"
                        value={settlementForm.paymentDate}
                        onChange={(e) =>
                          setSettlementForm({
                            ...settlementForm,
                            paymentDate: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="form-field full-width">
                      <label>Note (Optional)</label>

                      <input
                        type="text"
                        placeholder="Add a note about this payment"
                        value={settlementForm.note}
                        onChange={(e) =>
                          setSettlementForm({
                            ...settlementForm,
                            note: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={settlementSaving}
                  >
                    {settlementSaving
                      ? 'Saving...'
                      : 'Record Settlement'}
                  </button>
                </form>
              </section>

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Settlement History</h2>
                    <p>
                      Payments recorded between your roommates.
                    </p>
                  </div>
                </div>

                {settlements.length > 0 ? (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>PAID BY</th>
                          <th>RECEIVED BY</th>
                          <th>AMOUNT</th>
                          <th>DATE</th>
                          <th>NOTE</th>
                          <th>ACTION</th>
                        </tr>
                      </thead>

                      <tbody>
                        {settlements.map((settlement) => (
                          <tr key={settlement._id}>
                            <td>
                              {settlement.paidBy?.name || 'Member'}
                            </td>

                            <td>
                              {settlement.receivedBy?.name || 'Member'}
                            </td>

                            <td className="positive">
                              {money(settlement.amount)}
                            </td>

                            <td>
                              {settlement.paymentDate
                                ? new Date(
                                    settlement.paymentDate
                                  ).toLocaleDateString('en-IN')
                                : '—'}
                            </td>

                            <td>{settlement.note || '—'}</td>

                            <td>
                              <button
                                className="icon-action delete-action"
                                onClick={() =>
                                  handleDeleteSettlement(settlement._id)
                                }
                                title="Delete settlement"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <ArrowLeftRight size={32} />
                    <h3>No settlements yet</h3>
                    <p>Recorded payments will appear here.</p>
                  </div>
                )}
              </section>
            </>
          )}

          {activePage === 'analytics' && (
            <>
              <section className="welcome-section">
                <div>
                  <span className="eyebrow">
                    UNDERSTAND YOUR SPENDING
                  </span>
                  <h1>Analytics</h1>
                  <p>
                    Explore your accommodation expense patterns.
                  </p>
                </div>
              </section>

              <section className="stats-grid two-stats">
                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Total Spending</span>
                    <div className="stat-icon purple">
                      <Wallet size={20} />
                    </div>
                  </div>
                  <h2>{money(totalExpenses)}</h2>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Transactions</span>
                    <div className="stat-icon blue">
                      <Receipt size={20} />
                    </div>
                  </div>
                  <h2>{expenses.length}</h2>
                </div>
              </section>

              <section className="analytics-grid">
                <div className="dashboard-section chart-card">
                  <div className="section-heading">
                    <div>
                      <h2>Spending by Category</h2>
                      <p>
                        Distribution of household expenses.
                      </p>
                    </div>
                  </div>

                  {categoryData.length > 0 ? (
                    <div className="chart-container">
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={categoryData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={95}
                            paddingAngle={3}
                            label
                          >
                            {categoryData.map((entry, index) => (
                              <Cell
                                key={entry.name}
                                fill={
                                  CATEGORY_COLORS[
                                    index % CATEGORY_COLORS.length
                                  ]
                                }
                              />
                            ))}
                          </Pie>

                          <Tooltip
                            formatter={(value) => money(value)}
                          />

                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="empty-state">
                      <ChartNoAxesCombined size={30} />
                      <p>
                        Add expenses to see category analytics.
                      </p>
                    </div>
                  )}
                </div>

                <div className="dashboard-section chart-card">
                  <div className="section-heading">
                    <div>
                      <h2>Monthly Spending</h2>
                      <p>
                        Expense totals by recorded month.
                      </p>
                    </div>
                  </div>

                  {monthlyData.length > 0 ? (
                    <div className="chart-container">
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={monthlyData}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                          />

                          <XAxis dataKey="month" />
                          <YAxis />

                          <Tooltip
                            formatter={(value) => money(value)}
                          />

                          <Bar
                            dataKey="amount"
                            name="Expenses"
                            fill="#6366f1"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="empty-state">
                      <ChartNoAxesCombined size={30} />
                      <p>
                        Add expenses to see monthly analytics.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {activePage === 'members' && (
            <>
              <section className="welcome-section">
                <div>
                  <span className="eyebrow">YOUR HOUSEHOLD</span>
                  <h1>Members</h1>
                  <p>
                    See everyone sharing your accommodation.
                  </p>
                </div>
              </section>

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Member Overview</h2>
                    <p>
                      Financial contribution and balances.
                    </p>
                  </div>
                </div>

                {members.length > 0 ? (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>MEMBER</th>
                          <th>PAID</th>
                          <th>FAIR SHARE</th>
                          <th>NET BALANCE</th>
                        </tr>
                      </thead>

                      <tbody>
                        {members.map((member) => (
                          <tr
                            key={getId(
                              member.id || member.user || member._id
                            )}
                          >
                            <td>
                              <div className="member-cell">
                                <div className="table-avatar">
                                  {(member.name || 'M')
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>

                                <strong>
                                  {member.name || 'Member'}
                                </strong>
                              </div>
                            </td>

                            <td>{money(member.paidAmount)}</td>
                            <td>{money(member.fairShare)}</td>

                            <td
                              className={
                                Number(member.netBalance) >= 0
                                  ? 'positive'
                                  : 'negative'
                              }
                            >
                              {Number(member.netBalance) > 0 ? '+' : ''}
                              {money(member.netBalance)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <Users size={30} />
                    <p>No member information available.</p>
                  </div>
                )}
              </section>

              <section className="dashboard-section">
                <div className="section-heading">
                  <div>
                    <h2>Invite Roommates</h2>
                    <p>
                      Share the accommodation invite code.
                    </p>
                  </div>
                </div>

                <div className="invite-panel">
                  <div>
                    <span>YOUR INVITE CODE</span>
                    <h2>
                      {accommodation.inviteCode || 'Not available'}
                    </h2>
                  </div>

                  <button
                    className="primary-button"
                    onClick={copyInviteCode}
                    disabled={!accommodation.inviteCode}
                  >
                    {copied ? (
                      <Check size={17} />
                    ) : (
                      <Copy size={17} />
                    )}

                    {copied ? 'Copied' : 'Copy Code'}
                  </button>
                </div>
              </section>
            </>
          )}

          <footer className="dashboard-footer">
            <span>© {new Date().getFullYear()} RentMate</span>
            <span>Shared living. Smarter spending.</span>
          </footer>
        </div>
      </main>

      {/* Add/Edit Expense Modal */}
      {expenseModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !expenseSaving
            ) {
              setExpenseModalOpen(false);
            }
          }}
        >
          <div className="expense-modal">
            <div className="modal-header">
              <div>
                <span className="eyebrow">
                  {editingExpenseId
                    ? 'UPDATE TRANSACTION'
                    : 'NEW TRANSACTION'}
                </span>

                <h2>
                  {editingExpenseId
                    ? 'Edit Expense'
                    : 'Add Expense'}
                </h2>
              </div>

              <button
                className="modal-close"
                type="button"
                onClick={() => {
                  if (!expenseSaving) {
                    setExpenseModalOpen(false);
                  }
                }}
                aria-label="Close"
                disabled={expenseSaving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} noValidate>
              {expenseModalError && (
                <div
                  className="alert-message error-alert"
                  role="alert"
                >
                  <span>{expenseModalError}</span>

                  <button
                    type="button"
                    onClick={() => setExpenseModalError('')}
                    aria-label="Dismiss error"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              <div className="form-grid">
                <div className="form-field full-width">
                  <label>Expense Description</label>

                  <input
                    type="text"
                    placeholder="e.g. Monthly groceries"
                    value={expenseForm.description}
                    onChange={(e) =>
                      updateExpenseField(
                        'description',
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Category</label>

                  <select
                    value={expenseForm.category}
                    onChange={(e) =>
                      updateExpenseField('category', e.target.value)
                    }
                    required
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category.charAt(0) +
                          category.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Amount (₹)</label>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={expenseForm.amount}
                    onChange={(e) =>
                      updateExpenseField('amount', e.target.value)
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Paid By</label>

                  <select
                    value={expenseForm.paidBy}
                    onChange={(e) =>
                      updateExpenseField('paidBy', e.target.value)
                    }
                    required
                  >
                    <option value="">Select member</option>

                    {memberOptions.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Expense Date</label>

                  <input
                    type="date"
                    value={expenseForm.expenseDate}
                    onChange={(e) =>
                      updateExpenseField(
                        'expenseDate',
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

                <div className="form-field full-width">
                  <label>Split Method</label>

                  <div className="split-options">
                    <button
                      type="button"
                      className={
                        expenseForm.splitType === 'equal'
                          ? 'split-option selected'
                          : 'split-option'
                      }
                      onClick={() =>
                        updateExpenseField('splitType', 'equal')
                      }
                    >
                      Equal Split
                    </button>

                    <button
                      type="button"
                      className={
                        expenseForm.splitType === 'custom'
                          ? 'split-option selected'
                          : 'split-option'
                      }
                      onClick={() =>
                        updateExpenseField('splitType', 'custom')
                      }
                    >
                      Custom Split
                    </button>
                  </div>
                </div>

                {expenseForm.splitType === 'equal' ? (
                  <div className="split-info full-width">
                    <Users size={18} />

                    <span>
                      The amount will be divided equally among{' '}
                      {memberOptions.length} members.
                    </span>
                  </div>
                ) : (
                  <div className="custom-splits full-width">
                    <label>Individual Shares</label>

                    {memberOptions.map((member) => (
                      <div
                        className="custom-split-row"
                        key={member.id}
                      >
                        <span>{member.name}</span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={
                            expenseForm.splits[member.id] || ''
                          }
                          onChange={(e) => {
                            setExpenseForm((previous) => ({
                              ...previous,
                              splits: {
                                ...previous.splits,
                                [member.id]: e.target.value,
                              },
                            }));

                            setExpenseModalError('');
                          }}
                        />
                      </div>
                    ))}

                    <p>
                      Enter shares that add up to{' '}
                      {money(expenseForm.amount)}.
                    </p>
                  </div>
                )}

                <div className="form-field full-width">
                  <label>Notes (Optional)</label>

                  <textarea
                    rows="3"
                    placeholder="Add any additional details..."
                    value={expenseForm.notes}
                    onChange={(e) =>
                      updateExpenseField('notes', e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    if (!expenseSaving) {
                      setExpenseModalOpen(false);
                    }
                  }}
                  disabled={expenseSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={expenseSaving}
                >
                  {expenseSaving
                    ? 'Saving...'
                    : editingExpenseId
                      ? 'Update Expense'
                      : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ExpenseTable({ expenses, onEdit, onDelete }) {
  if (!expenses.length) {
    return (
      <div className="empty-state">
        <Receipt size={32} />
        <h3>No expenses found</h3>
        <p>Your recorded expenses will appear here.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>DESCRIPTION</th>
            <th>CATEGORY</th>
            <th>AMOUNT</th>
            <th>PAID BY</th>
            <th>DATE</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {expenses.map((expense) => (
            <tr key={expense._id}>
              <td>
                <div className="expense-description">
                  <strong>{expense.description}</strong>

                  {expense.notes && (
                    <small>{expense.notes}</small>
                  )}
                </div>
              </td>

              <td>
                <span className="category-badge">
                  {expense.category}
                </span>
              </td>

              <td>
                <strong>{money(expense.amount)}</strong>
              </td>

              <td>{expense.paidBy?.name || 'Member'}</td>

              <td>
                {expense.expenseDate
                  ? new Date(
                      expense.expenseDate
                    ).toLocaleDateString('en-IN')
                  : '—'}
              </td>

              <td>
                <div className="table-actions">
                  <button
                    className="icon-action edit-action"
                    onClick={() => onEdit(expense)}
                    title="Edit expense"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="icon-action delete-action"
                    onClick={() => onDelete(expense._id)}
                    title="Delete expense"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Dashboard;
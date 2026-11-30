import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  Tag,
  NotebookPen,
  UserRound,
} from 'lucide-react';
import { useFinance } from '../contexts/FinanceContext';
import { formatDate, formatPHP } from '../lib/formatters';

/**
 * Receives the selected transaction id from the route: /transactions/:transactionId.
 * The page then locates and displays the matching record from the shared finance data.
 */
export const TransactionDetailsPage = () => {
  const { transactionId } = useParams();
  const navigate = useNavigate();
  const { transactions, loading } = useFinance();
  const transaction = transactions.find((item) => String(item.id) === String(transactionId));

  if (loading) {
    return <div className="py-16 text-center text-sm font-medium text-slate-500">Loading transaction details…</div>;
  }

  if (!transaction) {
    return (
      <div className="mx-auto max-w-xl py-12 text-center">
        <h1 className="text-xl font-black text-slate-900">Transaction not found</h1>
        <p className="mt-2 text-sm text-slate-500">The selected record may have been deleted or is no longer available.</p>
        <Link to="/transactions" className="mt-5 inline-flex rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
          Back to Transactions
        </Link>
      </div>
    );
  }

  const isIncome = transaction.type === 'income';
  const details = [
    { label: 'Category', value: transaction.category_name || 'Uncategorized', icon: Tag },
    { label: 'Date recorded', value: formatDate(transaction.transaction_date), icon: CalendarDays },
    { label: 'Payment method', value: (transaction.payment_method || 'Not specified').replaceAll('_', ' '), icon: CreditCard },
    { label: 'Recorded by', value: transaction.user_name || 'Family member', icon: UserRound },
  ];

  return (
    <section className="mx-auto max-w-3xl space-y-6 pb-20 lg:pb-12 animate-page-enter">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition hover:text-emerald-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Transactions
      </button>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className={`p-6 sm:p-8 ${isIncome ? 'bg-emerald-50' : 'bg-rose-50'}`}>
          <div className="flex items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${isIncome ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
              {isIncome ? <ArrowDownLeft className="h-6 w-6" /> : <ArrowUpRight className="h-6 w-6" />}
            </div>
            <div className="min-w-0">
              <p className={`text-xs font-extrabold uppercase tracking-wider ${isIncome ? 'text-emerald-700' : 'text-rose-700'}`}>
                {isIncome ? 'Income transaction' : 'Expense transaction'}
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900">{transaction.description}</h1>
              <p className={`mt-2 text-2xl font-black ${isIncome ? 'text-emerald-700' : 'text-rose-700'}`}>
                {isIncome ? '+' : '−'} {formatPHP(transaction.amount)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {details.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 p-5">
              <Icon className="h-5 w-5 text-slate-400" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                <p className="mt-0.5 capitalize text-sm font-bold text-slate-800">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <NotebookPen className="h-4 w-4" /> Notes
          </div>
          <p className="mt-2 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
            {transaction.notes || 'No additional notes were recorded for this transaction.'}
          </p>
        </div>
      </div>
    </section>
  );
};

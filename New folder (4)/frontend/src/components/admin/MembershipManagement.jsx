import { useState, useEffect } from 'react';
import { apiClient } from '../../services/api';
import { Users, Crown, IndianRupee, Filter, Search, Download } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

export default function MembershipManagement() {
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ plan: '', status: '' });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, summaryRes] = await Promise.all([
        apiClient.get('/admin/memberships/users', { params: filters }),
        apiClient.get('/admin/memberships/revenue')
      ]);
      setUsers(usersRes.data.data.users);
      setSummary(summaryRes.data.data);
    } catch (error) {
      console.error('Failed to fetch membership data', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-brand-600/10 grid place-items-center text-brand-500">
              <Crown size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-muted uppercase tracking-widest">Active Members</p>
              <p className="text-2xl font-black text-white italic">{summary?.summary.reduce((a, b) => a + b.count, 0) || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-green-500/10 grid place-items-center text-green-500">
              <IndianRupee size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-muted uppercase tracking-widest">Total Revenue</p>
              <p className="text-2xl font-black text-white italic">₹{summary?.totalRevenue?.toLocaleString() || 0}</p>
            </div>
          </div>
        </Card>
        {summary?.summary.map(s => (
          <Card key={s.planName} className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-white/5 grid place-items-center text-white">
                <Users size={24} />
              </div>
              <div>
                <p className="text-xs font-bold text-muted uppercase tracking-widest">{s.planName}</p>
                <p className="text-2xl font-black text-white italic">{s.count}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <input 
              type="text" 
              placeholder="Search by name or email..."
              className="w-full rounded-xl bg-white/5 border border-white/5 pl-10 pr-4 py-2 text-xs font-bold text-white uppercase focus:border-brand-600/50 outline-none"
            />
          </div>
          <select 
            value={filters.plan}
            onChange={(e) => setFilters({...filters, plan: e.target.value})}
            className="rounded-xl bg-white/5 border border-white/5 px-4 py-2 text-xs font-bold text-white uppercase outline-none"
          >
            <option value="">All Plans</option>
            <option value="silver">Silver</option>
            <option value="gold">Gold</option>
            <option value="platinum">Platinum</option>
          </select>
          <select 
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
            className="rounded-xl bg-white/5 border border-white/5 px-4 py-2 text-xs font-bold text-white uppercase outline-none"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <Button variant="secondary" size="sm" className="flex items-center gap-2">
          <Download size={14} /> EXPORT CSV
        </Button>
      </div>

      {/* Users Table */}
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 text-[10px] font-black text-muted uppercase tracking-[0.2em]">
              <tr>
                <th className="px-8 py-4">Customer</th>
                <th className="px-8 py-4">Plan</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Start Date</th>
                <th className="px-8 py-4">End Date</th>
                <th className="px-8 py-4">Payment ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-8 py-20 text-center text-muted font-bold italic uppercase tracking-widest">Loading members...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-8 py-20 text-center text-muted font-bold italic uppercase tracking-widest">No members found</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-brand-600/10 grid place-items-center text-brand-500 font-black italic">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-black text-white italic uppercase">{u.name}</div>
                          <div className="text-[10px] font-bold text-muted uppercase tracking-widest">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border ${
                        u.subscription.plan === 'platinum' ? 'border-purple-500/20 text-purple-500 bg-purple-500/5' :
                        u.subscription.plan === 'gold' ? 'border-amber-500/20 text-amber-500 bg-amber-500/5' :
                        'border-slate-500/20 text-slate-400 bg-slate-500/5'
                      }`}>
                        {u.subscription.plan}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border ${
                        u.subscription.status === 'active' ? 'border-green-500/20 text-green-500 bg-green-500/5' : 'border-rose-500/20 text-rose-500 bg-rose-500/5'
                      }`}>
                        {u.subscription.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-xs font-bold text-white italic">
                      {new Date(u.subscription.startDate).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-5 text-xs font-bold text-muted italic">
                      {u.subscription.endDate ? new Date(u.subscription.endDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-8 py-5 text-[10px] font-black text-muted uppercase tracking-tighter">
                      {u.subscription.razorpayPaymentId || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

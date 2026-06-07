import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar';
import { fetchPaymentLogs } from '../../features/payments/paymentSlice';

const statusColor = {
  success: 'text-green-600',
  failed: 'text-red-600',
  pending: 'text-amber-600',
  refunded: 'text-purple-600'
};

export default function PaymentLogsPage() {
  const dispatch = useDispatch();
  const { logs } = useSelector((state) => state.payments);

  useEffect(() => {
    dispatch(fetchPaymentLogs({ limit: 50 }));
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="mb-8 text-3xl font-bold">Payment Logs</h1>
        <div className="overflow-hidden rounded-2xl bg-white shadow dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Type</th>
                <th className="p-4">Action</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Message</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">No payment activity yet</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="border-b dark:border-slate-800">
                    <td className="p-4">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="p-4 capitalize">{log.type}</td>
                    <td className="p-4 capitalize">{log.action}</td>
                    <td className="p-4">₹{log.amount}</td>
                    <td className={`p-4 capitalize ${statusColor[log.status] || ''}`}>{log.status}</td>
                    <td className="p-4 text-slate-500">{log.message}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

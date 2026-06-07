import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from '../../components/layout/Navbar';
import { fetchInvoices } from '../../features/payments/paymentSlice';

export default function InvoicesPage() {
  const dispatch = useDispatch();
  const { invoices } = useSelector((state) => state.payments);
  const token = localStorage.getItem('accessToken');

  useEffect(() => {
    dispatch(fetchInvoices(1));
  }, [dispatch]);

  const downloadUrl = (id) => `/api/payments/invoices/${id}/download`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="mb-8 text-3xl font-bold">Invoices</h1>
        <div className="space-y-4">
          {invoices.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-slate-500 dark:bg-slate-900">No invoices yet</p>
          ) : (
            invoices.map((inv) => (
              <div key={inv._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow dark:bg-slate-900">
                <div>
                  <p className="font-mono font-semibold text-orange-600">{inv.invoiceNumber}</p>
                  <p className="text-sm text-slate-500">{new Date(inv.issuedAt).toLocaleDateString()} · {inv.type}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xl font-bold">₹{inv.total}</span>
                  <span className={`rounded-full px-3 py-1 text-xs capitalize ${inv.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-slate-100'}`}>
                    {inv.status}
                  </span>
                  <a
                    href={downloadUrl(inv._id)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-orange-600 px-4 py-2 text-sm text-white"
                    onClick={(e) => {
                      e.preventDefault();
                      fetch(downloadUrl(inv._id), { headers: { Authorization: `Bearer ${token}` } })
                        .then((r) => r.text())
                        .then((html) => {
                          const w = window.open();
                          w.document.write(html);
                          w.document.close();
                        });
                    }}
                  >
                    View / Print
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

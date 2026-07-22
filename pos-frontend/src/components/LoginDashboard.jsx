import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Check, X, LogOut } from 'lucide-react';

export default function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('pending_void');
  const [pendingVoids, setPendingVoids] = useState([]);
  const [laporan, setLaporan] = useState([]);

  const fetchPendingVoids = async () => {
    try {
      const res = await api.get('/admin/transactions');
      setPendingVoids(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLaporan = async () => {
    try {
      const res = await api.get('/admin/laporan');
      setLaporan(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const loadTabData = async () => {
      if (activeTab === 'pending_void') {
        await fetchPendingVoids();
      } else if (activeTab === 'laporan') {
        await fetchLaporan();
      }
    };

    loadTabData();
  }, [activeTab]);

  const handleApproveVoid = async (id) => {
    try {
      await api.put(`/admin/transactions/${id}/approve-void`);
      alert('Void disetujui & stok dikembalikan');
      fetchPendingVoids();
    } catch (err) {
      console.error(err);
      alert('Gagal menyetujui void');
    }
  };

  const handleRejectVoid = async (id) => {
    try {
      await api.put(`/admin/transactions/${id}/reject-void`);
      alert('Void ditolak');
      fetchPendingVoids();
    } catch (err) {
      console.error(err);
      alert('Gagal menolak void');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Admin Panel - POS</h1>
        <button
          onClick={onLogout}
          className="px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg flex items-center gap-2 cursor-pointer"
        >
          <LogOut size={18} /> Keluar
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-8 max-w-6xl w-full mx-auto">
        <div className="flex gap-4 mb-6 border-b pb-2">
          <button
            onClick={() => setActiveTab('pending_void')}
            className={`pb-2 px-4 font-semibold cursor-pointer ${activeTab === 'pending_void' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          >
            Persetujuan Void
          </button>
          <button
            onClick={() => setActiveTab('laporan')}
            className={`pb-2 px-4 font-semibold cursor-pointer ${activeTab === 'laporan' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          >
            Laporan Penjualan
          </button>
        </div>

        {/* TAB 1: PENDING VOID */}
        {activeTab === 'pending_void' && (
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold mb-4">Permintaan Void (Pending)</h2>
            {pendingVoids.length === 0 ? (
              <p className="text-gray-500">Tidak ada permintaan void.</p>
            ) : (
              <div className="space-y-4">
                {pendingVoids.map((tx) => (
                  <div key={tx.id} className="border p-4 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="font-bold">Transaksi #{tx.id}</p>
                      <p className="text-sm text-gray-600">Kasir: {tx.kasir?.name} | Channel: {tx.channel}</p>
                      <p className="text-sm font-semibold text-blue-600 mt-1">
                        Total: Rp {Number(tx.total_amount).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveVoid(tx.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Check size={16} /> Setujui
                      </button>
                      <button
                        onClick={() => handleRejectVoid(tx.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-1 cursor-pointer"
                      >
                        <X size={16} /> Tolak
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LAPORAN PENJUALAN */}
        {activeTab === 'laporan' && (
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-lg font-bold mb-4">Semua Laporan Transaksi</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="p-3">ID</th>
                    <th className="p-3">Kasir</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Channel</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Void Status</th>
                  </tr>
                </thead>
                <tbody>
                  {laporan.map((tx) => (
                    <tr key={tx.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">#{tx.id}</td>
                      <td className="p-3">{tx.kasir?.name || '-'}</td>
                      <td className="p-3">Rp {Number(tx.total_amount).toLocaleString('id-ID')}</td>
                      <td className="p-3 uppercase text-xs font-semibold">{tx.channel}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 text-xs rounded font-bold ${tx.status === 'selesai' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-gray-500">{tx.void_status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
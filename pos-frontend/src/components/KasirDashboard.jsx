import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { ShoppingCart, History, LogOut, AlertTriangle } from 'lucide-react';

export default function KasirDashboard({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(false);

  // Deklarasikan fungsi fetch sebelum dipanggil useEffect
  const fetchProducts = useCallback(async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) {
      alert('Gagal mengambil data produk: ' + err.message);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await api.get('/kasir/transactions');
      setHistory(res.data.data);
      setShowHistory(true);
    } catch (err) {
      alert('Gagal mengambil riwayat transaksi: ' + err.message);
    }
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await api.get('/products');
        setProducts(res.data);
      } catch (err) {
        alert('Gagal mengambil data produk: ' + err.message);
      }
    };

    loadProducts();
  }, []);

  const addToCart = (product) => {
    if (product.stock <= 0) return alert('Stok habis!');
    
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product_id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert('Mencapai batas stok!');
          return prevCart;
        }
        return prevCart.map((item) =>
          item.product_id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product_id: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const payload = {
        channel: 'web',
        items: cart.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
      };

      await api.post('/kasir/transactions', payload);
      alert('Transaksi Berhasil!');
      setCart([]);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || 'Transaksi Gagal');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestVoid = async (id) => {
    if (!confirm('Yakin ingin mengajukan void untuk transaksi ini?')) return;
    try {
      await api.put(`/kasir/transactions/${id}/request-void`);
      alert('Permintaan void telah dikirim ke Admin');
      fetchHistory();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengajukan void');
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Katalog Produk */}
      <div className="flex-1 flex flex-col p-6 overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Kasir POS - Halo, {user.name}</h1>
          <div className="space-x-2">
            <button
              onClick={fetchHistory}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg flex items-center gap-2 cursor-pointer"
            >
              <History size={18} /> Riwayat
            </button>
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg flex items-center gap-2 cursor-pointer"
            >
              <LogOut size={18} /> Keluar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto">
          {products.map((p) => (
            <div
              key={p.id}
              onClick={() => addToCart(p)}
              className="bg-white p-4 rounded-xl border hover:shadow-md cursor-pointer transition flex flex-col justify-between"
            >
              <div>
                <img
                  src={p.gambar_url || 'https://via.placeholder.com/150'}
                  alt={p.name}
                  className="w-full h-32 object-cover rounded-md mb-2"
                />
                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-xs text-gray-500">{p.category?.name || 'Umum'}</p>
              </div>
              <div className="mt-2 flex justify-between items-center">
                <span className="font-bold text-blue-600">
                  Rp {Number(p.price).toLocaleString('id-ID')}
                </span>
                <span className={`text-xs px-2 py-1 rounded ${p.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  Stok: {p.stock}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Keranjang Belanja */}
      <div className="w-96 bg-white border-l p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <ShoppingCart /> Keranjang
          </h2>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            {cart.map((item) => (
              <div key={item.product_id} className="flex justify-between items-center border-b pb-2">
                <div>
                  <p className="font-medium text-sm">{item.name}</p>
                  <p className="text-xs text-gray-500">
                    {item.quantity} x Rp {Number(item.price).toLocaleString('id-ID')}
                  </p>
                </div>
                <span className="font-semibold text-sm">
                  Rp {(item.quantity * item.price).toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between text-lg font-bold mb-4">
            <span>Total:</span>
            <span>Rp {totalAmount.toLocaleString('id-ID')}</span>
          </div>
          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold rounded-xl transition cursor-pointer"
          >
            {loading ? 'Memproses...' : 'Bayar Sekarang'}
          </button>
        </div>
      </div>

      {/* Modal Riwayat */}
      {showHistory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Riwayat Transaksi Saya</h2>
              <button onClick={() => setShowHistory(false)} className="text-gray-500 hover:text-black cursor-pointer">✕</button>
            </div>
            <div className="overflow-y-auto space-y-4">
              {history.map((tx) => (
                <div key={tx.id} className="border p-4 rounded-lg flex justify-between items-center">
                  <div>
                    <p className="font-semibold">ID #{tx.id} - Rp {Number(tx.total_amount).toLocaleString('id-ID')}</p>
                    <p className="text-xs text-gray-500">Status: <span className="font-bold uppercase">{tx.status}</span> | Void: {tx.void_status}</p>
                  </div>
                  {tx.status === 'selesai' && tx.void_status === 'none' && (
                    <button
                      onClick={() => handleRequestVoid(tx.id)}
                      className="px-3 py-1 bg-amber-100 text-amber-700 rounded text-sm hover:bg-amber-200 flex items-center gap-1 cursor-pointer"
                    >
                      <AlertTriangle size={14} /> Request Void
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
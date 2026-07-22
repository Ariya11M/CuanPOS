import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { 
  Check, 
  X, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit2, 
  Package, 
  Folder, 
  FileText, 
  AlertCircle, 
  Users 
} from 'lucide-react';

export default function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('pending_void');

  // States Data
  const [pendingVoids, setPendingVoids] = useState([]);
  const [laporan, setLaporan] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [kasirList, setKasirList] = useState([]);

  // States Form Kasir
  const [kasirForm, setKasirForm] = useState({ id: null, name: '', email: '', pin: '' });
  const [isEditingKasir, setIsEditingKasir] = useState(false);

  // States Form Produk
  const [productForm, setProductForm] = useState({ id: null, category_id: '', name: '', price: '', stock: '', gambar_url: '' });
  const [isEditingProduct, setIsEditingProduct] = useState(false);

  // States Form Kategori
  const [categoryForm, setCategoryForm] = useState({ id: null, name: '' });
  const [isEditingCategory, setIsEditingCategory] = useState(false);

  // --- FETCH FUNCTIONS ---
  const fetchPendingVoids = useCallback(async () => {
    try {
      const res = await api.get('/admin/transactions');
      setPendingVoids(res.data.data);
    } catch (err) {
      console.error('Gagal mengambil data void:', err);
    }
  }, []);

  const fetchKasir = useCallback(async () => {
    try {
      const res = await api.get('/admin/kasir');
      setKasirList(res.data.data);
    } catch (err) {
      console.error('Gagal mengambil data kasir:', err);
    }
  }, []);

  const fetchLaporan = useCallback(async () => {
    try {
      const res = await api.get('/admin/laporan');
      setLaporan(res.data.data);
    } catch (err) {
      console.error('Gagal mengambil laporan:', err);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) {
      console.error('Gagal mengambil produk:', err);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Gagal mengambil kategori:', err);
    }
  }, []);

  // --- EFFECTS PER TAB ---
  useEffect(() => {
    if (activeTab === 'pending_void') fetchPendingVoids();
  }, [activeTab, fetchPendingVoids]);

  useEffect(() => {
    if (activeTab === 'kasir') fetchKasir();
  }, [activeTab, fetchKasir]);

  useEffect(() => {
    if (activeTab === 'laporan') fetchLaporan();
  }, [activeTab, fetchLaporan]);

  useEffect(() => {
    if (activeTab === 'produk') {
      fetchProducts();
      fetchCategories();
    }
  }, [activeTab, fetchProducts, fetchCategories]);

  useEffect(() => {
    if (activeTab === 'kategori') fetchCategories();
  }, [activeTab, fetchCategories]);

  // --- HANDLERS VOID ---
  const handleApproveVoid = async (id) => {
    try {
      await api.put(`/admin/transactions/${id}/approve-void`);
      alert('Void disetujui & stok dikembalikan');
      fetchPendingVoids();
    } catch (err) {
      alert('Gagal menyetujui void: ' + err.message);
    }
  };

  const handleRejectVoid = async (id) => {
    try {
      await api.put(`/admin/transactions/${id}/reject-void`);
      alert('Void ditolak');
      fetchPendingVoids();
    } catch (err) {
      alert('Gagal menolak void: ' + err.message);
    }
  };

  // --- HANDLERS KASIR (CRUD) ---
  const handleSaveKasir = async (e) => {
    e.preventDefault();
    try {
      if (isEditingKasir) {
        await api.put(`/admin/kasir/${kasirForm.id}`, kasirForm);
        alert('Data kasir berhasil diperbarui!');
      } else {
        await api.post('/admin/kasir', kasirForm);
        alert('Kasir berhasil ditambahkan!');
      }
      setKasirForm({ id: null, name: '', email: '', pin: '' });
      setIsEditingKasir(false);
      fetchKasir();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data kasir');
    }
  };

  const handleEditKasir = (k) => {
    setKasirForm({ id: k.id, name: k.name, email: k.email, pin: k.pin });
    setIsEditingKasir(true);
  };

  const handleDeleteKasir = async (id) => {
    if (!confirm('Yakin ingin menghapus kasir ini?')) return;
    try {
      await api.delete(`/admin/kasir/${id}`);
      alert('Kasir berhasil dihapus');
      fetchKasir();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus kasir');
    }
  };

  // --- HANDLERS PRODUK (CRUD) ---
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (isEditingProduct) {
        await api.put(`/admin/products/${productForm.id}`, productForm);
        alert('Produk berhasil diperbarui');
      } else {
        await api.post('/admin/products', productForm);
        alert('Produk berhasil ditambahkan');
      }
      setProductForm({ id: null, category_id: '', name: '', price: '', stock: '', gambar_url: '' });
      setIsEditingProduct(false);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan produk');
    }
  };

  const handleEditProduct = (p) => {
    setProductForm({
      id: p.id,
      category_id: p.category_id,
      name: p.name,
      price: p.price,
      stock: p.stock,
      gambar_url: p.gambar_url || ''
    });
    setIsEditingProduct(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Hapus produk ini?')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      alert('Produk berhasil dihapus');
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus produk');
    }
  };

  // --- HANDLERS KATEGORI (CRUD) ---
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      if (isEditingCategory) {
        await api.put(`/admin/categories/${categoryForm.id}`, categoryForm);
        alert('Kategori berhasil diperbarui');
      } else {
        await api.post('/admin/categories', categoryForm);
        alert('Kategori berhasil ditambahkan');
      }
      setCategoryForm({ id: null, name: '' });
      setIsEditingCategory(false);
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan kategori');
    }
  };

  const handleEditCategory = (c) => {
    setCategoryForm({ id: c.id, name: c.name });
    setIsEditingCategory(true);
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Hapus kategori ini?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      alert('Kategori berhasil dihapus');
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus kategori');
    }
  };

  // Kalkulasi statistik laporan
  const totalOmzet = laporan
    .filter((tx) => tx.status === 'selesai')
    .reduce((sum, tx) => sum + Number(tx.total_amount), 0);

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

      {/* Main Container */}
      <div className="flex-1 p-8 max-w-6xl w-full mx-auto">
        {/* Navigation Tabs */}
        <div className="flex gap-4 mb-6 border-b pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('pending_void')}
            className={`pb-2 px-4 font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'pending_void' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
            }`}
          >
            <AlertCircle size={18} /> Persetujuan Void
          </button>
          <button
            onClick={() => setActiveTab('kasir')}
            className={`pb-2 px-4 font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'kasir' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
            }`}
          >
            <Users size={18} /> Kelola Kasir
          </button>
          <button
            onClick={() => setActiveTab('produk')}
            className={`pb-2 px-4 font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'produk' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
            }`}
          >
            <Package size={18} /> Kelola Produk
          </button>
          <button
            onClick={() => setActiveTab('kategori')}
            className={`pb-2 px-4 font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'kategori' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
            }`}
          >
            <Folder size={18} /> Kelola Kategori
          </button>
          <button
            onClick={() => setActiveTab('laporan')}
            className={`pb-2 px-4 font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'laporan' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'
            }`}
          >
            <FileText size={18} /> Laporan Penjualan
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

        {/* TAB 2: KELOLA KASIR */}
        {activeTab === 'kasir' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Form Tambah/Edit Kasir */}
            <div className="bg-white p-6 rounded-xl shadow-sm h-fit">
              <h2 className="text-lg font-bold mb-4">
                {isEditingKasir ? 'Edit Data Kasir' : 'Tambah Kasir Baru'}
              </h2>
              <form onSubmit={handleSaveKasir} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Nama Kasir</label>
                  <input
                    type="text"
                    placeholder="Contoh: Budi Santoso"
                    required
                    className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                    value={kasirForm.name}
                    onChange={(e) => setKasirForm({ ...kasirForm, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="budi@pos.com"
                    required
                    className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                    value={kasirForm.email}
                    onChange={(e) => setKasirForm({ ...kasirForm, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">PIN (4 Digit)</label>
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="****"
                    required
                    className="w-full border rounded-lg p-2 text-center text-xl tracking-widest outline-none focus:ring-2 focus:ring-blue-500"
                    value={kasirForm.pin}
                    onChange={(e) => setKasirForm({ ...kasirForm, pin: e.target.value })}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white font-semibold rounded-lg p-2 hover:bg-blue-700 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus size={18} /> {isEditingKasir ? 'Update Kasir' : 'Buat Akun Kasir'}
                  </button>
                  {isEditingKasir && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingKasir(false);
                        setKasirForm({ id: null, name: '', email: '', pin: '' });
                      }}
                      className="bg-gray-200 text-gray-700 rounded-lg p-2 hover:bg-gray-300 cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Tabel Daftar Kasir */}
            <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-lg font-bold mb-4">Daftar Staff Kasir</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-3">Nama</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">PIN Login</th>
                      <th className="p-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kasirList.map((k) => (
                      <tr key={k.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-semibold">{k.name}</td>
                        <td className="p-3 text-sm text-gray-600">{k.email}</td>
                        <td className="p-3 text-sm font-mono tracking-widest">{k.pin}</td>
                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleEditKasir(k)}
                              className="p-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 cursor-pointer"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteKasir(k.id)}
                              className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 cursor-pointer"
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
            </div>
          </div>
        )}

        {/* TAB 3: KELOLA PRODUK */}
        {activeTab === 'produk' && (
          <div className="space-y-6">
            {/* Form Produk */}
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-lg font-bold mb-4">{isEditingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
              <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Nama Produk"
                  required
                  className="border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                />
                <select
                  required
                  className="border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={productForm.category_id}
                  onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                >
                  <option value="">-- Pilih Kategori --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Harga (Rp)"
                  required
                  min="0"
                  className="border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                />
                <input
                  type="number"
                  placeholder="Stok"
                  required
                  min="0"
                  className="border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                />
                <input
                  type="url"
                  placeholder="URL Gambar (Opsional)"
                  className="border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={productForm.gambar_url}
                  onChange={(e) => setProductForm({ ...productForm, gambar_url: e.target.value })}
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white font-semibold rounded-lg p-2 hover:bg-blue-700 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus size={18} /> {isEditingProduct ? 'Update' : 'Simpan'}
                  </button>
                  {isEditingProduct && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingProduct(false);
                        setProductForm({ id: null, category_id: '', name: '', price: '', stock: '', gambar_url: '' });
                      }}
                      className="bg-gray-200 text-gray-700 rounded-lg p-2 hover:bg-gray-300 cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Tabel Produk */}
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-lg font-bold mb-4">Daftar Produk</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-3">Gambar</th>
                      <th className="p-3">Nama</th>
                      <th className="p-3">Kategori</th>
                      <th className="p-3">Harga</th>
                      <th className="p-3">Stok</th>
                      <th className="p-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">
                          <img
                            src={p.gambar_url || 'https://via.placeholder.com/50'}
                            alt={p.name}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                        </td>
                        <td className="p-3 font-semibold">{p.name}</td>
                        <td className="p-3 text-sm text-gray-600">{p.category?.name || '-'}</td>
                        <td className="p-3">Rp {Number(p.price).toLocaleString('id-ID')}</td>
                        <td className="p-3">{p.stock}</td>
                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleEditProduct(p)}
                              className="p-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 cursor-pointer"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 cursor-pointer"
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
            </div>
          </div>
        )}

        {/* TAB 4: KELOLA KATEGORI */}
        {activeTab === 'kategori' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Form Kategori */}
            <div className="bg-white p-6 rounded-xl shadow-sm h-fit">
              <h2 className="text-lg font-bold mb-4">{isEditingCategory ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
              <form onSubmit={handleSaveCategory} className="space-y-4">
                <input
                  type="text"
                  placeholder="Nama Kategori"
                  required
                  className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white font-semibold rounded-lg p-2 hover:bg-blue-700 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus size={18} /> {isEditingCategory ? 'Update' : 'Simpan'}
                  </button>
                  {isEditingCategory && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingCategory(false);
                        setCategoryForm({ id: null, name: '' });
                      }}
                      className="bg-gray-200 text-gray-700 rounded-lg p-2 hover:bg-gray-300 cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Tabel Kategori */}
            <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-lg font-bold mb-4">Daftar Kategori</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-3">ID</th>
                      <th className="p-3">Nama Kategori</th>
                      <th className="p-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => (
                      <tr key={c.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">#{c.id}</td>
                        <td className="p-3 font-semibold">{c.name}</td>
                        <td className="p-3 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleEditCategory(c)}
                              className="p-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 cursor-pointer"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(c.id)}
                              className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 cursor-pointer"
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
            </div>
          </div>
        )}

        {/* TAB 5: LAPORAN PENJUALAN */}
        {activeTab === 'laporan' && (
          <div className="space-y-6">
            {/* Cards Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-600">
                <p className="text-sm text-gray-500">Total Omzet (Selesai)</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  Rp {totalOmzet.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-600">
                <p className="text-sm text-gray-500">Total Transaksi</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{laporan.length}</p>
              </div>
            </div>

            {/* Table Laporan Detail */}
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-lg font-bold mb-4">Semua Transaksi</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-3">ID</th>
                      <th className="p-3">Kasir</th>
                      <th className="p-3">Detail Produk</th>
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
                        <td className="p-3 text-xs text-gray-600">
                          {tx.details?.map((d) => (
                            <div key={d.id}>
                              • {d.product?.name} x{d.quantity}
                            </div>
                          ))}
                        </td>
                        <td className="p-3 font-semibold">
                          Rp {Number(tx.total_amount).toLocaleString('id-ID')}
                        </td>
                        <td className="p-3 uppercase text-xs font-semibold">{tx.channel}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-1 text-xs rounded font-bold ${
                              tx.status === 'selesai'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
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
          </div>
        )}
      </div>
    </div>
  );
}
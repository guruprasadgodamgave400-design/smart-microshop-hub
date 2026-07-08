import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Package, AlertTriangle, ScanBarcode, Camera, BarChart3, Loader2, Trash2 } from 'lucide-react';
import { useInventoryStore } from '../../store/useInventoryStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';

const categories = ['All', 'Grocery', 'Dairy', 'Snacks', 'Beverages', 'Detergent', 'Personal Care', 'Medicine', 'Stationery', 'Other'];

const getStockStatus = (current: number, min: number) => {
  if (current === 0) return { label: 'Out of Stock', variant: 'danger' as const };
  if (current <= min * 0.5) return { label: 'Critical', variant: 'danger' as const };
  if (current <= min) return { label: 'Low Stock', variant: 'warning' as const };
  return { label: 'In Stock', variant: 'success' as const };
};

const ProductList: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();
  const { products, isLoading, loadProducts, deleteProduct } = useInventoryStore();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (store?.id) {
      loadProducts(store.id);
    }
  }, [store?.id]);

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || (p.barcode || '').includes(search);
    const matchCat = selectedCategory === 'All' || (p.categoryId || 'Other') === selectedCategory || p.name.toLowerCase().includes(selectedCategory.toLowerCase());
    return matchSearch && matchCat;
  });

  const lowStockCount = products.filter(p => p.currentStock <= p.minStock && p.isActive).length;

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this product?')) return;
    setDeletingId(id);
    try {
      await deleteProduct(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Inventory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            {products.length} products · {lowStockCount} low stock
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button size="sm" variant="outline" icon={<Camera className="h-3.5 w-3.5" />} onClick={() => navigate('/inventory/ocr')}>
            Scan Receipt
          </Button>
          <Button size="sm" variant="outline" icon={<ScanBarcode className="h-3.5 w-3.5" />} onClick={() => navigate('/inventory/scanner')}>
            Scan Barcode
          </Button>
          <Button size="sm" variant="outline" icon={<BarChart3 className="h-3.5 w-3.5" />} onClick={() => navigate('/inventory/analytics')}>
            Analytics
          </Button>
          <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => navigate('/inventory/add')}>
            Add Product
          </Button>
        </div>
      </div>

      {/* Low Stock Alert Banner */}
      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-warning/10 border border-warning/20">
          <AlertTriangle className="h-4 w-4 text-warning flex-shrink-0" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            <strong>{lowStockCount} products</strong> are running low on stock. Consider restocking soon.
          </p>
          <Button
            size="sm"
            variant="outline"
            className="ml-auto border-warning/30 text-warning"
            onClick={() => setSelectedCategory('All')}
          >
            View All
          </Button>
        </div>
      )}

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="flex-1 w-full sm:max-w-sm">
          <Input
            placeholder="Search by name or barcode..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            icon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                selectedCategory === cat
                  ? 'bg-primary border-primary text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary/30'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {isLoading && products.length === 0 && (
        <Card variant="default" padding="lg" className="flex flex-col items-center py-16">
          <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
          <p className="text-sm text-slate-400 font-medium">Loading inventory...</p>
        </Card>
      )}

      {/* Product List */}
      {!isLoading && filtered.length === 0 ? (
        <Card variant="default" padding="lg" className="flex flex-col items-center py-16 text-center">
          <Package className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-4" />
          <h3 className="text-base font-bold text-slate-600 dark:text-slate-300 mb-2">
            {products.length === 0 ? 'No products yet' : 'No products found'}
          </h3>
          <p className="text-sm text-slate-400 font-medium mb-4">
            {products.length === 0 ? 'Add your first product to start managing inventory.' : 'Try a different search or category filter.'}
          </p>
          <Button onClick={() => navigate('/inventory/add')} icon={<Plus className="h-4 w-4" />}>
            Add First Product
          </Button>
        </Card>
      ) : (
        <div className="space-y-2">
          {/* Table Header (desktop) */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wide">
            <div className="col-span-4">Product</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-2 text-right">Price</div>
            <div className="col-span-2 text-center">Stock</div>
            <div className="col-span-1 text-center">Status</div>
            <div className="col-span-1 text-center">Actions</div>
          </div>

          {filtered.map(product => {
            const status = getStockStatus(product.currentStock, product.minStock);
            const margin = product.purchasePrice && product.sellingPrice
              ? (((product.sellingPrice - product.purchasePrice) / product.sellingPrice) * 100).toFixed(0)
              : null;
            const isExpiringSoon = product.expiryDate && new Date(product.expiryDate) < new Date(Date.now() + 30 * 86400000);

            return (
              <Card
                key={product.id}
                variant="interactive"
                padding="none"
                className="overflow-hidden"
                onClick={() => navigate(`/inventory/edit/${product.id}`)}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 p-4 items-center">
                  {/* Product Name + Barcode */}
                  <div className="col-span-4 flex items-center gap-3">
                    <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex-shrink-0">
                      <Package className="h-5 w-5 text-slate-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-800 dark:text-white">{product.name}</p>
                        {isExpiringSoon && <Badge variant="warning" className="text-2xs">Expiring</Badge>}
                      </div>
                      {product.barcode && <p className="text-xs text-slate-400 font-medium">{product.barcode}</p>}
                    </div>
                  </div>

                  {/* Category */}
                  <div className="col-span-2 hidden md:block">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md">
                      {product.categoryId || 'General'}
                    </span>
                  </div>

                  {/* Price */}
                  <div className="col-span-2 text-right hidden md:block">
                    <p className="text-sm font-bold text-slate-800 dark:text-white">₹{product.sellingPrice}</p>
                    {margin !== null && <p className="text-xs text-success font-medium">{margin}% margin</p>}
                  </div>

                  {/* Stock */}
                  <div className="col-span-2 flex items-center justify-between md:justify-center gap-2">
                    <span className="md:hidden text-xs text-slate-400 font-medium">Stock:</span>
                    <div className="text-center">
                      <p className={`text-base font-black ${product.currentStock <= product.minStock ? 'text-danger' : 'text-slate-800 dark:text-white'}`}>
                        {product.currentStock}
                      </p>
                      <p className="text-2xs text-slate-400 font-medium">min: {product.minStock}</p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="col-span-1 flex justify-center">
                    <Badge variant={status.variant} pulse={status.variant === 'danger'}>{status.label}</Badge>
                  </div>

                  {/* Delete action */}
                  <div className="col-span-1 flex justify-center" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={e => handleDelete(e, product.id)}
                      disabled={deletingId === product.id}
                      className="p-2 rounded-lg text-slate-400 hover:text-danger hover:bg-danger/10 transition-all"
                      title="Delete product"
                    >
                      {deletingId === product.id
                        ? <Loader2 className="h-4 w-4 animate-spin" />
                        : <Trash2 className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProductList;

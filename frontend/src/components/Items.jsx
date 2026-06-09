import { useEffect, useState } from "react";
import api from "../api";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  X, 
  Package, 
  TrendingUp,
  Filter,
  Grid3x3,
  List,
  AlertCircle,
  CheckCircle,
  DollarSign,
  Ruler,
  Box
} from "lucide-react";

export default function Items() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("table"); // table or grid
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [formData, setFormData] = useState({
    ItemName: "",
    Specification: "",
    UnitMeasure: "",
    Quantity: 0,
    UnitPrice: 0,
    TotalQuantity: 0
  });

  const fetchItems = async () => {
    try {
      const res = await api.get("/items");
      setItems(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/items/${editingItem._id}`, formData);
      } else {
        await api.post("/items", formData);
      }
      fetchItems();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.msg || "Error saving item");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await api.delete(`/items/${id}`);
        fetchItems();
      } catch (err) {
        alert(err.response?.data?.msg || "Error deleting item");
      }
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      ItemName: item.ItemName,
      Specification: item.Specification || "",
      UnitMeasure: item.UnitMeasure || "",
      Quantity: item.Quantity,
      UnitPrice: item.UnitPrice,
      TotalQuantity: item.TotalQuantity
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({
      ItemName: "",
      Specification: "",
      UnitMeasure: "",
      Quantity: 0,
      UnitPrice: 0,
      TotalQuantity: 0
    });
  };

  const filteredItems = items.filter(item =>
    item.ItemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.Specification?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalValue = items.reduce((sum, item) => sum + (item.Quantity * item.UnitPrice), 0);
  const totalItems = items.length;
  const lowStockItems = items.filter(item => item.Quantity < 10).length;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-blue-300 bg-clip-text text-transparent">
            Inventory Management
          </h1>
          <p className="text-white/60 mt-2">Manage your products and stock levels</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="group relative bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all duration-300 transform hover:scale-105 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
          <Plus size={20} className="relative z-10" />
          <span className="relative z-10">Add New Item</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl border border-blue-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Products</p>
              <p className="text-3xl font-bold text-white mt-1">{totalItems}</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Package className="text-blue-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-2xl border border-emerald-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Inventory Value</p>
              <p className="text-3xl font-bold text-white mt-1">RWF {totalValue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-emerald-500/20 rounded-xl">
              <DollarSign className="text-emerald-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Low Stock Items</p>
              <p className="text-3xl font-bold text-white mt-1">{lowStockItems}</p>
            </div>
            <div className="p-3 bg-amber-500/20 rounded-xl">
              <AlertCircle className="text-amber-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and View Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/40" size={20} />
          <input
            type="text"
            placeholder="Search items by name or specification..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 backdrop-blur-sm text-white pl-12 pr-4 py-3 rounded-xl border border-white/10 focus:border-purple-500 focus:outline-none transition-all duration-300"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("table")}
            className={`p-3 rounded-xl transition-all duration-300 ${
              viewMode === "table" 
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white" 
                : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
          >
            <List size={20} />
          </button>
          <button
            onClick={() => setViewMode("grid")}
            className={`p-3 rounded-xl transition-all duration-300 ${
              viewMode === "grid" 
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white" 
                : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
          >
            <Grid3x3 size={20} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
          <Package className="mx-auto text-white/40 mb-4" size={48} />
          <p className="text-white/60">No items found</p>
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="mt-4 text-blue-400 hover:text-blue-300"
          >
            Add your first item
          </button>
        </div>
      ) : viewMode === "table" ? (
        // Table View
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/10">
                <tr>
                  <th className="p-4 text-white/80 font-semibold">Item Name</th>
                  <th className="p-4 text-white/80 font-semibold">Specification</th>
                  <th className="p-4 text-white/80 font-semibold">Unit</th>
                  <th className="p-4 text-white/80 font-semibold">Quantity</th>
                  <th className="p-4 text-white/80 font-semibold">Unit Price</th>
                  <th className="p-4 text-white/80 font-semibold">Total Value</th>
                  <th className="p-4 text-white/80 font-semibold">Status</th>
                  <th className="p-4 text-white/80 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item._id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                    <td className="p-4 font-medium text-white">{item.ItemName}</td>
                    <td className="p-4 text-white/60">{item.Specification || "-"}</td>
                    <td className="p-4 text-white/60">{item.UnitMeasure || "-"}</td>
                    <td className="p-4">
                      <span className={`font-semibold ${
                        item.Quantity < 10 ? 'text-amber-400' : 'text-white'
                      }`}>
                        {item.Quantity}
                      </span>
                    </td>
                    <td className="p-4 text-white/60">RWF {item.UnitPrice.toLocaleString()}</td>
                    <td className="p-4 text-emerald-400">RWF {(item.Quantity * item.UnitPrice).toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        item.Quantity === 0 ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                        item.Quantity < 10 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                        'bg-green-500/20 text-green-300 border border-green-500/30'
                      }`}>
                        {item.Quantity === 0 ? 'Out of Stock' : item.Quantity < 10 ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        // Grid View
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className="group bg-gradient-to-br from-white/5 to-transparent backdrop-blur-sm rounded-2xl border border-white/10 hover:border-purple-500/50 transition-all duration-300 hover:transform hover:scale-105 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl">
                    <Package className="text-purple-400" size={24} />
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                    item.Quantity === 0 ? 'bg-red-500/20 text-red-300' :
                    item.Quantity < 10 ? 'bg-amber-500/20 text-amber-300' :
                    'bg-green-500/20 text-green-300'
                  }`}>
                    {item.Quantity === 0 ? 'Out of Stock' : item.Quantity < 10 ? 'Low Stock' : 'In Stock'}
                  </span>
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2">{item.ItemName}</h3>
                {item.Specification && (
                  <p className="text-white/40 text-sm mb-4">{item.Specification}</p>
                )}
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white/60 text-sm">Quantity:</span>
                    <span className={`font-semibold ${
                      item.Quantity < 10 ? 'text-amber-400' : 'text-white'
                    }`}>
                      {item.Quantity} {item.UnitMeasure}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/60 text-sm">Unit Price:</span>
                    <span className="text-white">RWF {item.UnitPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-white/10">
                    <span className="text-white/60 text-sm">Total Value:</span>
                    <span className="text-emerald-400 font-semibold">
                      RWF {(item.Quantity * item.UnitPrice).toLocaleString()}
                    </span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="flex-1 py-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit size={16} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="flex-1 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 w-full max-w-md border border-white/20 shadow-2xl transform transition-all">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {editingItem ? "Edit Item" : "Add New Item"}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-white/80 text-sm mb-2">Item Name *</label>
                <input
                  type="text"
                  placeholder="Enter item name"
                  value={formData.ItemName}
                  onChange={(e) => setFormData({ ...formData, ItemName: e.target.value })}
                  className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-purple-500 focus:outline-none transition-all"
                  required
                />
              </div>
              
              <div>
                <label className="block text-white/80 text-sm mb-2">Specification</label>
                <input
                  type="text"
                  placeholder="Enter specification (optional)"
                  value={formData.Specification}
                  onChange={(e) => setFormData({ ...formData, Specification: e.target.value })}
                  className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-purple-500 focus:outline-none transition-all"
                />
              </div>
              
              <div>
                <label className="block text-white/80 text-sm mb-2">Unit Measure</label>
                <input
                  type="text"
                  placeholder="e.g., pcs, kg, m, liters"
                  value={formData.UnitMeasure}
                  onChange={(e) => setFormData({ ...formData, UnitMeasure: e.target.value })}
                  className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-purple-500 focus:outline-none transition-all"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/80 text-sm mb-2">Initial Quantity</label>
                  <input
                    type="number"
                    placeholder="Quantity"
                    value={formData.Quantity}
                    onChange={(e) => setFormData({ ...formData, Quantity: parseInt(e.target.value) || 0 })}
                    className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-purple-500 focus:outline-none transition-all"
                  />
                </div>
                
                <div>
                  <label className="block text-white/80 text-sm mb-2">Unit Price (RWF)</label>
                  <input
                    type="number"
                    placeholder="Price"
                    value={formData.UnitPrice}
                    onChange={(e) => setFormData({ ...formData, UnitPrice: parseInt(e.target.value) || 0 })}
                    className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-purple-500 focus:outline-none transition-all"
                    required
                  />
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 py-3 rounded-xl font-semibold transition-all transform hover:scale-105"
                >
                  {editingItem ? "Update Item" : "Create Item"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 bg-white/10 hover:bg-white/20 py-3 rounded-xl font-semibold transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
import { useEffect, useState } from "react";
import api from "../api";
import { 
  Search, 
  Package, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle,
  BarChart3,
  PieChart,
  ArrowUp,
  ArrowDown,
  Filter,
  Download,
  Layers
} from "lucide-react";

export default function StockSummary() {
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("itemName");
  const [sortOrder, setSortOrder] = useState("asc");
  const [filterStockStatus, setFilterStockStatus] = useState("all");

  const fetchSummary = async () => {
    try {
      const res = await api.get("/stock/summary");
      setSummary(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const getStockStatus = (quantity) => {
    if (quantity === 0) return { label: "Out of Stock", color: "bg-red-500/20 text-red-300 border-red-500/30", icon: AlertTriangle };
    if (quantity < 10) return { label: "Low Stock", color: "bg-amber-500/20 text-amber-300 border-amber-500/30", icon: AlertTriangle };
    if (quantity < 50) return { label: "Moderate", color: "bg-blue-500/20 text-blue-300 border-blue-500/30", icon: Package };
    return { label: "Adequate", color: "bg-green-500/20 text-green-300 border-green-500/30", icon: TrendingUp };
  };

  const filteredSummary = summary
    .filter(item => item.ItemName.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(item => {
      if (filterStockStatus === "all") return true;
      if (filterStockStatus === "low") return item.CurrentQuantity < 10 && item.CurrentQuantity > 0;
      if (filterStockStatus === "out") return item.CurrentQuantity === 0;
      if (filterStockStatus === "adequate") return item.CurrentQuantity >= 50;
      if (filterStockStatus === "moderate") return item.CurrentQuantity >= 10 && item.CurrentQuantity < 50;
      return true;
    })
    .sort((a, b) => {
      let aVal, bVal;
      switch(sortBy) {
        case "itemName":
          aVal = a.ItemName;
          bVal = b.ItemName;
          break;
        case "quantity":
          aVal = a.CurrentQuantity;
          bVal = b.CurrentQuantity;
          break;
        case "value":
          aVal = a.ValueInStock;
          bVal = b.ValueInStock;
          break;
        case "unitPrice":
          aVal = a.UnitPrice;
          bVal = b.UnitPrice;
          break;
        default:
          aVal = a.ItemName;
          bVal = b.ItemName;
      }
      if (sortOrder === "asc") return aVal > bVal ? 1 : -1;
      return aVal < bVal ? 1 : -1;
    });

  const totalValue = summary.reduce((sum, item) => sum + item.ValueInStock, 0);
  const totalItems = summary.reduce((sum, item) => sum + item.CurrentQuantity, 0);
  const totalProducts = summary.length;
  const lowStockCount = summary.filter(item => item.CurrentQuantity < 10 && item.CurrentQuantity > 0).length;
  const outOfStockCount = summary.filter(item => item.CurrentQuantity === 0).length;

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return null;
    return sortOrder === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-purple-300 bg-clip-text text-transparent">
          Stock Summary
        </h1>
        <p className="text-white/60 mt-2">Real-time inventory status and valuation</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl border border-blue-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Products</p>
              <p className="text-3xl font-bold text-white mt-1">{totalProducts}</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Layers className="text-blue-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-2xl border border-emerald-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Quantity</p>
              <p className="text-3xl font-bold text-white mt-1">{totalItems.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-emerald-500/20 rounded-xl">
              <Package className="text-emerald-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl border border-purple-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Value</p>
              <p className="text-3xl font-bold text-white mt-1">RWF {totalValue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <DollarSign className="text-purple-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Low Stock Items</p>
              <p className="text-3xl font-bold text-amber-400 mt-1">{lowStockCount + outOfStockCount}</p>
            </div>
            <div className="p-3 bg-amber-500/20 rounded-xl">
              <AlertTriangle className="text-amber-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/40" size={20} />
          <input
            type="text"
            placeholder="Search by item name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 backdrop-blur-sm text-white pl-12 pr-4 py-3 rounded-xl border border-white/10 focus:border-purple-500 focus:outline-none transition-all duration-300"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterStockStatus}
            onChange={(e) => setFilterStockStatus(e.target.value)}
            className="bg-white/5 text-white px-4 py-3 rounded-xl border border-white/10 focus:border-purple-500 focus:outline-none transition-all"
          >
            <option value="all">All Items</option>
            <option value="adequate">Adequate Stock (≥50)</option>
            <option value="moderate">Moderate Stock (10-49)</option>
            <option value="low">Low Stock (1-9)</option>
            <option value="out">Out of Stock (0)</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      ) : (
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/10">
                <tr>
                  <th className="p-4 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => handleSort("itemName")}>
                    <div className="flex items-center gap-2 text-white/80 font-semibold">
                      Item Name {getSortIcon("itemName")}
                    </div>
                  </th>
                  <th className="p-4 text-white/80 font-semibold">Specification</th>
                  <th className="p-4 text-white/80 font-semibold">Unit</th>
                  <th className="p-4 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => handleSort("unitPrice")}>
                    <div className="flex items-center gap-2 text-white/80 font-semibold">
                      Unit Price {getSortIcon("unitPrice")}
                    </div>
                  </th>
                  <th className="p-4 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => handleSort("quantity")}>
                    <div className="flex items-center gap-2 text-white/80 font-semibold">
                      Quantity {getSortIcon("quantity")}
                    </div>
                  </th>
                  <th className="p-4 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => handleSort("value")}>
                    <div className="flex items-center gap-2 text-white/80 font-semibold">
                      Value (RWF) {getSortIcon("value")}
                    </div>
                  </th>
                  <th className="p-4 text-white/80 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredSummary.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-white/40">
                      <Package className="mx-auto mb-2" size={48} />
                      <p>No items found matching your criteria</p>
                    </td>
                  </tr>
                ) : (
                  filteredSummary.map((item, idx) => {
                    const status = getStockStatus(item.CurrentQuantity);
                    const StatusIcon = status.icon;
                    return (
                      <tr key={idx} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                        <td className="p-4 font-medium text-white">{item.ItemName}</td>
                        <td className="p-4 text-white/60">{item.Specification || "-"}</td>
                        <td className="p-4 text-white/60">{item.UnitMeasure || "-"}</td>
                        <td className="p-4 text-white/80">RWF {item.UnitPrice.toLocaleString()}</td>
                        <td className="p-4">
                          <span className={`font-bold ${item.CurrentQuantity < 10 ? 'text-amber-400' : 'text-white'}`}>
                            {item.CurrentQuantity}
                          </span>
                        </td>
                        <td className="p-4 text-emerald-400 font-semibold">RWF {item.ValueInStock.toLocaleString()}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                            <StatusIcon size={12} />
                            {status.label}
                          </span>
                        </td>
                       </tr>
                    );
                  })
                )}
              </tbody>
             </table>
          </div>
        </div>
      )}
    </div>
  );
}
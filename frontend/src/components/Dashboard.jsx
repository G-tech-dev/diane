import { useEffect, useState } from "react";
import api from "../api";
import {
  Package,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Users,
  Activity
} from "lucide-react";

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [sales, setSales] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [itemsRes, salesRes, summaryRes] = await Promise.all([
        api.get("/items"),
        api.get("/sales"),
        api.get("/stock/summary"),
      ]);
      setItems(itemsRes.data);
      setSales(salesRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalItems = items.length;
  const totalStockValue = items.reduce((sum, item) => sum + (item.Quantity * item.UnitPrice), 0);
  const totalSales = sales.length;
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.TotalPrice, 0);
  const lowStockItems = summary.filter(item => item.CurrentQuantity < 10);
  
  // Calculate trends (mock data - replace with actual comparison)
  const revenueTrend = +12.5;
  const salesTrend = +8.3;

  const statsCards = [
    {
      title: "Total Products",
      value: totalItems,
      icon: Package,
      color: "from-blue-500 to-cyan-500",
      iconColor: "text-blue-400",
      trend: +5.2,
      subtitle: "Active items"
    },
    {
      title: "Total Sales",
      value: totalSales,
      icon: ShoppingCart,
      color: "from-emerald-500 to-teal-500",
      iconColor: "text-emerald-400",
      trend: salesTrend,
      subtitle: "Transactions"
    },
    {
      title: "Total Revenue",
      value: `RWF ${totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "from-amber-500 to-orange-500",
      iconColor: "text-amber-400",
      trend: revenueTrend,
      subtitle: "This month"
    },
    {
      title: "Stock Value",
      value: `RWF ${totalStockValue.toLocaleString()}`,
      icon: TrendingUp,
      color: "from-blue-500 to-pink-500",
      iconColor: "text-blue-400",
      trend: -2.1,
      subtitle: "Inventory worth"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-blue-300 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-white/60 mt-2">Welcome back! Here's your business overview</p>
        </div>
        <div className="flex items-center gap-2 text-white/60 text-sm">
          <Calendar size={16} />
          <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statsCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <div
                  key={index}
                  className="relative group overflow-hidden rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                  <div className="relative p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-white/10 ${card.iconColor}`}>
                        <Icon size={24} />
                      </div>
                      <div className={`flex items-center gap-1 text-sm ${card.trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {card.trend >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                        <span>{Math.abs(card.trend)}%</span>
                      </div>
                    </div>
                    <h3 className="text-white/60 text-sm font-medium">{card.title}</h3>
                    <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
                    <p className="text-white/40 text-xs mt-2">{card.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Low Stock Alert */}
          {lowStockItems.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20 backdrop-blur-sm overflow-hidden">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-red-500/20 rounded-xl">
                    <AlertTriangle className="text-red-400" size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-red-300">Low Stock Alert</h2>
                    <p className="text-white/60 text-sm">{lowStockItems.length} items need attention</p>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="p-3 text-white/60 font-medium">Item Name</th>
                        <th className="p-3 text-white/60 font-medium">Specification</th>
                        <th className="p-3 text-white/60 font-medium">Current Stock</th>
                        <th className="p-3 text-white/60 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lowStockItems.map((item, index) => (
                        <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-3 text-white">{item.ItemName}</td>
                          <td className="p-3 text-white/60">{item.Specification || "-"}</td>
                          <td className="p-3">
                            <span className="font-bold text-white">{item.CurrentQuantity}</span>
                            <span className="text-white/40 text-xs ml-1">units</span>
                          </td>
                          <td className="p-3">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                              item.CurrentQuantity === 0 
                                ? 'bg-red-500/20 text-red-300 border border-red-500/30' 
                                : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                            }`}>
                              {item.CurrentQuantity === 0 ? "Out of Stock" : "Low Stock"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Recent Sales & Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Sales */}
            <div className="rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 overflow-hidden">
              <div className="p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/20 rounded-xl">
                      <ShoppingCart className="text-emerald-400" size={20} />
                    </div>
                    <h2 className="text-xl font-bold text-white">Recent Sales</h2>
                  </div>
                  <button className="text-white/60 hover:text-white text-sm transition-colors">
                    View All →
                  </button>
                </div>
              </div>
              <div className="divide-y divide-white/10">
                {sales.slice(0, 5).map((sale) => (
                  <div key={sale._id} className="p-4 hover:bg-white/5 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-white">{sale.CustomerName}</p>
                        <p className="text-sm text-white/40">{new Date(sale.SaleDate).toLocaleDateString()}</p>
                      </div>
                      <p className="text-lg font-bold text-emerald-400">
                        RWF {sale.TotalPrice.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
                {sales.length === 0 && (
                  <div className="p-8 text-center text-white/40">
                    No sales recorded yet
                  </div>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 overflow-hidden">
              <div className="p-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/20 rounded-xl">
                    <Activity className="text-blue-400" size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-white">Quick Stats</h2>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Average Sale Value</span>
                  <span className="text-white font-bold">
                    RWF {totalSales > 0 ? (totalRevenue / totalSales).toLocaleString() : 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Items per Sale (Avg)</span>
                  <span className="text-white font-bold">
                    {sales.length > 0 ? (sales.reduce((sum, sale) => sum + (sale.items?.length || 0), 0) / sales.length).toFixed(1) : 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Total Customers</span>
                  <span className="text-white font-bold">
                    {new Set(sales.map(sale => sale.CustomerName)).size}
                  </span>
                </div>
                <div className="h-px bg-white/10 my-2"></div>
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Inventory Turnover</span>
                  <span className="text-white font-bold">--</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
import { useEffect, useState } from "react";
import api from "../api";
import { 
  Plus, 
  Trash2, 
  ShoppingCart, 
  X, 
  Minus, 
  Plus as PlusIcon,
  User,
  Package,
  DollarSign,
  Calendar,
  Receipt,
  CheckCircle,
  AlertCircle,
  Printer,
  Download
} from "lucide-react";

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedItem, setSelectedItem] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [saleSuccess, setSaleSuccess] = useState(false);

  const fetchData = async () => {
    try {
      const [salesRes, itemsRes] = await Promise.all([
        api.get("/sales"),
        api.get("/items")
      ]);
      setSales(salesRes.data);
      setItems(itemsRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addToCart = () => {
    if (!selectedItem || quantity <= 0) return;
    
    const item = items.find(i => i._id === selectedItem);
    if (!item) return;
    
    if (quantity > item.Quantity) {
      alert(`Insufficient stock! Available: ${item.Quantity}`);
      return;
    }
    
    const existingItem = cart.find(c => c.item_id === selectedItem);
    if (existingItem) {
      if (existingItem.QuantitySold + quantity > item.Quantity) {
        alert(`Insufficient stock! Available: ${item.Quantity}`);
        return;
      }
      setCart(cart.map(c => 
        c.item_id === selectedItem 
          ? { ...c, QuantitySold: c.QuantitySold + quantity, SubTotalPrice: (c.QuantitySold + quantity) * item.UnitPrice }
          : c
      ));
    } else {
      setCart([...cart, {
        item_id: item._id,
        ItemName: item.ItemName,
        QuantitySold: quantity,
        UnitPrice: item.UnitPrice,
        SubTotalPrice: quantity * item.UnitPrice
      }]);
    }
    
    setSelectedItem("");
    setQuantity(1);
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return;
    const item = cart[index];
    const originalItem = items.find(i => i._id === item.item_id);
    if (newQuantity > originalItem.Quantity) {
      alert(`Insufficient stock! Available: ${originalItem.Quantity}`);
      return;
    }
    const newCart = [...cart];
    newCart[index].QuantitySold = newQuantity;
    newCart[index].SubTotalPrice = newQuantity * newCart[index].UnitPrice;
    setCart(newCart);
  };

  const handleSubmitSale = async () => {
    if (!customerName.trim()) {
      alert("Please enter customer name");
      return;
    }
    if (cart.length === 0) {
      alert("Please add items to the sale");
      return;
    }
    
    try {
      await api.post("/sales", {
        CustomerName: customerName,
        CustomerPhone: customerPhone,
        PaymentMethod: paymentMethod,
        items: cart.map(item => ({
          item_id: item.item_id,
          QuantitySold: item.QuantitySold
        }))
      });
      
      setSaleSuccess(true);
      setTimeout(() => {
        setShowModal(false);
        setCart([]);
        setCustomerName("");
        setCustomerPhone("");
        setPaymentMethod("cash");
        setSaleSuccess(false);
        fetchData();
      }, 1500);
    } catch (err) {
      alert(err.response?.data?.msg || "Error processing sale");
    }
  };

  const viewSaleDetails = async (saleId) => {
    try {
      const res = await api.get(`/sales/${saleId}`);
      setSelectedSale(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.SubTotalPrice, 0);
  const todaySales = sales.filter(sale => new Date(sale.SaleDate).toDateString() === new Date().toDateString());
  const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.TotalPrice, 0);

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-emerald-300 bg-clip-text text-transparent">
            Sales Management
          </h1>
          <p className="text-white/60 mt-2">Record and manage sales transactions</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="group relative bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 px-6 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all duration-300 transform hover:scale-105 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
          <Plus size={20} className="relative z-10" />
          <span className="relative z-10">New Sale</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-2xl border border-emerald-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Today's Sales</p>
              <p className="text-3xl font-bold text-white mt-1">{todaySales.length}</p>
            </div>
            <div className="p-3 bg-emerald-500/20 rounded-xl">
              <ShoppingCart className="text-emerald-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl border border-blue-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Today's Revenue</p>
              <p className="text-3xl font-bold text-white mt-1">RWF {todayRevenue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <DollarSign className="text-blue-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl border border-purple-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Sales</p>
              <p className="text-3xl font-bold text-white mt-1">{sales.length}</p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <Receipt className="text-purple-400" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-500/20 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-sm">Total Revenue</p>
              <p className="text-3xl font-bold text-white mt-1">RWF {sales.reduce((sum, sale) => sum + sale.TotalPrice, 0).toLocaleString()}</p>
            </div>
            <div className="p-3 bg-amber-500/20 rounded-xl">
              <TrendingUp className="text-amber-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Sales Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
        </div>
      ) : (
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/10">
                <tr>
                  <th className="p-4 text-white/80 font-semibold">Invoice #</th>
                  <th className="p-4 text-white/80 font-semibold">Date & Time</th>
                  <th className="p-4 text-white/80 font-semibold">Customer</th>
                  <th className="p-4 text-white/80 font-semibold">Items</th>
                  <th className="p-4 text-white/80 font-semibold">Total (RWF)</th>
                  <th className="p-4 text-white/80 font-semibold">Status</th>
                  <th className="p-4 text-white/80 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale, index) => (
                  <tr key={sale._id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                    <td className="p-4 font-mono text-sm text-white">#{(index + 1).toString().padStart(4, '0')}</td>
                    <td className="p-4 text-white/80">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-white/40" />
                        <span className="text-sm">{new Date(sale.SaleDate).toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-white/40" />
                        <span className="font-medium text-white">{sale.CustomerName}</span>
                      </div>
                    </td>
                    <td className="p-4 text-white/80">{sale.items?.length || 0} items</td>
                    <td className="p-4">
                      <span className="text-emerald-400 font-semibold">
                        RWF {sale.TotalPrice.toLocaleString()}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-300 border border-green-500/30">
                        <CheckCircle size={12} className="mr-1" />
                        Completed
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => viewSaleDetails(sale._id)}
                        className="px-4 py-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors text-sm font-medium"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sale Details Modal */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-white/20 shadow-2xl">
            <div className="sticky top-0 bg-gradient-to-r from-slate-800 to-slate-900 p-6 border-b border-white/10 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/20 rounded-xl">
                  <Receipt className="text-emerald-400" size={24} />
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                  Sale Details
                </h2>
              </div>
              <button
                onClick={() => setSelectedSale(null)}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Invoice Header */}
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-white/40 text-sm">Invoice Number</p>
                    <p className="text-white font-mono text-lg">#INV-{selectedSale.sale._id.slice(-6)}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-sm">Date</p>
                    <p className="text-white">{new Date(selectedSale.sale.SaleDate).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-sm">Customer Name</p>
                    <p className="text-white font-semibold">{selectedSale.sale.CustomerName}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-sm">Recorded By</p>
                    <p className="text-white">{selectedSale.sale.user_id?.UserName || "System"}</p>
                  </div>
                </div>
              </div>
              
              {/* Items Table */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Items Sold</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-white/10 rounded-lg">
                      <tr>
                        <th className="p-3 text-white/80">Item</th>
                        <th className="p-3 text-white/80">Quantity</th>
                        <th className="p-3 text-white/80">Unit Price</th>
                        <th className="p-3 text-white/80">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSale.details.map((detail, idx) => (
                        <tr key={idx} className="border-b border-white/10">
                          <td className="p-3 text-white">{detail.ItemName}</td>
                          <td className="p-3 text-white/80">{detail.QuantitySold}</td>
                          <td className="p-3 text-white/80">RWF {detail.UnitPriceAtSale.toLocaleString()}</td>
                          <td className="p-3 text-emerald-400">RWF {detail.SubTotalPrice.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-white/5">
                      <tr>
                        <td colSpan="3" className="p-3 text-right font-bold text-white">Total:</td>
                        <td className="p-3 text-xl font-bold text-emerald-400">
                          RWF {selectedSale.sale.TotalPrice.toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setSelectedSale(null)}
                  className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Sale Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn overflow-y-auto">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto border border-white/20 shadow-2xl">
            {saleSuccess ? (
              <div className="flex flex-col items-center justify-center p-12 min-h-[400px]">
                <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="text-emerald-400" size={48} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Sale Completed!</h2>
                <p className="text-white/60">Transaction has been recorded successfully</p>
              </div>
            ) : (
              <>
                <div className="sticky top-0 bg-gradient-to-r from-slate-800 to-slate-900 p-6 border-b border-white/10 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/20 rounded-xl">
                      <ShoppingCart className="text-emerald-400" size={24} />
                    </div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                      New Sale Transaction
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setCart([]);
                      setCustomerName("");
                      setCustomerPhone("");
                    }}
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
                
                <div className="p-6 space-y-6">
                  {/* Customer Information */}
                  <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <User size={20} className="text-emerald-400" />
                      Customer Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-white/80 text-sm mb-2">Customer Name *</label>
                        <input
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-emerald-500 focus:outline-none transition-all"
                          placeholder="Enter customer name"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-white/80 text-sm mb-2">Phone Number (Optional)</label>
                        <input
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-emerald-500 focus:outline-none transition-all"
                          placeholder="Enter phone number"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Add Items */}
                  <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Package size={20} className="text-emerald-400" />
                      Add Items to Cart
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-white/80 text-sm mb-2">Select Item</label>
                        <select
                          value={selectedItem}
                          onChange={(e) => setSelectedItem(e.target.value)}
                          className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-emerald-500 focus:outline-none transition-all"
                        >
                          <option value="">Choose an item...</option>
                          {items.filter(i => i.Quantity > 0).map(item => (
                            <option key={item._id} value={item._id}>
                              {item.ItemName} - RWF {item.UnitPrice.toLocaleString()} (Stock: {item.Quantity})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-white/80 text-sm mb-2">Quantity</label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            value={quantity}
                            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                            min="1"
                            className="flex-1 bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-emerald-500 focus:outline-none transition-all"
                          />
                          <button
                            onClick={addToCart}
                            className="px-6 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-xl transition-all"
                          >
                            <PlusIcon size={20} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Shopping Cart */}
                  <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <ShoppingCart size={20} className="text-emerald-400" />
                      Shopping Cart
                    </h3>
                    {cart.length === 0 ? (
                      <div className="text-center py-8 text-white/40">
                        <ShoppingCart className="mx-auto mb-2" size={48} />
                        <p>Cart is empty. Add some items to continue</p>
                      </div>
                    ) : (
                      <>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead className="bg-white/10">
                              <tr>
                                <th className="p-3 text-white/80">Item</th>
                                <th className="p-3 text-white/80">Quantity</th>
                                <th className="p-3 text-white/80">Unit Price</th>
                                <th className="p-3 text-white/80">Subtotal</th>
                                <th className="p-3 text-white/80">Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {cart.map((item, idx) => (
                                <tr key={idx} className="border-b border-white/10">
                                  <td className="p-3 text-white">{item.ItemName}</td>
                                  <td className="p-3">
                                    <div className="flex items-center gap-2">
                                      <button
                                        onClick={() => updateQuantity(idx, item.QuantitySold - 1)}
                                        className="p-1 bg-white/10 rounded hover:bg-white/20 transition-colors"
                                      >
                                        <Minus size={14} />
                                      </button>
                                      <span className="text-white w-12 text-center">{item.QuantitySold}</span>
                                      <button
                                        onClick={() => updateQuantity(idx, item.QuantitySold + 1)}
                                        className="p-1 bg-white/10 rounded hover:bg-white/20 transition-colors"
                                      >
                                        <PlusIcon size={14} />
                                      </button>
                                    </div>
                                  </td>
                                  <td className="p-3 text-white/80">RWF {item.UnitPrice.toLocaleString()}</td>
                                  <td className="p-3 text-emerald-400">RWF {item.SubTotalPrice.toLocaleString()}</td>
                                  <td className="p-3">
                                    <button onClick={() => removeFromCart(idx)} className="text-red-400 hover:text-red-300">
                                      <Trash2 size={18} />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot className="bg-white/5">
                              <tr>
                                <td colSpan="3" className="p-3 text-right font-bold text-white text-lg">Total:</td>
                                <td className="p-3 text-2xl font-bold text-emerald-400">RWF {totalAmount.toLocaleString()}</td>
                                <td></td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </>
                    )}
                  </div>
                  
                  {/* Payment Method */}
                  <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <h3 className="text-lg font-semibold text-white mb-4">Payment Method</h3>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          value="cash"
                          checked={paymentMethod === "cash"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-emerald-500"
                        />
                        <span className="text-white">Cash</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          value="card"
                          checked={paymentMethod === "card"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-emerald-500"
                        />
                        <span className="text-white">Card</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          value="mobile"
                          checked={paymentMethod === "mobile"}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 text-emerald-500"
                        />
                        <span className="text-white">Mobile Money</span>
                      </label>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={handleSubmitSale}
                      disabled={cart.length === 0 || !customerName}
                      className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      Complete Sale
                    </button>
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setCart([]);
                        setCustomerName("");
                        setCustomerPhone("");
                      }}
                      className="flex-1 bg-white/10 hover:bg-white/20 py-3 rounded-xl font-semibold transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Add missing import for TrendingUp
import { TrendingUp } from "lucide-react";
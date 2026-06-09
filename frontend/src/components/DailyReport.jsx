import { useState, useRef } from "react";
import api from "../api";
import { Search, Printer, Calendar, Download, TrendingUp, ShoppingCart, DollarSign, FileText, Clock, Package, AlertCircle, Sparkles } from "lucide-react";

export default function DailyReport() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const reportRef = useRef(null);

  const generateReport = async () => {
    setLoading(true);
    setAnimateIn(false);
    try {
      const res = await api.get(`/reports/daily/${selectedDate}`);
      setReport(res.data);
      setTimeout(() => setAnimateIn(true), 100);
    } catch (err) {
      console.log(err);
      alert("Error generating report");
    } finally {
      setLoading(false);
    }
  };

  const printReport = () => {
    if (!reportRef.current) return;
    
    const reportContent = reportRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Daily Sales Report - ${new Date(report.reportDate).toLocaleDateString()}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Arial', 'Helvetica', sans-serif; padding: 40px; background: white; color: black; }
            .report-container { max-width: 1200px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #1e3a8a; }
            .company-name { font-size: 28px; font-weight: bold; color: #1e3a8a; }
            .company-details { color: #666; margin-top: 5px; }
            .report-title { font-size: 22px; font-weight: bold; margin-top: 20px; margin-bottom: 10px; color: #1e3a8a; }
            .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); padding: 20px; border-radius: 12px; text-align: center; border: 1px solid #d1d5db; }
            .stat-label { color: #4b5563; font-size: 14px; margin-bottom: 10px; font-weight: 600; }
            .stat-value { font-size: 28px; font-weight: bold; color: #1e3a8a; }
            .stat-value.total { color: #059669; }
            .section-title { font-size: 18px; font-weight: bold; margin: 20px 0 15px 0; padding-bottom: 8px; border-bottom: 2px solid #1e3a8a; color: #1e3a8a; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { background: #f3f4f6; padding: 12px; text-align: left; font-weight: bold; border: 1px solid #e5e7eb; color: #374151; }
            td { padding: 10px; border: 1px solid #e5e7eb; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #d1d5db; text-align: center; color: #6b7280; font-size: 12px; }
            @media print { body { padding: 20px; } .stat-card { break-inside: avoid; } table { break-inside: avoid; } }
          </style>
        </head>
        <body>
          <div class="report-container">${reportContent}</div>
          <script>window.onload = () => { window.print(); window.onafterprint = () => window.close(); };<\/script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
  };

  const exportToCSV = () => {
    if (!report || !report.soldItems.length) return;
    
    const headers = ['Item Name', 'Specification', 'Unit Measure', 'Unit Price (RWF)', 'Quantity Sold', 'Subtotal (RWF)'];
    const rows = report.soldItems.map(item => [
      item.ItemName, item.Specification || '-', item.UnitMeasure || '-',
      item.UnitPrice, item.QuantitySold, item.SubTotalPrice
    ]);
    rows.push(['', '', '', '', 'Total:', report.totalAmount]);
    
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `sales_report_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-amber-300 bg-clip-text text-transparent">
          Daily Sales Report
        </h1>
        <p className="text-white/60 mt-2">Generate and analyze daily sales performance</p>
      </div>

      {/* Control Panel - Glass morphism style */}
      <div className="bg-gradient-to-br from-white/5 to-transparent backdrop-blur-sm rounded-2xl border border-white/10 p-6">
        <div className="flex flex-col lg:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-white/80 text-sm mb-2 flex items-center gap-2">
              <Calendar size={18} className="text-amber-400" />
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-amber-500 focus:outline-none transition-all"
            />
          </div>
          <button
            onClick={generateReport}
            disabled={loading}
            className="group relative bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-8 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Loading...
              </>
            ) : (
              <>
                <Search size={20} className="relative z-10" />
                <span className="relative z-10">Generate Report</span>
              </>
            )}
          </button>
          {report && (
            <>
              <button
                onClick={printReport}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 rounded-xl flex items-center gap-2 font-semibold transition-all transform hover:scale-105"
              >
                <Printer size={20} /> Print
              </button>
              <button
                onClick={exportToCSV}
                className="px-6 py-3 bg-amber-600 hover:bg-amber-700 rounded-xl flex items-center gap-2 font-semibold transition-all transform hover:scale-105"
              >
                <Download size={20} /> Export CSV
              </button>
            </>
          )}
        </div>
      </div>

      {/* Report Content */}
      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-500 mx-auto mb-4"></div>
            <p className="text-white/60">Generating your report...</p>
          </div>
        </div>
      ) : report && (
        <div className={`transition-all duration-500 transform ${animateIn ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
          <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
            {/* Report Header */}
            <div ref={reportRef}>
              <div className="p-8 border-b border-white/10">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl mb-4">
                    <FileText className="text-amber-400" size={32} />
                  </div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                    DAB Enterprise LTD
                  </h2>
                  <p className="text-white/60 mt-1">Building Tools and Construction Materials</p>
                  <p className="text-white/40 text-sm">Kigali City, Rwanda</p>
                  
                  <div className="mt-6">
                    <h3 className="text-2xl font-bold text-white">Daily Sales Report</h3>
                    <p className="text-white/60 mt-2 flex items-center justify-center gap-2">
                      <Calendar size={16} />
                      {new Date(report.reportDate).toLocaleDateString('en-GB', {
                        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-8">
                <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-xl p-6 border border-blue-500/20 hover:border-blue-500/40 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <ShoppingCart className="text-blue-400" size={24} />
                    <TrendingUp size={20} className="text-green-400" />
                  </div>
                  <p className="text-white/60 text-sm">Total Sales</p>
                  <p className="text-3xl font-bold text-white mt-1">{report.totalSales}</p>
                  <p className="text-white/40 text-xs mt-2">Transactions today</p>
                </div>
                
                <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-xl p-6 border border-emerald-500/20 hover:border-emerald-500/40 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <DollarSign className="text-emerald-400" size={24} />
                  </div>
                  <p className="text-white/60 text-sm">Total Revenue</p>
                  <p className="text-3xl font-bold text-emerald-400 mt-1">RWF {report.totalAmount.toLocaleString()}</p>
                  <p className="text-white/40 text-xs mt-2">Gross income</p>
                </div>
                
                <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl p-6 border border-purple-500/20 hover:border-purple-500/40 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <Package className="text-purple-400" size={24} />
                  </div>
                  <p className="text-white/60 text-sm">Items Sold</p>
                  <p className="text-3xl font-bold text-white mt-1">
                    {report.soldItems?.reduce((sum, item) => sum + item.QuantitySold, 0) || 0}
                  </p>
                  <p className="text-white/40 text-xs mt-2">Total units</p>
                </div>
                
                <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-xl p-6 border border-amber-500/20 hover:border-amber-500/40 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <TrendingUp className="text-amber-400" size={24} />
                  </div>
                  <p className="text-white/60 text-sm">Avg. Sale Value</p>
                  <p className="text-3xl font-bold text-white mt-1">
                    RWF {(report.totalAmount / report.totalSales || 0).toLocaleString()}
                  </p>
                  <p className="text-white/40 text-xs mt-2">Per transaction</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="p-8 pt-0">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Package size={20} className="text-amber-400" />
                    Sold Items Details
                  </h3>
                  <div className="flex items-center gap-2 text-white/40 text-sm">
                    <Clock size={14} />
                    {new Date().toLocaleTimeString()}
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-white/10 rounded-lg">
                      <tr>
                        <th className="p-4 text-white/80 font-semibold">Item Name</th>
                        <th className="p-4 text-white/80 font-semibold">Specification</th>
                        <th className="p-4 text-white/80 font-semibold">Unit</th>
                        <th className="p-4 text-white/80 font-semibold">Unit Price</th>
                        <th className="p-4 text-white/80 font-semibold">Quantity</th>
                        <th className="p-4 text-white/80 font-semibold">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.soldItems.length > 0 ? (
                        report.soldItems.map((item, idx) => (
                          <tr key={idx} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                            <td className="p-4 font-medium text-white">{item.ItemName}</td>
                            <td className="p-4 text-white/60">{item.Specification || "-"}</td>
                            <td className="p-4 text-white/60">{item.UnitMeasure || "-"}</td>
                            <td className="p-4 text-white/80">RWF {item.UnitPrice.toLocaleString()}</td>
                            <td className="p-4">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-sm">
                                {item.QuantitySold} units
                              </span>
                            </td>
                            <td className="p-4 text-emerald-400 font-semibold">RWF {item.SubTotalPrice.toLocaleString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="p-8 text-center text-white/40">
                            <AlertCircle className="mx-auto mb-2" size={48} />
                            <p>No sales recorded for this date</p>
                            <p className="text-sm mt-1">Try selecting a different date</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                    {report.soldItems.length > 0 && (
                      <tfoot className="bg-white/5">
                        <tr>
                          <td colSpan="5" className="p-4 text-right">
                            <span className="text-lg font-bold text-white">Grand Total:</span>
                          </td>
                          <td className="p-4">
                            <span className="text-2xl font-bold text-emerald-400">
                              RWF {report.totalAmount.toLocaleString()}
                            </span>
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-white/10">
                  <div className="flex justify-between items-center text-white/40 text-sm">
                    <div className="flex items-center gap-2">
                      <Sparkles size={14} />
                      <span>Report ID: SRMS-{new Date().getTime()}</span>
                    </div>
                    <div>
                      <p>Generated on: {new Date().toLocaleString()}</p>
                    </div>
                  </div>
                  <p className="text-white/30 text-xs text-center mt-4">
                    This is a computer-generated report and does not require a physical signature.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
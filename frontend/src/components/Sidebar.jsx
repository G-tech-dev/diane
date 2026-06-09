import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Sidebar({ active, setActive, isCollapsed, setIsCollapsed }) {
  const navigate = useNavigate();
  const [hoveredItem, setHoveredItem] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, color: "text-blue-400" },
    { id: "items", label: "Items", icon: Package, color: "text-emerald-400" },
    { id: "sales", label: "Sales", icon: ShoppingCart, color: "text-amber-400" },
    { id: "summary", label: "Sales Details", icon: BarChart3, color: "text-purple-400" },
    { id: "reports", label: "Daily Reports", icon: FileText, color: "text-rose-400" },
  ];

  return (
    <>
      {/* Mobile overlay */}
      <div className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-20 lg:hidden transition-all duration-300 ${!isCollapsed ? 'opacity-100 visible' : 'opacity-0 invisible'}`} onClick={() => setIsCollapsed(true)} />
      
      <aside className={`
        fixed lg:relative z-30 h-screen transition-all duration-300 ease-in-out
        bg-gradient-to-b from-slate-900/95 via-purple-900/95 to-slate-900/95 
        backdrop-blur-xl border-r border-white/10 shadow-2xl
        ${isCollapsed ? 'w-20' : 'w-72'}
      `}>
        {/* Header */}
        <div className="relative p-6 border-b border-white/10">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl blur-lg opacity-50"></div>
              <ShoppingCart className="relative text-white" size={isCollapsed ? 28 : 32} />
            </div>
            <div className={`transition-all duration-300 ${isCollapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'}`}>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                SRMS
              </h1>
              <p className="text-xs text-white/60">Sales Records Management</p>
            </div>
          </div>
          
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute -right-3 top-8 bg-purple-600 rounded-full p-1 shadow-lg hover:bg-purple-500 transition-all duration-200 hover:scale-110"
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
                className={`
                  relative w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                  ${isCollapsed ? 'justify-center' : ''}
                  ${isActive 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg shadow-purple-500/30 text-white' 
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                  }
                `}
              >
                <Icon size={22} className={`${item.color} ${isActive ? 'text-white' : ''}`} />
                <span className={`transition-all duration-300 ${isCollapsed ? 'opacity-0 w-0 absolute' : 'opacity-100 w-auto'}`}>
                  {item.label}
                </span>
                
                {isCollapsed && hoveredItem === item.id && (
                  <div className="fixed left-20 ml-2 px-3 py-2 bg-slate-800 rounded-lg shadow-xl text-sm whitespace-nowrap z-50 border border-white/10 animate-fadeIn">
                    {item.label}
                  </div>
                )}
                
                {isActive && !isCollapsed && (
                  <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className={`
              w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
              text-red-400 hover:text-red-300 hover:bg-red-500/10
              ${isCollapsed ? 'justify-center' : ''}
            `}
          >
            <LogOut size={22} />
            <span className={`transition-all duration-300 ${isCollapsed ? 'opacity-0 w-0 absolute' : 'opacity-100 w-auto'}`}>
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
import React, { useState } from 'react';
import { 
  LayoutDashboard, ShoppingBag, Truck, Settings, Menu, X, MessageSquare, 
  Database, Users, Globe, BarChart3, Wallet, FileText, ChevronDown, 
  Search, Bell, LogOut, PackageCheck
} from 'lucide-react';
import SalesOrderForm from './components/SalesOrderForm';
import Dashboard from './components/Dashboard';
import { Customer, Product } from './types';
import { chatWithERP } from './services/geminiService';

// --- LUXURY SNEAKER DOMAIN DATA ---
const MOCK_CUSTOMERS: Customer[] = [
  { id: 'CUST-001', name: 'Solebox Berlin', creditLimit: 150000, currency: 'EUR', paymentTerms: 'Net 30' },
  { id: 'CUST-002', name: 'Atmos Tokyo', creditLimit: 500000, currency: 'JPY', paymentTerms: 'Net 45' },
  { id: 'CUST-003', name: 'Foot Locker US', creditLimit: 1000000, currency: 'USD', paymentTerms: 'Net 60' },
  { id: 'CUST-004', name: 'Sneaker Head Jakarta', creditLimit: 75000, currency: 'IDR', paymentTerms: 'Net 15' },
];

const MOCK_PRODUCTS: Product[] = [
  { sku: 'NIKE-AJ1-HI-CHI', name: 'Nike Air Jordan 1 High OG "Chicago"', category: 'Footwear', unitPrice: 1800, costPrice: 950, stock: 120, location: 'WH-A-01' },
  { sku: 'NIKE-DUNK-PAN', name: 'Nike Dunk Low "Panda"', category: 'Footwear', unitPrice: 240, costPrice: 110, stock: 450, location: 'WH-A-03' },
  { sku: 'ADID-YZY-350', name: 'Adidas Yeezy Boost 350 V2 "Onyx"', category: 'Footwear', unitPrice: 320, costPrice: 180, stock: 85, location: 'WH-B-02' },
  { sku: 'ADID-SAMBA', name: 'Adidas Samba OG White/Black', category: 'Footwear', unitPrice: 120, costPrice: 65, stock: 300, location: 'WH-B-05' },
  { sku: 'PUMA-SUEDE', name: 'Puma Suede Classic XXI', category: 'Footwear', unitPrice: 95, costPrice: 45, stock: 150, location: 'WH-C-01' },
  { sku: 'ONI-MEX66-YEL', name: 'Onitsuka Tiger Mexico 66 "Kill Bill"', category: 'Footwear', unitPrice: 160, costPrice: 80, stock: 60, location: 'WH-D-01' },
  { sku: 'NB-550-GRN', name: 'New Balance 550 White/Green', category: 'Footwear', unitPrice: 140, costPrice: 75, stock: 90, location: 'WH-E-12' },
];

// --- APP COMPONENT ---

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sales-entry' | 'inventory' | 'finance'>('sales-entry');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string}[]>([
    {role: 'ai', text: 'Welcome to KicksGlobal ERP. I can assist with stock checks on Jordans, Yeezys, or creating sales orders.'}
  ]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');

    // Enhanced Context for AI
    const context = {
      domain: "Sneaker Trading Company",
      brands: ["Nike", "Adidas", "Puma", "Onitsuka", "New Balance"],
      inventory: MOCK_PRODUCTS.map(p => ({ sku: p.sku, name: p.name, stock: p.stock, price: p.unitPrice })),
      currentView: activeTab
    };

    const response = await chatWithERP(userMsg, context);
    
    let aiText = response;
    // Simple JSON parsing simulation for actions
    try {
        if (response.includes('{')) {
           const jsonMatch = response.match(/\{.*\}/);
           if (jsonMatch) {
             const action = JSON.parse(jsonMatch[0]);
             if (action.action === 'ADD_ITEM') {
               aiText = `Done. Added ${action.qty} pairs of ${action.sku} to the manifest.`;
             }
           }
        }
    } catch (e) { /* ignore */ }

    setChatHistory(prev => [...prev, { role: 'ai', text: aiText }]);
  };

  return (
    <div className="flex h-screen bg-luxury-surface text-slate-700 overflow-hidden font-sans">
      
      {/* --- LUXURY SIDEBAR --- */}
      <aside className={`${isSidebarOpen ? 'w-72' : 'w-20'} bg-luxury-900 text-slate-300 transition-all duration-300 flex flex-col shadow-2xl z-30 relative`}>
        {/* Brand */}
        <div className="h-20 flex items-center px-6 bg-luxury-900 border-b border-white/10">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-glow">
               K
             </div>
             {isSidebarOpen && (
               <div>
                 <h1 className="font-bold text-white text-lg tracking-tight">KicksGlobal</h1>
                 <p className="text-[10px] text-slate-400 uppercase tracking-widest">Enterprise System</p>
               </div>
             )}
           </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 py-6 space-y-8 overflow-y-auto custom-scrollbar px-3">
          
          <MenuSection label="Intelligence" expanded={isSidebarOpen}>
            <SidebarItem icon={<LayoutDashboard size={20} />} label="Executive Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} expanded={isSidebarOpen} />
            <SidebarItem icon={<BarChart3 size={20} />} label="Forecast & Trends" active={false} onClick={() => {}} expanded={isSidebarOpen} />
          </MenuSection>

          <MenuSection label="Commercial" expanded={isSidebarOpen}>
            <SidebarItem icon={<ShoppingBag size={20} />} label="Sales Orders" active={activeTab === 'sales-entry'} onClick={() => setActiveTab('sales-entry')} expanded={isSidebarOpen} />
            <SidebarItem icon={<Users size={20} />} label="CRM & Clients" active={false} onClick={() => {}} expanded={isSidebarOpen} />
            <SidebarItem icon={<FileText size={20} />} label="Invoicing" active={false} onClick={() => {}} expanded={isSidebarOpen} />
          </MenuSection>

          <MenuSection label="Logistics" expanded={isSidebarOpen}>
             <SidebarItem icon={<PackageCheck size={20} />} label="Goods Receipt" active={false} onClick={() => {}} expanded={isSidebarOpen} />
             <SidebarItem icon={<Truck size={20} />} label="Inventory Control" active={false} onClick={() => {}} expanded={isSidebarOpen} />
             <SidebarItem icon={<Globe size={20} />} label="Supply Chain" active={false} onClick={() => {}} expanded={isSidebarOpen} />
          </MenuSection>

          <MenuSection label="Financials" expanded={isSidebarOpen}>
             <SidebarItem icon={<Database size={20} />} label="General Ledger" active={false} onClick={() => {}} expanded={isSidebarOpen} />
             <SidebarItem icon={<Wallet size={20} />} label="Accounts Payable" active={false} onClick={() => {}} expanded={isSidebarOpen} />
          </MenuSection>

        </nav>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-white/10 bg-luxury-800/50">
           <div className={`flex items-center ${isSidebarOpen ? 'gap-3' : 'justify-center'}`}>
             <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 border-2 border-white/20 flex items-center justify-center text-white font-bold text-xs shadow-sm">
               JD
             </div>
             {isSidebarOpen && (
               <div className="flex-1 overflow-hidden">
                 <p className="text-sm font-semibold text-white truncate">John Doe</p>
                 <p className="text-xs text-slate-400 truncate">Senior Merchandiser</p>
               </div>
             )}
             {isSidebarOpen && <Settings size={18} className="text-slate-400 hover:text-white cursor-pointer" />}
           </div>
        </div>
      </aside>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-luxury-surface">
        
        {/* Top Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 z-20 sticky top-0">
           <div className="flex items-center gap-4">
             <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-slate-500 hover:text-luxury-900 transition-colors">
               <Menu size={22} />
             </button>
             <div className="hidden md:flex items-center gap-2 bg-slate-100 rounded-full px-4 py-1.5 border border-slate-200 focus-within:ring-2 focus-within:ring-luxury-accent/20 transition-all">
               <Search size={16} className="text-slate-400" />
               <input type="text" placeholder="Search POs, SKUs, Clients..." className="bg-transparent border-none outline-none text-sm text-slate-700 w-64 placeholder:text-slate-400" />
             </div>
           </div>

           <div className="flex items-center gap-5">
              <button className="relative text-slate-500 hover:text-luxury-900 transition-colors">
                <Bell size={20} />
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
              <div className="h-6 w-px bg-slate-300 mx-1"></div>
              <div className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-colors">
                 <div className="text-right hidden md:block leading-tight">
                    <p className="text-xs font-bold text-luxury-900">Nike Spring '24</p>
                    <p className="text-[10px] text-slate-500">Active Campaign</p>
                 </div>
                 <ChevronDown size={14} className="text-slate-400" />
              </div>
           </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 p-6 overflow-auto">
          {activeTab === 'sales-entry' ? (
            <SalesOrderForm products={MOCK_PRODUCTS} customers={MOCK_CUSTOMERS} onSave={() => alert('Order Sent to Warehouse')} />
          ) : (
            <Dashboard />
          )}
        </main>

        {/* --- AI COPILOT WIDGET --- */}
        <div className={`fixed bottom-8 right-8 flex flex-col items-end z-50 ${isChatOpen ? '' : 'pointer-events-none'}`}>
          {isChatOpen && (
             <div className="glass-panel w-96 h-[500px] rounded-2xl shadow-2xl mb-4 flex flex-col pointer-events-auto overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
                <div className="p-4 bg-gradient-to-r from-luxury-900 to-luxury-800 text-white flex justify-between items-center shadow-md">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm">
                       <MessageSquare size={16} className="text-blue-200"/> 
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">ERP Copilot</h3>
                      <p className="text-[10px] text-blue-200">Powered by Gemini 2.5</p>
                    </div>
                  </div>
                  <button onClick={() => setIsChatOpen(false)} className="hover:bg-white/10 p-1 rounded transition-colors"><X size={18} /></button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
                  {chatHistory.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                        msg.role === 'user' 
                        ? 'bg-luxury-900 text-white rounded-br-none' 
                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>
                
                <form onSubmit={handleChatSubmit} className="p-4 bg-white border-t border-slate-100">
                  <div className="relative">
                    <input 
                      type="text" 
                      className="w-full bg-slate-100 border-none rounded-xl pl-4 pr-12 py-3 text-sm outline-none focus:ring-2 focus:ring-luxury-accent/20 transition-all placeholder:text-slate-400"
                      placeholder="Check stock for Jordan 1s..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                    />
                    <button type="submit" className="absolute right-2 top-2 p-1.5 bg-luxury-900 text-white rounded-lg hover:bg-luxury-800 transition-colors">
                      <MessageSquare size={14} />
                    </button>
                  </div>
                </form>
             </div>
          )}
          
          <button 
            onClick={() => setIsChatOpen(!isChatOpen)} 
            className="group bg-luxury-900 hover:bg-luxury-800 text-white p-4 rounded-full shadow-glow transition-all duration-300 hover:scale-110 pointer-events-auto flex items-center justify-center relative"
          >
             <div className="absolute inset-0 bg-blue-500 rounded-full opacity-0 group-hover:animate-ping"></div>
             {isChatOpen ? <X size={24} /> : <MessageSquare size={24} />}
          </button>
        </div>

      </div>
    </div>
  );
};

// --- Sidebar Components ---

// Fix: children prop is optional in type definition to satisfy strict TypeScript checks
const MenuSection = ({ label, children, expanded }: { label: string, children?: React.ReactNode, expanded: boolean }) => (
  <div className="mb-2">
    {expanded && <h3 className="px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">{label}</h3>}
    <div className="space-y-1">{children}</div>
  </div>
);

const SidebarItem = ({ icon, label, active, onClick, expanded }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center px-6 py-2.5 transition-all duration-200 group relative
      ${active 
        ? 'text-white' 
        : 'text-slate-400 hover:text-white hover:bg-white/5'
      }`}
  >
    {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>}
    <span className={`shrink-0 transition-transform duration-200 ${active ? 'scale-110 text-blue-400' : 'group-hover:text-blue-200'}`}>{icon}</span>
    {expanded && <span className="ml-3 text-sm font-medium whitespace-nowrap">{label}</span>}
  </button>
);

export default App;
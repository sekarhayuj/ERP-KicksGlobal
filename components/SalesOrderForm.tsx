import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Calculator, Save, AlertCircle, CheckCircle, Package } from 'lucide-react';
import { Customer, Product, OrderLineItem } from '../types';

interface SalesOrderFormProps {
  products: Product[];
  customers: Customer[];
  onSave: (order: any) => void;
}

const SalesOrderForm: React.FC<SalesOrderFormProps> = ({ products, customers, onSave }) => {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [items, setItems] = useState<OrderLineItem[]>([]);
  const [orderDate, setOrderDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  const orderTotal = useMemo(() => items.reduce((sum, item) => sum + item.total, 0), [items]);
  const orderMargin = useMemo(() => {
    const totalCost = items.reduce((sum, item) => sum + (item.cost * item.quantity), 0);
    if (orderTotal === 0) return 0;
    return ((orderTotal - totalCost) / orderTotal) * 100;
  }, [items, orderTotal]);

  const handleAddItem = () => {
    const newItem: OrderLineItem = {
      id: Math.random().toString(36).substr(2, 9),
      sku: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      discountPercent: 0,
      total: 0,
      cost: 0,
      marginPercent: 0
    };
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const handleItemChange = (id: string, field: keyof OrderLineItem, value: any) => {
    setItems(prevItems => prevItems.map(item => {
      if (item.id !== id) return item;

      const updatedItem = { ...item, [field]: value };
      
      if (field === 'sku') {
        const product = products.find(p => p.sku === value);
        if (product) {
          updatedItem.description = product.name;
          updatedItem.unitPrice = product.unitPrice;
          updatedItem.cost = product.costPrice;
        }
      }

      if (field === 'quantity' || field === 'unitPrice' || field === 'discountPercent' || field === 'sku') {
        const qty = field === 'quantity' ? Number(value) : updatedItem.quantity;
        const price = field === 'unitPrice' ? Number(value) : updatedItem.unitPrice;
        const discount = field === 'discountPercent' ? Number(value) : updatedItem.discountPercent;
        
        updatedItem.total = qty * price * (1 - discount / 100);
        
        const totalRevenue = updatedItem.total;
        const totalCost = updatedItem.cost * qty;
        updatedItem.marginPercent = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 0;
      }

      return updatedItem;
    }));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'Enter') {
        handleAddItem();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items]);

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-slate-100 flex flex-col h-full overflow-hidden animate-in fade-in duration-500">
      
      {/* --- LUXURY HEADER --- */}
      <div className="p-8 border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-3xl font-bold text-luxury-900 tracking-tight">New Sales Order</h2>
            <div className="flex items-center gap-2 mt-1">
               <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wide">Draft</span>
               <p className="text-sm text-slate-400">#SO-2024-8821</p>
            </div>
          </div>
          <div className="flex gap-4">
             <div className={`px-5 py-2.5 rounded-xl border flex items-center gap-3 shadow-sm transition-all duration-300 ${
               orderMargin < 20 ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
             }`}>
               <div className={`p-1 rounded-full ${orderMargin < 20 ? 'bg-rose-200' : 'bg-emerald-200'}`}>
                 <Calculator size={14} />
               </div>
               <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold opacity-70">Gross Margin</span>
                  <span className="font-bold leading-none">{orderMargin.toFixed(1)}%</span>
               </div>
             </div>
             <button 
                onClick={() => onSave(items)}
                className="bg-luxury-900 hover:bg-luxury-800 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-95"
             >
               <Save size={18} /> 
               <span className="font-medium">Submit Order</span>
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 group">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 group-focus-within:text-blue-600 transition-colors">Client Account</label>
            <div className="relative">
              <select 
                className="w-full bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none cursor-pointer text-slate-700 font-medium"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
              >
                <option value="">Select Retail Partner...</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.currency})</option>)}
              </select>
              <div className="absolute right-3 top-3 pointer-events-none text-slate-400">
                <ChevronDownIcon />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Transaction Date</label>
            <input 
              type="date" 
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-slate-700"
              value={orderDate}
              onChange={(e) => setOrderDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Terms</label>
            <input type="text" disabled value={customers.find(c => c.id === selectedCustomerId)?.paymentTerms || '—'} className="w-full bg-slate-100 border border-transparent text-slate-500 rounded-lg py-2.5 px-3 text-sm font-medium" />
          </div>
           <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Validation</label>
            <div className="flex items-center gap-2 mt-2 text-sm text-emerald-600 font-bold bg-emerald-50 w-fit px-3 py-1.5 rounded-lg border border-emerald-100">
               <CheckCircle size={16} /> Credit Active
            </div>
          </div>
        </div>
      </div>

      {/* --- HIGH DENSITY GRID --- */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 w-16">No.</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 w-48">Product SKU</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">Description</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 w-32 text-right">Quantity</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 w-36 text-right">Unit Price</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 w-28 text-right">Disc %</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 w-40 text-right">Line Total</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 w-24 text-right">GP%</th>
              <th className="py-4 px-6 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item, index) => {
               const product = products.find(p => p.sku === item.sku);
               const isStockLow = product && product.stock < item.quantity;

               return (
                <tr key={item.id} className="hover:bg-blue-50/30 group transition-colors duration-150">
                  <td className="py-3 px-6 text-slate-400 text-sm font-medium">{String(index + 1).padStart(2, '0')}</td>
                  <td className="py-3 px-6">
                    <div className="relative">
                      <input 
                        type="text" 
                        list="sku-options"
                        className="w-full bg-slate-50/50 border border-slate-200 hover:border-blue-400 focus:border-blue-500 focus:bg-white rounded px-2 py-1.5 text-sm outline-none font-mono text-slate-700 transition-all"
                        value={item.sku}
                        onChange={(e) => handleItemChange(item.id, 'sku', e.target.value)}
                        placeholder="Select SKU"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-6">
                     <span className="text-sm font-medium text-slate-700 block truncate max-w-md">{item.description || <span className="text-slate-300 italic">Product description...</span>}</span>
                     {isStockLow && <span className="text-[10px] text-red-500 flex items-center gap-1 mt-1 font-semibold"><AlertCircle size={10} /> Insufficient Stock ({product?.stock} avail)</span>}
                  </td>
                  <td className="py-3 px-6">
                    <input 
                      type="number" 
                      className={`w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 px-2 py-1 text-sm outline-none text-right font-semibold transition-all ${isStockLow ? 'text-red-600' : 'text-slate-700'}`}
                      value={item.quantity}
                      onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)}
                    />
                  </td>
                  <td className="py-3 px-6">
                    <input 
                      type="number" 
                      className="w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 px-2 py-1 text-sm outline-none text-right text-slate-600 font-medium"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(item.id, 'unitPrice', e.target.value)}
                    />
                  </td>
                  <td className="py-3 px-6">
                    <input 
                      type="number" 
                      className="w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 px-2 py-1 text-sm outline-none text-right text-slate-500"
                      value={item.discountPercent}
                      onChange={(e) => handleItemChange(item.id, 'discountPercent', e.target.value)}
                    />
                  </td>
                  <td className="py-3 px-6 text-right">
                    <span className="text-sm font-bold text-luxury-900 bg-slate-100 px-2 py-1 rounded">
                      {item.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className={`py-3 px-6 text-right text-xs font-bold ${item.marginPercent < 15 ? 'text-rose-500' : 'text-emerald-600'}`}>
                    {item.marginPercent.toFixed(1)}%
                  </td>
                  <td className="py-3 px-6 text-center">
                    <button 
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-slate-300 hover:text-rose-500 hover:bg-rose-50 p-1.5 rounded-full transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
               )
            })}
            {items.length === 0 && (
              <tr>
                <td colSpan={9}>
                  <div className="flex flex-col items-center justify-center py-24 text-slate-400">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                      <Package size={24} className="text-slate-300" />
                    </div>
                    <p className="text-sm font-medium">No items in this order yet.</p>
                    <p className="text-xs mt-1">Press <kbd className="bg-white px-2 py-0.5 rounded border border-slate-200 shadow-sm text-slate-600 font-sans">Ctrl + Enter</kbd> to add a new line item.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        <datalist id="sku-options">
          {products.map(p => (
            <option key={p.sku} value={p.sku}>{p.name} | Stock: {p.stock}</option>
          ))}
        </datalist>
      </div>

      {/* --- FOOTER TOTALS --- */}
      <div className="p-6 bg-slate-50 border-t border-slate-200">
        <div className="flex justify-between items-center">
          <button 
            onClick={handleAddItem}
            className="group text-luxury-900 text-sm font-bold hover:text-blue-600 flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 transition-all"
          >
            <div className="w-6 h-6 rounded-full bg-luxury-900 text-white flex items-center justify-center group-hover:bg-blue-600 transition-colors">
               <Plus size={14} />
            </div>
            Add Line Item
          </button>
          
          <div className="flex gap-12 items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-right">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Subtotal</span>
              <span className="text-lg text-slate-600 font-medium">{(orderTotal * 0.9).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
            </div>
            <div className="w-px h-10 bg-slate-100"></div>
            <div className="text-right">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">VAT (10%)</span>
              <span className="text-lg text-slate-600 font-medium">{(orderTotal * 0.1).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
            </div>
            <div className="w-px h-10 bg-slate-100"></div>
            <div className="text-right">
              <span className="block text-[10px] font-bold text-luxury-accent uppercase tracking-wider mb-1">Total Due</span>
              <span className="text-3xl font-bold text-luxury-900 tracking-tight">{orderTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ChevronDownIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9l6 6 6-6"/>
  </svg>
);

export default SalesOrderForm;
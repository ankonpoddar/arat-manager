'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

type Product = { id: string; nameBn: string; nameEn: string; stock: number; rate: string };
type Customer = { id: string; nameBn: string; nameEn: string; phone: string; due: string };
type Transaction = { id: string; type: string; memoNo: number; date: string; customerId: string; productId: string; qty: number; rate: number; total: number; paid: number; due: number; cumDue: number; amount: number };

function App() {
  const [activeTab, setActiveTab] = useState('sale');
  const [today] = useState(() => new Date().toLocaleDateString('bn-BD'));
  const [saleQty, setSaleQty] = useState(5);
  const [saleRate, setSaleRate] = useState(0);
  const [salePaid, setSalePaid] = useState(0);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [stockModalProduct, setStockModalProduct] = useState<Product | null>(null);
  const [stockAddQty, setStockAddQty] = useState(20);
  const [stockNewRate, setStockNewRate] = useState('');
  const [collectModalOpen, setCollectModalOpen] = useState(false);
  const [collectCustomer, setCollectCustomer] = useState<Customer | null>(null);
  const [collectAmount, setCollectAmount] = useState(0);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustDue, setNewCustDue] = useState(0);

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: () => fetch('/api/products').then((r) => r.json()),
  });
  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ['customers'],
    queryFn: () => fetch('/api/customers').then((r) => r.json()),
  });
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ['transactions'],
    queryFn: () => fetch('/api/sales').then((r) => r.json()),
  });

  const qc = useQueryClient();
  const saleMutation = useMutation({
    mutationFn: (body: any) => fetch('/api/sales', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); qc.invalidateQueries({ queryKey: ['customers'] }); qc.invalidateQueries({ queryKey: ['transactions'] }); },
  });
  const stockMutation = useMutation({
    mutationFn: (body: { id: string; addStock: number; rate?: number }) => fetch(`/api/products/${body.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['products'] }); setStockModalOpen(false); },
  });
  const collectMutation = useMutation({
    mutationFn: (body: { customerId: string; amount: number }) => fetch('/api/collect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); qc.invalidateQueries({ queryKey: ['transactions'] }); setCollectModalOpen(false); },
  });
  const customerMutation = useMutation({
    mutationFn: (body: { nameBn: string; nameEn: string; phone: string; due: number }) => fetch('/api/customers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); setCustomerModalOpen(false); setNewCustName(''); setNewCustPhone(''); setNewCustDue(0); },
  });

  const selectedProd = products.find((p) => p.id === selectedProduct);
  const selectedCust = customers.find((c) => c.id === selectedCustomer);
  const total = saleQty * saleRate;
  const prevDue = Number(selectedCust?.due ?? 0);
  const due = total - salePaid;
  const cumDue = prevDue + due;

  const handleSale = () => {
    if (!selectedCustomer || !selectedProduct) return;
    saleMutation.mutate({ customerId: selectedCustomer, productId: selectedProduct, qty: saleQty, rate: saleRate, paid: salePaid });
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-20">
      <header className="bg-emerald-900 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center font-extrabold text-xl shadow-sm shrink-0">🌾</div>
            <div>
              <h1 className="font-bold text-base sm:text-xl leading-tight tracking-tight">মেসার্স ভাই ভাই ট্রেডার্স</h1>
              <p className="text-xs text-emerald-200">চাল, ডাল, ময়দা ও চিনির পাইকারি আড়ত</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-5 space-y-6">
        <nav className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs flex overflow-x-auto no-scrollbar gap-1.5">
          {[
            { id: 'sale', label: 'নতুন বিক্রি ও রসিদ' },
            { id: 'ledger', label: 'বাকি খাতা (লেজার)' },
            { id: 'stock', label: 'গোডাউন স্টক' },
            { id: 'history', label: 'আজকের লেনদেন' },
          ].map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all ${activeTab === tab.id ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
              {tab.label}
            </button>
          ))}
        </nav>

        {activeTab === 'sale' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-5">
              <h3 className="text-lg font-bold text-slate-900">নতুন পাইকারি বিক্রি এন্ট্রি</h3>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">ক্রেতা নির্বাচন</label>
                <div className="flex items-center gap-2">
                  <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 text-base font-medium focus:border-emerald-700 focus:bg-white focus:outline-none">
                    <option value="">-- নির্বাচন করুন --</option>
                    {customers.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}
                  </select>
                  <button onClick={() => { setNewCustName(''); setNewCustPhone(''); setNewCustDue(0); setCustomerModalOpen(true); }}
                    className="px-4 py-3 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-sm flex items-center gap-1.5 border border-emerald-200 transition whitespace-nowrap">
                    + নতুন ক্রেতা
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">পণ্য নির্বাচন</label>
                <select value={selectedProduct} onChange={(e) => { setSelectedProduct(e.target.value); const p = products.find((x) => x.id === e.target.value); if (p) setSaleRate(Number(p.rate)); }}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 text-base font-medium focus:border-emerald-700 focus:bg-white focus:outline-none">
                  <option value="">-- নির্বাচন করুন --</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.nameBn} (স্টক: {p.stock})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">বস্তার সংখ্যা</label>
                  <input type="number" value={saleQty} onChange={(e) => setSaleQty(Number(e.target.value))} min={1}
                    className="w-full h-12 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-lg font-bold num-font focus:border-emerald-700 focus:bg-white focus:outline-none" />
                  {selectedProd && <p className="text-xs text-slate-500 mt-1">গোডাউনে মজুদ: {selectedProd.stock} বস্তা</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">প্রতি বস্তার দর (৳)</label>
                  <input type="number" value={saleRate} onChange={(e) => setSaleRate(Number(e.target.value))} min={1}
                    className="w-full h-12 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-lg font-bold num-font focus:border-emerald-700 focus:bg-white focus:outline-none" />
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 font-medium">পূর্বের বাকি:</span>
                  <span className="font-bold text-amber-700 num-font text-base">৳ {prevDue.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-base border-t border-slate-200 pt-2.5">
                  <span className="font-bold text-slate-800">আজকের মালের বিল:</span>
                  <span className="font-extrabold text-slate-900 num-font text-xl">৳ {total.toLocaleString()}</span>
                </div>
                <div className="pt-1">
                  <label className="block text-sm font-bold text-emerald-900 mb-1.5">নগদ জমা দিলেন (৳):</label>
                  <input type="number" value={salePaid} onChange={(e) => setSalePaid(Number(e.target.value))} min={0}
                    className="w-full h-12 rounded-xl border-2 border-emerald-600 bg-white px-3.5 text-lg font-extrabold num-font text-emerald-900 focus:outline-none" />
                </div>
                <div className="flex items-center justify-between text-sm border-t border-dashed border-slate-300 pt-2.5">
                  <span className="font-bold text-slate-700">এই বিলে বাকি থাকলো:</span>
                  <span className="font-bold text-rose-600 num-font text-base">৳ {due.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-base bg-amber-50 px-3 py-2 rounded-xl border border-amber-200">
                  <span className="font-bold text-amber-950">সর্বমোট বকেয়া:</span>
                  <span className="font-extrabold text-amber-800 num-font text-lg">৳ {cumDue.toLocaleString()}</span>
                </div>
              </div>
              <button onClick={handleSale} disabled={saleMutation.isPending}
                className="w-full py-3.5 px-6 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-base sm:text-lg shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50">
                {saleMutation.isPending ? 'সেভ হচ্ছে...' : 'বিক্রি নিশ্চিত করুন ও মেমো বানান'}
              </button>
              {saleMutation.isError && <p className="text-rose-600 text-sm">Error: {String(saleMutation.error)}</p>}
              {saleMutation.isSuccess && <p className="text-emerald-700 text-sm font-bold">✓ বিক্রি সফলভাবে সেভ হয়েছে!</p>}
            </div>
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="bg-slate-800 text-white px-5 py-3.5">
                <span className="font-bold text-sm">লাইভ ডিজিটাল ক্যাশ মেমো প্রিভিউ</span>
              </div>
              <div className="p-5 sm:p-6 bg-amber-50/30 space-y-4">
                <div className="text-center border-b-2 border-dashed border-slate-300 pb-3">
                  <h4 className="font-extrabold text-lg text-emerald-950">মেসার্স ভাই ভাই ট্রেডার্স</h4>
                  <p className="text-xs text-slate-600">বড় বাজার পাইকারি আড়ত • মোবা: ০১৭১১-০০০০০০</p>
                </div>
                <div className="flex justify-between text-xs sm:text-sm text-slate-700">
                  <div>
                    <span className="text-slate-500">ক্রেতা:</span>
                    <strong className="text-slate-900 block text-base">{selectedCust?.nameBn ?? '-'}</strong>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500">তারিখ:</span>
                    <strong className="block text-slate-800">{today}</strong>
                  </div>
                </div>
                <div className="border-y border-slate-300 py-2.5">
                  <div className="flex justify-between text-xs font-bold text-slate-500 pb-1.5 border-b border-slate-200">
                    <span>বিবরণ (বস্তা × দর)</span>
                    <span>মোট টাকা</span>
                  </div>
                  <div className="py-2.5 flex justify-between items-start gap-2">
                    <div>
                      <p className="font-bold text-sm text-slate-900">{selectedProd?.nameBn ?? '-'}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{saleQty} বস্তা × ৳ {saleRate.toLocaleString()}</p>
                    </div>
                    <span className="font-bold text-base text-slate-900 num-font">৳ {total.toLocaleString()}</span>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-600"><span>বর্তমান বিল:</span><span className="font-semibold num-font">৳ {total.toLocaleString()}</span></div>
                  <div className="flex justify-between text-emerald-800 font-semibold"><span>নগদ জমা:</span><span className="num-font">৳ {salePaid.toLocaleString()}</span></div>
                  <div className="flex justify-between text-rose-600 font-semibold"><span>বর্তমান বাকি:</span><span className="num-font">৳ {due.toLocaleString()}</span></div>
                  <div className="flex justify-between text-slate-600"><span>পূর্বের বাকি:</span><span className="num-font">৳ {prevDue.toLocaleString()}</span></div>
                  <div className="flex justify-between text-base font-extrabold text-slate-950 border-t-2 border-slate-300 pt-2 mt-2">
                    <span>সর্বমোট বকেয়া:</span>
                    <span className="text-amber-700 num-font">৳ {cumDue.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ledger' && (
          <div className="bg-white rounded-2xl p-5 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">খুচরা দোকানদারদের বাকি খাতা</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customers.map((c) => (
                <div key={c.id} className="border border-slate-200 rounded-xl p-4">
                  <h4 className="font-bold text-slate-900">{c.nameBn}</h4>
                  <p className="text-xs text-slate-500">{c.phone}</p>
                  <p className="text-sm mt-2">বাকি: <span className="font-bold text-amber-700">৳ {Number(c.due).toLocaleString()}</span></p>
                  {Number(c.due) > 0 && (
                    <button onClick={() => { setCollectCustomer(c); setCollectAmount(Number(c.due)); setCollectModalOpen(true); }}
                      className="mt-3 w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold transition">
                      বাকি জমা নিন
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'stock' && (
          <div className="bg-white rounded-2xl p-5 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">গোডাউন স্টক</h3>
              <button onClick={() => { setStockModalProduct(products[0]); setStockModalOpen(true); setStockAddQty(20); setStockNewRate(String(products[0].rate)); }}
                className="py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs">
                <span>+ নতুন মাল যোগ / দর আপডেট</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <div key={p.id} className="border border-slate-200 rounded-xl p-4">
                  <h4 className="font-bold text-slate-900">{p.nameBn}</h4>
                  <p className="text-sm mt-2">মজুদ: <span className="font-bold text-indigo-700">{p.stock} বস্তা</span></p>
                  <p className="text-sm">দর: <span className="font-bold text-emerald-700">৳ {Number(p.rate).toLocaleString()}</span></p>
                  <button onClick={() => { setStockModalProduct(p); setStockModalOpen(true); setStockAddQty(20); setStockNewRate(String(p.rate)); }}
                    className="mt-3 w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition">
                    + স্টক যোগ / দর বদলান
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white rounded-2xl p-5 border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">আজকের লেনদেন</h3>
            <div className="space-y-3">
              {transactions.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">কোনো লেনদেন নেই</p>
              ) : (
                transactions.slice().reverse().map((t) => {
                  const cust = customers.find((c) => c.id === t.customerId);
                  const prod = products.find((p) => p.id === t.productId);
                  const isSale = t.type === 'sale';
                  return (
                    <div key={t.id} className="border border-slate-200 rounded-xl p-4">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${isSale ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                          {isSale ? 'বিক্রি' : 'বাকি আদায়'}
                        </span>
                        <span className="text-xs text-slate-500 num-font">{t.memoNo ? '#' + t.memoNo : ''}</span>
                      </div>
                      <div className="mt-2 flex justify-between text-sm">
                        <span className="font-medium">{cust?.nameBn ?? 'N/A'}</span>
                        <span className={`font-bold num-font ${isSale ? 'text-emerald-700' : 'text-amber-700'}`}>
                          ৳ {isSale ? (t.total ?? 0).toLocaleString() : (t.amount ?? 0).toLocaleString()}
                        </span>
                      </div>
                      {isSale && prod && (
                        <div className="mt-1 text-xs text-slate-600">
                          {prod.nameBn} — {t.qty} বস্তা × ৳ {t.rate?.toLocaleString()}
                        </div>
                      )}
                      {isSale && (
                        <div className="mt-1 text-xs text-slate-600">
                          নগদ: ৳ {t.paid?.toLocaleString()} | বাকি: ৳ {t.due?.toLocaleString()}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {stockModalOpen && stockModalProduct && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="bg-indigo-900 text-white px-5 py-4 flex items-center justify-between">
                <h3 className="font-bold text-base">গোডাউন মাল যোগ / দর আপডেট</h3>
                <button onClick={() => setStockModalOpen(false)} className="text-indigo-200 hover:text-white p-1">✕</button>
              </div>
              <div className="p-5 space-y-4">
                <h4 className="font-bold text-slate-900">{stockModalProduct.nameBn}</h4>
                <p className="text-sm text-slate-500">বর্তমান স্টক: {stockModalProduct.stock} বস্তা | বর্তমান দর: ৳ {Number(stockModalProduct.rate).toLocaleString()}</p>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">স্টক যোগ (+)</label>
                  <input type="number" value={stockAddQty} onChange={(e) => setStockAddQty(Number(e.target.value))} min={0}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold num-font focus:border-indigo-700 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">নতুন বিক্রয় দর (৳)</label>
                  <input type="number" value={stockNewRate} onChange={(e) => setStockNewRate(e.target.value)} min={1}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold num-font focus:border-indigo-700 focus:outline-none" />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => stockMutation.mutate({ id: stockModalProduct.id, addStock: stockAddQty, rate: Number(stockNewRate) })}
                    disabled={stockMutation.isPending}
                    className="flex-1 py-3 rounded-xl bg-indigo-900 hover:bg-indigo-950 text-white font-bold text-base transition disabled:opacity-50">
                    {stockMutation.isPending ? 'সেভ হচ্ছে...' : 'স্টক ও দর আপডেট করুন'}
                  </button>
                  <button onClick={() => setStockModalOpen(false)}
                    className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base transition">
                    বাতিল
                  </button>
                </div>
                {stockMutation.isError && <p className="text-rose-600 text-sm">Error: {String(stockMutation.error)}</p>}
              </div>
            </div>
          </div>
        )}

        {collectModalOpen && collectCustomer && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="bg-amber-600 text-white px-5 py-4 flex items-center justify-between">
                <h3 className="font-bold text-base">বাকি টাকা জমা নিন</h3>
                <button onClick={() => setCollectModalOpen(false)} className="text-amber-100 hover:text-white p-1">✕</button>
              </div>
              <div className="p-5 space-y-4">
                <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200">
                  <p className="font-bold text-base text-slate-900">{collectCustomer.nameBn}</p>
                  <p className="text-xs text-slate-600 mt-0.5">বর্তমান মোট বাকি: <strong className="text-amber-800 num-font text-sm">৳ {Number(collectCustomer.due).toLocaleString()}</strong></p>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">কত টাকা জমা দিচ্ছেন? (৳)</label>
                  <input type="number" value={collectAmount} onChange={(e) => setCollectAmount(Number(e.target.value))} min={1} max={Number(collectCustomer.due)}
                    className="w-full h-12 rounded-xl border-2 border-amber-500 px-3.5 text-lg font-extrabold num-font text-slate-900 focus:outline-none" />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => collectMutation.mutate({ customerId: collectCustomer.id, amount: collectAmount })}
                    disabled={collectMutation.isPending}
                    className="flex-1 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-base transition disabled:opacity-50">
                    {collectMutation.isPending ? 'সেভ হচ্ছে...' : 'জমা নিশ্চিত করুন'}
                  </button>
                  <button onClick={() => setCollectModalOpen(false)}
                    className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base transition">
                    বাতিল
                  </button>
                </div>
                {collectMutation.isError && <p className="text-rose-600 text-sm">Error: {String(collectMutation.error)}</p>}
              </div>
            </div>
          </div>
        )}

        {customerModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="bg-emerald-900 text-white px-5 py-4 flex items-center justify-between">
                <h3 className="font-bold text-base">নতুন খুচরা দোকানদার যোগ করুন</h3>
                <button onClick={() => setCustomerModalOpen(false)} className="text-emerald-200 hover:text-white p-1">✕</button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">দোকান বা ক্রেতার নাম</label>
                  <input type="text" value={newCustName} onChange={(e) => setNewCustName(e.target.value)} required placeholder="যেমন: মদিনা ট্রেডার্স"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">মোবাইল / WhatsApp নম্বর</label>
                  <input type="tel" value={newCustPhone} onChange={(e) => setNewCustPhone(e.target.value)} required placeholder="017XXXXXXXX"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm num-font focus:border-emerald-700 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">পূর্বের কোনো বাকি থাকলে (৳)</label>
                  <input type="number" value={newCustDue} onChange={(e) => setNewCustDue(Number(e.target.value))} min={0}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm num-font focus:border-emerald-700 focus:outline-none" />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => customerMutation.mutate({ nameBn: newCustName, nameEn: newCustName, phone: newCustPhone, due: newCustDue })}
                    disabled={customerMutation.isPending}
                    className="flex-1 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-base transition disabled:opacity-50">
                    {customerMutation.isPending ? 'সেভ হচ্ছে...' : 'ক্রেতা সেভ করুন'}
                  </button>
                  <button onClick={() => setCustomerModalOpen(false)}
                    className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base transition">
                    বাতিল
                  </button>
                </div>
                {customerMutation.isError && <p className="text-rose-600 text-sm">Error: {String(customerMutation.error)}</p>}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}

"use client";

import { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { Plus, CheckCircle, CreditCard, Download } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  stockQuantity: number;
}

interface Sale {
  id: string;
  invoiceNumber: string;
  customerName: string;
  totalAmount: number;
  amountPaid: number;
  status: string;
  createdAt: string;
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isNewSaleOpen, setIsNewSaleOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  // New Sale Form
  const [customerName, setCustomerName] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [saleItems, setSaleItems] = useState<any[]>([]);

  // Payment Form
  const [selectedSaleId, setSelectedSaleId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [amount, setAmount] = useState(0);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [provider, setProvider] = useState('MTN');

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, []);

  const fetchSales = async () => {
    try {
      const response = await api.get('/sales');
      setSales(response.data);
    } catch (error) {
      console.error('Error fetching sales:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleAddSaleItem = () => {
    if (!selectedProductId || quantity <= 0) return;
    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    setSaleItems([...saleItems, {
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      quantity,
      total: product.price * quantity
    }]);

    setSelectedProductId('');
    setQuantity(1);
  };

  const handleCreateSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saleItems.length === 0) {
      alert("Please add at least one item");
      return;
    }
    try {
      await api.post('/sales', {
        customerName,
        items: saleItems
      });
      setIsNewSaleOpen(false);
      setCustomerName('');
      setSaleItems([]);
      fetchSales();
    } catch (error) {
      console.error('Error creating sale:', error);
    }
  };

  const handleConfirmSale = async (id: string) => {
    if (window.confirm('Confirm this sale? This will deduct from inventory.')) {
      try {
        await api.post(`/sales/${id}/confirm`);
        fetchSales();
      } catch (error) {
        console.error('Error confirming sale:', error);
      }
    }
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/payments', {
        saleId: selectedSaleId,
        amount,
        method: paymentMethod,
        provider: paymentMethod === 'MOBILE_MONEY' ? provider : undefined,
        phoneNumber: paymentMethod === 'MOBILE_MONEY' ? phoneNumber : undefined,
      });
      setIsPaymentOpen(false);
      fetchSales();
    } catch (error: any) {
      alert(`Payment failed: ${error.response?.data?.error || error.message}`);
    }
  };

  if (loading) return <div className="p-6">Loading sales...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Sales & Quotations</h2>
        <button
          onClick={() => setIsNewSaleOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} /> New Sale/Quote
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total (ZMW)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid (ZMW)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sales.map((sale) => (
              <tr key={sale.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{sale.invoiceNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sale.customerName || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sale.totalAmount.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sale.amountPaid.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                    ${sale.status === 'PAID' ? 'bg-green-100 text-green-800' :
                      sale.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {sale.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {sale.status === 'PENDING' && (
                    <button onClick={() => handleConfirmSale(sale.id)} className="text-blue-600 hover:text-blue-900 mr-4" title="Confirm Sale">
                      <CheckCircle size={18} />
                    </button>
                  )}
                  {sale.status !== 'PENDING' && sale.status !== 'PAID' && (
                    <button
                      onClick={() => {
                        setSelectedSaleId(sale.id);
                        setAmount(sale.totalAmount - sale.amountPaid);
                        setIsPaymentOpen(true);
                      }}
                      className="text-green-600 hover:text-green-900 mr-4"
                      title="Add Payment"
                    >
                      <CreditCard size={18} />
                    </button>
                  )}
                  {sale.status !== 'PENDING' && (
                    <a
                      href={`http://localhost:5000/api/sales/${sale.id}/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-600 hover:text-gray-900 inline-block"
                      title="Download Invoice"
                      // Manually append token for standard link click (Not ideal for production, but works for MVP)
                      onClick={(e) => {
                        e.preventDefault();
                        const token = localStorage.getItem('token');
                        window.open(`http://localhost:5000/api/sales/${sale.id}/pdf?token=${token}`, '_blank');
                      }}
                    >
                      <Download size={18} />
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sales.length === 0 && (
          <div className="p-6 text-center text-gray-500">No sales found. Create your first quote.</div>
        )}
      </div>

      {/* New Sale Modal */}
      {isNewSaleOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <h3 className="text-xl font-bold mb-4">Create New Sale / Quotation</h3>
            <form onSubmit={handleCreateSale} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>

              <div className="border border-gray-200 rounded p-4 bg-gray-50">
                <h4 className="font-semibold mb-2">Add Items</h4>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500">Product</label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full border border-gray-300 rounded p-2"
                    >
                      <option value="">Select a product...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (ZMW {p.price}) - Stock: {p.stockQuantity}</option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <label className="block text-xs text-gray-500">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value))}
                      className="w-full border border-gray-300 rounded p-2"
                    />
                  </div>
                  <button type="button" onClick={handleAddSaleItem} className="bg-gray-800 text-white px-4 py-2 rounded">
                    Add
                  </button>
                </div>

                <div className="mt-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b"><th className="text-left py-1">Item</th><th className="text-right">Qty</th><th className="text-right">Total</th></tr>
                    </thead>
                    <tbody>
                      {saleItems.map((item, idx) => (
                        <tr key={idx} className="border-b border-gray-100">
                          <td className="py-1">{item.name}</td>
                          <td className="text-right">{item.quantity}</td>
                          <td className="text-right">{item.total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="text-right font-bold mt-2">
                    Grand Total: ZMW {saleItems.reduce((acc, item) => acc + item.total, 0).toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsNewSaleOpen(false)} className="px-4 py-2 border border-gray-300 rounded text-gray-700">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Create Quote</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {isPaymentOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Process Payment</h3>
            <form onSubmit={handleProcessPayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Amount (ZMW)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(parseFloat(e.target.value))}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                >
                  <option value="CASH">Cash</option>
                  <option value="MOBILE_MONEY">Mobile Money</option>
                </select>
              </div>

              {paymentMethod === 'MOBILE_MONEY' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Provider</label>
                    <select
                      value={provider}
                      onChange={(e) => setProvider(e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                    >
                      <option value="MTN">MTN</option>
                      <option value="AIRTEL">Airtel</option>
                      <option value="ZAMTEL">Zamtel</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone Number (USSD Push)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 096..."
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsPaymentOpen(false)} className="px-4 py-2 border border-gray-300 rounded text-gray-700">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">Process Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
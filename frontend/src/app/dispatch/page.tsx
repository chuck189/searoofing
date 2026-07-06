"use client";

import { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { Truck, ShieldCheck, FileText } from 'lucide-react';

interface CCTVRecord {
  snapshotUrl: string;
  timestamp: string;
}

interface Dispatch {
  id: string;
  gatePassNumber: string;
  saleId: string;
  driverName: string;
  vehicleReg: string;
  status: string;
  createdAt: string;
  dispatchedAt: string;
  sale: {
    invoiceNumber: string;
    customerName: string;
  };
  cctvRecord?: CCTVRecord;
}

interface PendingSale {
  id: string;
  invoiceNumber: string;
  customerName: string;
}

export default function DispatchPage() {
  const [dispatches, setDispatches] = useState<Dispatch[]>([]);
  const [pendingSales, setPendingSales] = useState<PendingSale[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedSaleId, setSelectedSaleId] = useState('');
  const [driverName, setDriverName] = useState('');
  const [vehicleReg, setVehicleReg] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await api.get('/dispatch');
      setDispatches(response.data.dispatches);
      setPendingSales(response.data.pendingSales);
    } catch (error) {
      console.error('Error fetching dispatch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGatePass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/dispatch', {
        saleId: selectedSaleId,
        driverName,
        vehicleReg,
      });
      setIsCreateOpen(false);
      setSelectedSaleId('');
      setDriverName('');
      setVehicleReg('');
      fetchData();
    } catch (error) {
      console.error('Error creating gate pass:', error);
    }
  };

  const handleApproveDispatch = async (id: string) => {
    if (window.confirm('Approve dispatch? This will trigger CCTV snapshot verification.')) {
      try {
        await api.post(`/dispatch/${id}/approve`);
        fetchData();
      } catch (error) {
        console.error('Error approving dispatch:', error);
      }
    }
  };

  if (loading) return <div className="p-6">Loading dispatch records...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Dispatch & Gate Pass Control</h2>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
        >
          <FileText size={20} /> Create Gate Pass
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gate Pass</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Transport Details</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">CCTV Verification</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {dispatches.map((d) => (
              <tr key={d.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{d.gatePassNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {d.sale?.invoiceNumber} <br/>
                  <span className="text-xs">{d.sale?.customerName}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {d.driverName} <br/>
                  <span className="text-xs bg-gray-100 px-1 rounded border">{d.vehicleReg}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                    ${d.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {d.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {d.cctvRecord ? (
                    <a href={d.cctvRecord.snapshotUrl} target="_blank" rel="noreferrer" className="text-blue-600 flex items-center gap-1 hover:underline">
                      <ShieldCheck size={16} className="text-green-600"/> View Snapshot
                    </a>
                  ) : (
                    <span className="text-gray-400">Pending</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {d.status === 'PENDING' && (
                    <button onClick={() => handleApproveDispatch(d.id)} className="text-green-600 hover:text-green-900 flex items-center justify-end w-full gap-1">
                      <Truck size={18} /> Approve
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {dispatches.length === 0 && (
          <div className="p-6 text-center text-gray-500">No dispatch records found.</div>
        )}
      </div>

      {/* Create Gate Pass Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Create Gate Pass</h3>
            <form onSubmit={handleCreateGatePass} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Select Paid Sale (Invoice)</label>
                <select
                  required
                  value={selectedSaleId}
                  onChange={(e) => setSelectedSaleId(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                >
                  <option value="">Select an invoice...</option>
                  {pendingSales.map(s => (
                    <option key={s.id} value={s.id}>{s.invoiceNumber} - {s.customerName}</option>
                  ))}
                </select>
                {pendingSales.length === 0 && <p className="text-xs text-red-500 mt-1">No pending paid sales available.</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Driver Name</label>
                <input
                  type="text"
                  required
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Vehicle Registration / License Plate</label>
                <input
                  type="text"
                  required
                  value={vehicleReg}
                  onChange={(e) => setVehicleReg(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                />
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 border border-gray-300 rounded text-gray-700">Cancel</button>
                <button type="submit" disabled={!selectedSaleId} className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-400">Generate Pass</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
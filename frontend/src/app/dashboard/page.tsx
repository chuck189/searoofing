export default function DashboardPage() {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4">Owner Dashboard</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Today&apos;s Sales</h3>
            <p className="text-3xl font-bold text-gray-900">ZMW 12,450</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Pending Dispatches</h3>
            <p className="text-3xl font-bold text-blue-600">4</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h3 className="text-gray-500 text-sm font-medium mb-1">Low Stock Alerts</h3>
            <p className="text-3xl font-bold text-red-600">2</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-64 flex items-center justify-center text-gray-400">
          Sales Chart Placeholder
        </div>
      </div>
    );
  }
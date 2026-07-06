export default function StaffPage() {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Staff Roles & Permissions</h2>
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            + Add Staff
          </button>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <p className="text-gray-500">RBAC (Role-Based Access Control) configuration will go here.</p>
        </div>
      </div>
    );
  }

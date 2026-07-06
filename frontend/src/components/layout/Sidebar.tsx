import Link from 'next/link';

const Sidebar = () => {
  const links = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Inventory', href: '/inventory', icon: '📦' },
    { name: 'Sales & Quotations', href: '/sales', icon: '💰' },
    { name: 'Dispatch', href: '/dispatch', icon: '🚚' },
    { name: 'Staff & Roles', href: '/staff', icon: '👥' },
  ];

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
      <div className="p-4 text-2xl font-bold border-b border-gray-700 flex items-center gap-2">
        <span>🏠</span> RoofMaster
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {links.map((link) => (
          <Link
            key={link.name}
            href={link.href}
            className="flex items-center gap-3 p-3 rounded hover:bg-gray-800 transition-colors"
          >
            <span>{link.icon}</span>
            <span>{link.name}</span>
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-700 text-sm text-gray-400">
        Logged in as Owner
      </div>
    </aside>
  );
};

export default Sidebar;

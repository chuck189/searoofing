const Header = () => {
  return (
    <header className="bg-white shadow-sm border-b p-4 flex justify-between items-center">
      <h1 className="text-xl font-semibold text-gray-800">Control Panel</h1>
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <span>🔔</span>
          <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
          O
        </div>
      </div>
    </header>
  );
};

export default Header;

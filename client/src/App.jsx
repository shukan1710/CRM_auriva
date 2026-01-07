import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';

// Import our Pages
import Dashboard from './pages/Dashboard';
import AddLead from './pages/AddLead';

// Placeholder for the next step (we haven't built this file yet)
const LeadDetails = () => (
  <div className="flex justify-center items-center h-64 text-gray-500">
    Lead Details Page (Coming Next...)
  </div>
);

// Helper Component for Navigation Links (Active State Styling)
const NavLink = ({ to, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
        isActive 
          ? 'bg-blue-50 text-blue-700' 
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      }`}
    >
      {children}
    </Link>
  );
};

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
        
        {/* --- Top Navigation Bar --- */}
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex">
                {/* Logo Area */}
                <div className="flex-shrink-0 flex items-center">
                  <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center mr-2">
                    <span className="text-white font-bold text-lg">A</span>
                  </div>
                  <span className="font-bold text-xl tracking-tight text-gray-900">Auriva CRM</span>
                </div>
                
                {/* Desktop Menu */}
                <div className="hidden sm:ml-8 sm:flex sm:items-center space-x-2">
                  <NavLink to="/">Dashboard</NavLink>
                  <NavLink to="/add">Add Lead</NavLink>
                </div>
              </div>

              {/* Right Side (User Profile) */}
              <div className="flex items-center">
                <span className="text-sm text-gray-500 mr-4">Sales Staff</span>
                <div className="h-8 w-8 rounded-full bg-gray-200 border border-gray-300 flex items-center justify-center text-xs text-gray-500">
                  User
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* --- Main Content Area --- */}
        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddLead />} />
            <Route path="/leads/:id" element={<LeadDetails />} />
          </Routes>
        </main>

      </div>
    </Router>
  );
}

export default App;
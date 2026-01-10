import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';

// 1. Import ALL Pages (Make sure these files exist!)
import Dashboard from './pages/Dashboard';
import AddLead from './pages/AddLead';
import LeadDetails from './pages/LeadDetails'; // <--- The Real File
import Pipeline from './pages/Pipeline'; // <--- Import it

// Helper Component for Navigation Links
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
                <div className="flex-shrink-0 flex items-center">
                  <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center mr-2">
                    <span className="text-white font-bold text-lg">A</span>
                  </div>
                  <span className="font-bold text-xl tracking-tight text-gray-900">Auriva CRM</span>
                </div>
                
                <div className="hidden sm:ml-8 sm:flex sm:items-center space-x-2">
                  <NavLink to="/">Dashboard</NavLink>
                  <NavLink to="/add">Add Lead</NavLink>
                </div>
              </div>

              <div className="flex items-center">
                <span className="text-sm text-gray-500 mr-4">Sales Staff</span>
                <div className="h-8 w-8 rounded-full bg-gray-200 border border-gray-300"></div>
              </div>
            </div>
          </div>
        </nav>

        {/* --- Main Content Area --- */}
        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddLead />} />
            {/* This Route now points to the REAL page */}
            <Route path="/leads/:id" element={<LeadDetails />} />
            <Route path="/pipeline" element={<Pipeline />} /> {/* <--- Add Route */}
          </Routes>
        </main>

      </div>
    </Router>
  );
}

export default App;
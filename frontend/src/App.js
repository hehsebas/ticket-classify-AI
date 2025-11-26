import React, { useState } from 'react';
import Login from './components/Login';
import UserTicketForm from './components/UserTicketForm';
import UserDashboard from './components/UserDashboard';
import SupportDashboard from './components/SupportDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('dashboard');
  const handleLogin = (userData) => {
    setUser(userData);
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setView('dashboard');
  };

  const handleCreateTicket = () => {
    setView('create');
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {user.role === 'user' && view === 'create' && (
                <button
                  onClick={handleBackToDashboard}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors border-0"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              )}
              <div>
                <h1 className="text-2xl font-bold text-truora">
                  Ticket Classifier
                </h1>
                <p className="text-gray-500 text-sm">
                  {user.role === 'support' 
                    ? 'Panel de soporte' 
                    : view === 'create' ? 'Crear nuevo ticket' : 'Mi panel'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-gray-900">{user.name}</div>
                <div className="text-xs text-gray-500">
                  {user.role === 'support' ? 'Support Engineer' : 'Usuario'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-gray-100 hover:bg-red-600 hover:text-white rounded-lg text-sm text-gray-700 transition-all"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {user.role === 'support' ? (
          <SupportDashboard />
        ) : view === 'create' ? (
          <UserTicketForm user={user} onBack={handleBackToDashboard} />
        ) : (
          <UserDashboard user={user} onCreateTicket={handleCreateTicket} />
        )}
      </main>
    </div>
  );
}

export default App;

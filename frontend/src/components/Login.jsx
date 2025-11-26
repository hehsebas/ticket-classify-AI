import React, { useState } from 'react';

const USERS = {
  'usuario@truora.com': { password: 'usuario123', role: 'user', name: 'Usuario Cliente' },
  'support@truora.com': { password: 'support123', role: 'support', name: 'Ingeniero de Soporte' },
};

const FloatingInput = ({ label, type, value, onChange, required }) => {
  return (
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder=" "
        className="peer w-full px-4 py-3 pt-5 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 placeholder-transparent focus:border-truora focus:ring-2 focus:ring-truora/20 outline-none transition-all"
      />
      <label className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm transition-all duration-200 pointer-events-none peer-focus:top-2 peer-focus:text-xs peer-focus:text-truora peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-truora">
        {label}
      </label>
    </div>
  );
};

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const user = USERS[email];
    if (user && user.password === password) {
      onLogin({ email, role: user.role, name: user.name });
    } else {
      setError('Credenciales incorrectas');
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-truora mt-10">
            Ticket Classifier
          </h1>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
          <h2 className="text-xl font-semibold text-truora mb-6">Iniciar Sesión</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <FloatingInput
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <FloatingInput
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-4 bg-truora hover:bg-secondary rounded-xl font-semibold transition-all shadow-lg text-white"
            >
              Ingresar
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500 mb-4">Credenciales de prueba:</p>
            <div className="space-y-1 text-sm">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-gray-700 font-medium">Usuario</span>
                </div>
                <div className="text-gray-500 font-mono text-xs">
                  email: usuario@truora.com
                  <br />
                  password: usuario123
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-gray-700 font-medium">Support</span>
                </div>
                <div className="text-gray-500 font-mono text-xs">
                  email:support@truora.com
                  <br />
                  password:support123
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

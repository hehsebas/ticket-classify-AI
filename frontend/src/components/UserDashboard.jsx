import React, { useState, useEffect } from 'react';
import { getStoredTickets } from '../utils/storage';

const getPriorityColor = (priority) => {
  const colors = {
    'P1': 'bg-red-600 text-white',
    'P2': 'bg-orange-500 text-white',
    'P3': 'bg-yellow-500 text-black',
    'P4': 'bg-green-500 text-white'
  };
  return colors[priority] || 'bg-gray-500 text-white';
};

const getUrgencyColor = (urgency) => {
  const colors = {
    'Crítica': 'text-red-600',
    'Alta': 'text-orange-600',
    'Media': 'text-yellow-600',
    'Baja': 'text-green-600'
  };
  return colors[urgency] || 'text-gray-600';
};

const UserDashboard = ({ user, onCreateTicket }) => {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const allTickets = getStoredTickets();
    const userTickets = allTickets.filter(t => t.creadoPor === user.email);
    setTickets(userTickets);
  }, [user.email]);

  const refreshTickets = () => {
    const allTickets = getStoredTickets();
    const userTickets = allTickets.filter(t => t.creadoPor === user.email);
    setTickets(userTickets);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-truora to-secondary rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">¡Bienvenido, {user.email.split('@')[0]}!</h2>
        <p className="text-white/70">Gestiona tus tickets de soporte desde aquí</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-2xl font-bold text-truora">{tickets.length}</div>
          <div className="text-sm text-gray-500">Mis tickets</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-2xl font-bold text-yellow-600">
            {tickets.filter(t => !t.estado || t.estado === 'pendiente').length}
          </div>
          <div className="text-sm text-gray-500">Pendientes</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-2xl font-bold text-blue-600">
            {tickets.filter(t => t.estado === 'en_proceso').length}
          </div>
          <div className="text-sm text-gray-500">En proceso</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-2xl font-bold text-green-600">
            {tickets.filter(t => t.estado === 'resuelto').length}
          </div>
          <div className="text-sm text-gray-500">Resueltos</div>
        </div>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-semibold text-truora">Mis Tickets</h3>
        <div className="flex gap-2 items-center">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar tickets..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="pl-9 pr-4 py-2 bg-gray-100 border-0 rounded-lg text-sm w-48 focus:ring-2 focus:ring-truora/20 outline-none"
            />
            <svg className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <button
            onClick={refreshTickets}
            className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm border-0"
          >
            Actualizar
          </button>
          <button
            onClick={onCreateTicket}
            className="px-4 py-2 bg-truora text-white rounded-lg text-sm border-0 hover:bg-secondary flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Crear Ticket
          </button>
        </div>
      </div>

      {tickets.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No tienes tickets aún</h3>
          <p className="text-gray-500 mb-6">Crea tu primer ticket de soporte para recibir ayuda</p>
          <button
            onClick={onCreateTicket}
            className="px-6 py-3 bg-truora text-white rounded-xl font-medium border-0 hover:bg-secondary"
          >
            Crear mi primer ticket
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 text-gray-600 font-medium">Fecha</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-medium">Asunto</th>
                    <th className="text-center py-3 px-4 text-gray-600 font-medium">Prioridad</th>
                    <th className="text-center py-3 px-4 text-gray-600 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets
                    .filter(t => 
                      !searchText || 
                      t.titulo?.toLowerCase().includes(searchText.toLowerCase()) ||
                      t.descripcion?.toLowerCase().includes(searchText.toLowerCase()) ||
                      t.cliente?.toLowerCase().includes(searchText.toLowerCase()) ||
                      t.id?.includes(searchText)
                    )
                    .map((ticket) => (
                    <tr 
                      key={ticket.id} 
                      className={`border-t border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedTicket?.id === ticket.id ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      <td className="py-3 px-4 text-gray-500 text-xs whitespace-nowrap">
                        {new Date(ticket.fecha).toLocaleDateString('es-ES', { 
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
                        })}
                      </td>
                      <td className="py-3 px-4 text-gray-900 max-w-[200px] truncate">{ticket.titulo}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${getPriorityColor(ticket.clasificacion?.prioridad)}`}>
                          {ticket.clasificacion?.prioridad}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded text-xs ${
                          ticket.estado === 'resuelto' ? 'bg-green-100 text-green-700' :
                          ticket.estado === 'en_proceso' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {ticket.estado === 'resuelto' ? 'Resuelto' : 
                           ticket.estado === 'en_proceso' ? 'En proceso' : 'Pendiente'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 h-fit sticky top-24 shadow-sm">
            {selectedTicket ? (
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-gray-400 mb-1">Ticket #{selectedTicket.id}</div>
                  <h3 className="font-semibold text-lg text-truora">{selectedTicket.titulo}</h3>
                </div>

                <div className="text-sm text-gray-600">{selectedTicket.descripcion}</div>

                <div className="flex gap-2 text-xs">
                  <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{selectedTicket.cliente}</span>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <h4 className="text-sm font-medium text-truora mb-3">Clasificación</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-gray-50 rounded-lg p-2">
                      <div className="text-xs text-gray-500">Prioridad</div>
                      <span className={`text-sm font-bold ${
                        selectedTicket.clasificacion?.prioridad === 'P1' ? 'text-red-600' :
                        selectedTicket.clasificacion?.prioridad === 'P2' ? 'text-orange-600' :
                        selectedTicket.clasificacion?.prioridad === 'P3' ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {selectedTicket.clasificacion?.prioridad}
                      </span>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <div className="text-xs text-gray-500">Urgencia</div>
                      <span className={`text-sm font-medium ${getUrgencyColor(selectedTicket.clasificacion?.urgencia)}`}>
                        {selectedTicket.clasificacion?.urgencia}
                      </span>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 mt-3">
                    <div className="text-xs text-gray-500 mb-2">SLA</div>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Primera respuesta</span>
                        <span className="text-truora font-mono">{selectedTicket.clasificacion?.sla?.primera_respuesta}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Solución</span>
                        <span className="text-truora font-mono">{selectedTicket.clasificacion?.sla?.solucion}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 mt-3">
                    <div className="text-xs text-gray-500 mb-1">Estado actual</div>
                    <span className={`text-sm font-medium ${
                      selectedTicket.estado === 'resuelto' ? 'text-green-600' :
                      selectedTicket.estado === 'en_proceso' ? 'text-blue-600' : 'text-yellow-600'
                    }`}>
                      {selectedTicket.estado === 'resuelto' ? 'Resuelto' : 
                       selectedTicket.estado === 'en_proceso' ? 'En proceso' : 'Pendiente'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <p>Selecciona un ticket para ver detalles</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;


import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { getStoredTickets, saveTickets } from '../utils/storage';
import FeedbackSection from './FeedbackSection';
import Modal from './ui/Modal';
import Toast from './ui/Toast';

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

const getConfidenceColor = (conf) => {
  if (conf >= 0.8) return 'bg-green-500';
  if (conf >= 0.6) return 'bg-yellow-500';
  return 'bg-red-500';
};

const ImageGallery = ({ images }) => {
  const [selectedImage, setSelectedImage] = useState(null);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className="border-t border-gray-200 pt-4">
        <div className="text-xs text-gray-500 mb-2">Capturas adjuntas ({images.length})</div>
        <div className="grid grid-cols-3 gap-2">
          {images.map((img, index) => (
            <div 
              key={index} 
              className="relative cursor-pointer group"
              onClick={() => setSelectedImage(img)}
            >
              <img
                src={img.data}
                alt={img.name}
                className="w-full h-16 object-cover rounded-lg border border-gray-200 hover:border-truora transition-colors"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedImage && ReactDOM.createPortal(
        <div 
          className="fixed inset-0 bg-black/95 flex items-center justify-center p-4"
          style={{ zIndex: 99999 }}
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <img
              src={selectedImage.data}
              alt={selectedImage.name}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
            />
            <div className="absolute top-2 right-2 flex gap-2">
              <a
                href={selectedImage.data}
                download={selectedImage.name}
                className="p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100 transition-colors"
                onClick={e => e.stopPropagation()}
              >
                <svg className="w-5 h-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </a>
              <button
                onClick={() => setSelectedImage(null)}
                className="p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100 transition-colors border-0"
              >
                <svg className="w-5 h-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="text-white text-center mt-2 text-sm">{selectedImage.name}</p>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

const SupportDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filter, setFilter] = useState('todos');
  const [feedback, setFeedback] = useState(null);
  const [showCorrection, setShowCorrection] = useState(false);
  const [correction, setCorrection] = useState({ prioridad: '', urgencia: '' });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, ticketId: null });
  const [clearModal, setClearModal] = useState(false);
  const [toast, setToast] = useState({ isVisible: false, message: '', type: 'success' });
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    setTickets(getStoredTickets());
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ isVisible: true, message, type });
  };

  const refreshTickets = () => {
    setTickets(getStoredTickets());
    showToast('Tickets actualizados', 'info');
  };

  const updateTicketStatus = (id, estado) => {
    const updated = tickets.map(t => t.id === id ? { ...t, estado } : t);
    setTickets(updated);
    saveTickets(updated);
    if (selectedTicket?.id === id) {
      setSelectedTicket({ ...selectedTicket, estado });
    }
    const estadoText = estado === 'en_proceso' ? 'En proceso' : 'Resuelto';
    showToast(`Estado cambiado a "${estadoText}"`, 'success');
  };

  const handleConfirm = () => {
    if (!selectedTicket) return;
    setFeedback('confirmed');
    const updated = tickets.map(t => 
      t.id === selectedTicket.id ? { ...t, feedback: 'confirmed' } : t
    );
    setTickets(updated);
    saveTickets(updated);
    setSelectedTicket({ ...selectedTicket, feedback: 'confirmed' });
    showToast('Clasificación confirmada', 'success');
  };

  const handleCorrect = () => {
    setShowCorrection(true);
  };

  const submitCorrection = () => {
    if (!selectedTicket) return;
    setFeedback('corrected');

    const updatedClasificacion = {
      ...selectedTicket.clasificacion,
      prioridad: correction.prioridad || selectedTicket.clasificacion?.prioridad,
      urgencia: correction.urgencia || selectedTicket.clasificacion?.urgencia,
    };
    
    const updated = tickets.map(t => 
      t.id === selectedTicket.id 
        ? { ...t, feedback: 'corrected', correccion: correction, clasificacion: updatedClasificacion } 
        : t
    );
    setTickets(updated);
    saveTickets(updated);
    setSelectedTicket({ ...selectedTicket, feedback: 'corrected', correccion: correction, clasificacion: updatedClasificacion });
    setShowCorrection(false);
    showToast('Clasificación corregida', 'success');
  };

  const confirmDeleteTicket = () => {
    const id = deleteModal.ticketId;
    const updated = tickets.filter(t => t.id !== id);
    setTickets(updated);
    saveTickets(updated);
    if (selectedTicket?.id === id) setSelectedTicket(null);
    showToast('Ticket eliminado', 'success');
  };

  const confirmClearHistory = () => {
    setTickets([]);
    saveTickets([]);
    setSelectedTicket(null);
    showToast('Historial limpiado', 'success');
  };

  const filteredTickets = tickets
    .filter(t => {
      if (searchText) {
        const search = searchText.toLowerCase();
        const matchesSearch = 
          t.titulo?.toLowerCase().includes(search) ||
          t.descripcion?.toLowerCase().includes(search) ||
          t.cliente?.toLowerCase().includes(search) ||
          t.id?.includes(searchText) ||
          t.creadoPor?.toLowerCase().includes(search);
        if (!matchesSearch) return false;
      }
      if (filter === 'todos' || filter === 'prioridad') return true;
      if (filter === 'pendiente') return t.estado === 'pendiente' || !t.estado;
      if (filter === 'revision') return t.feedback && !t.estado?.includes('resuelto');
      return t.estado === filter;
    })
    .sort((a, b) => {
      if (filter === 'prioridad') {
        const prioridadOrder = { 'P1': 1, 'P2': 2, 'P3': 3, 'P4': 4 };
        const prioA = prioridadOrder[a.clasificacion?.prioridad] || 5;
        const prioB = prioridadOrder[b.clasificacion?.prioridad] || 5;
        return prioA - prioB;
      }
      return 0;
    });

  const stats = {
    total: tickets.length,
    pendientes: tickets.filter(t => !t.estado || t.estado === 'pendiente').length,
    criticos: tickets.filter(t => t.clasificacion?.prioridad === 'P1').length,
  };

  return (
    <div className="space-y-6">
      <Toast 
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, isVisible: false })}
      />

      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, ticketId: null })}
        onConfirm={confirmDeleteTicket}
        title="Eliminar ticket"
        message="¿Estás seguro de que deseas eliminar este ticket? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        type="danger"
      />

      <Modal
        isOpen={clearModal}
        onClose={() => setClearModal(false)}
        onConfirm={confirmClearHistory}
        title="Limpiar historial"
        message="¿Estás seguro de que deseas eliminar todos los tickets? Esta acción no se puede deshacer."
        confirmText="Eliminar todo"
        cancelText="Cancelar"
        type="danger"
      />

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-2xl font-bold text-truora">{stats.total}</div>
          <div className="text-sm text-gray-500">Total tickets</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-2xl font-bold text-yellow-600">{stats.pendientes}</div>
          <div className="text-sm text-gray-500">Pendientes</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="text-2xl font-bold text-red-600">{stats.criticos}</div>
          <div className="text-sm text-gray-500">Críticos (P1)</div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar tickets..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm w-56 focus:ring-2 focus:ring-truora/20 outline-none"
          />
          <svg className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <span className="text-gray-500 text-sm">Filtrar:</span>
        {['todos', 'pendiente', 'en_proceso', 'resuelto', 'prioridad'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-all border-0 ${
              filter === f 
                ? 'bg-truora text-white' 
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {f === 'todos' ? 'Todos' : f === 'pendiente' ? 'Pendientes' : f === 'en_proceso' ? 'En proceso' : f === 'prioridad' ? 'Por prioridad' : 'Resueltos'}
          </button>
        ))}
        <button
          onClick={refreshTickets}
          className="ml-auto px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm border-0"
        >
          Actualizar
        </button>
        {tickets.length > 0 && (
          <button
            onClick={() => setClearModal(true)}
            className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-500 hover:text-white rounded-lg text-sm border-0"
          >
            Limpiar todo
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Fecha</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Cliente</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Asunto</th>
                  <th className="text-center py-3 px-4 text-gray-600 font-medium">Prioridad</th>
                  <th className="text-center py-3 px-4 text-gray-600 font-medium">Urgencia</th>
                  <th className="text-center py-3 px-4 text-gray-600 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      No hay tickets {filter !== 'todos' ? 'con este filtro' : ''}
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((ticket) => (
                    <tr 
                      key={ticket.id} 
                      className={`border-t border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedTicket?.id === ticket.id ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => {
                        setSelectedTicket(ticket);
                        setFeedback(ticket.feedback);
                        setShowCorrection(false);
                        setCorrection({ prioridad: '', urgencia: '' });
                      }}
                    >
                      <td className="py-3 px-4 text-gray-500 text-xs whitespace-nowrap">
                        {new Date(ticket.fecha).toLocaleDateString('es-ES', { 
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
                        })}
                      </td>
                      <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{ticket.cliente}</td>
                      <td className="py-3 px-4 text-gray-900 max-w-[200px] truncate">
                        <div className="flex items-center gap-2">
                          {ticket.titulo}
                          {ticket.imagenes?.length > 0 && (
                            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${getPriorityColor(ticket.clasificacion?.prioridad)}`}>
                          {ticket.clasificacion?.prioridad}
                        </span>
                      </td>
                      <td className={`py-3 px-4 text-center text-sm font-medium ${getUrgencyColor(ticket.clasificacion?.urgencia)}`}>
                        {ticket.clasificacion?.urgencia}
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 h-fit sticky top-24 shadow-sm max-h-[calc(100vh-120px)] overflow-y-auto">
          {selectedTicket ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-gray-400 mb-1">Ticket #{selectedTicket.id}</div>
                  <h3 className="font-semibold text-lg text-truora">{selectedTicket.titulo}</h3>
                </div>
                <button
                  onClick={() => setDeleteModal({ isOpen: true, ticketId: selectedTicket.id })}
                  className="text-gray-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-lg transition-all border-0"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <div className="text-sm text-gray-600">{selectedTicket.descripcion}</div>

              <div className="flex gap-2 text-xs">
                <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{selectedTicket.cliente}</span>
                <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{selectedTicket.porcentaje_usuarios_afectados}% afectados</span>
              </div>

              <ImageGallery images={selectedTicket.imagenes} />

              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-medium text-truora mb-3">Clasificación IA</h4>
                <div className="bg-gray-50 rounded-lg p-3 mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">Confianza del modelo</span>
                    <span className="text-gray-900">{Math.round((selectedTicket.clasificacion?.confianza || 0) * 100)}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getConfidenceColor(selectedTicket.clasificacion?.confianza)} transition-all`}
                      style={{ width: `${(selectedTicket.clasificacion?.confianza || 0) * 100}%` }}
                    />
                  </div>
                </div>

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
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="text-xs text-gray-500">Impacto</div>
                    <span className="text-sm text-gray-900">{selectedTicket.clasificacion?.impacto}</span>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="text-xs text-gray-500">Categoría</div>
                    <span className="text-sm text-gray-700">{selectedTicket.clasificacion?.categoria}</span>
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

                <div className="bg-gray-50 rounded-lg p-3 mt-3 border-l-4 border-truora">
                  <div className="text-xs text-gray-500 mb-1">Razonamiento</div>
                  <p className="text-xs text-gray-700">{selectedTicket.clasificacion?.razonamiento}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="text-xs text-gray-500 mb-2">Cambiar estado</div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateTicketStatus(selectedTicket.id, 'en_proceso')}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all border-0 ${
                      selectedTicket.estado === 'en_proceso' 
                        ? 'bg-truora text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-truora hover:text-white'
                    }`}
                  >
                    En proceso
                  </button>
                  <button
                    onClick={() => updateTicketStatus(selectedTicket.id, 'resuelto')}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all border-0 ${
                      selectedTicket.estado === 'resuelto' 
                        ? 'bg-truora text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-truora hover:text-white'
                    }`}
                  >
                    Resuelto
                  </button>
                </div>
              </div>
              <FeedbackSection
                feedback={feedback}
                showCorrection={showCorrection}
                correction={correction}
                setCorrection={setCorrection}
                onConfirm={handleConfirm}
                onCorrect={handleCorrect}
                onSubmitCorrection={submitCorrection}
              />

              {selectedTicket.correccion && (
                <div className="bg-yellow-50 border-l-4 border-yellow-500 rounded-lg p-3">
                  <div className="text-xs text-yellow-700 font-medium mb-1">Corrección aplicada</div>
                  <p className="text-xs text-gray-700">
                    {selectedTicket.correccion.prioridad && `Prioridad: ${selectedTicket.correccion.prioridad}`}
                    {selectedTicket.correccion.prioridad && selectedTicket.correccion.urgencia && ' | '}
                    {selectedTicket.correccion.urgencia && `Urgencia: ${selectedTicket.correccion.urgencia}`}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <p>Selecciona un ticket para ver detalles</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupportDashboard;

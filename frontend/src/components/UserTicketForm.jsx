import React, { useState, useEffect } from 'react';
import ClientInfo from './ClientInfo';
import Dropdown from './ui/Dropdown';
import ImageUpload from './ui/ImageUpload';
import { fetchClientes, fetchClienteInfo, clasificarTicket } from '../services/api';
import { getStoredTickets, saveTickets } from '../utils/storage';

const FloatingInput = ({ label, type = 'text', value, onChange, required }) => {
  return (
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder=" "
        className="peer w-full px-4 py-3 pt-6 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 placeholder-transparent focus:border-truora focus:ring-2 focus:ring-truora/20 outline-none transition-all"
      />
      <label className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm transition-all duration-200 pointer-events-none peer-focus:top-3 peer-focus:text-xs peer-focus:text-truora peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-truora">
        {label}
      </label>
    </div>
  );
};

const FloatingTextarea = ({ label, value, onChange, required, rows = 4 }) => {
  return (
    <div className="relative">
      <textarea
        value={value}
        onChange={onChange}
        required={required}
        placeholder=" "
        rows={rows}
        className="peer w-full px-4 py-3 pt-6 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 placeholder-transparent focus:border-truora focus:ring-2 focus:ring-truora/20 outline-none transition-all resize-none"
      />
      <label className="absolute left-4 top-4 text-gray-500 text-sm transition-all duration-200 pointer-events-none peer-focus:top-1 peer-focus:text-xs peer-focus:text-truora peer-[:not(:placeholder-shown)]:top-1 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-truora">
        {label}
      </label>
    </div>
  );
};

const RangeSlider = ({ label, value, onChange, min = 0, max = 100 }) => {
  const percentage = ((value - min) / (max - min)) * 100;
  
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-gray-600">{label}</label>
        <span className="text-lg font-bold text-truora">{value}%</span>
      </div>
      <div className="relative">
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-truora to-secondary transition-all duration-200"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={onChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
      <div className="flex justify-between text-xs text-gray-400">
        <span>Solo yo</span>
        <span>Algunos</span>
        <span>Todos</span>
      </div>
    </div>
  );
};

const UserTicketForm = ({ user, onBack }) => {
  const [clientes, setClientes] = useState([]);
  const [clienteInfo, setClienteInfo] = useState(null);
  const [formData, setFormData] = useState({
    cliente: '',
    titulo: '',
    descripcion: '',
    porcentaje_usuarios_afectados: 50
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState(null);
  const [ticketData, setTicketData] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchClientes()
      .then(res => setClientes(res.data))
      .catch(err => console.error('Error loading clients:', err));
  }, []);

  useEffect(() => {
    if (formData.cliente) {
      fetchClienteInfo(formData.cliente)
        .then(res => setClienteInfo(res.data))
        .catch(err => console.error('Error loading client info:', err));
    } else {
      setClienteInfo(null);
    }
  }, [formData.cliente]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await clasificarTicket(formData);
      
      const imagesBase64 = await Promise.all(
        images.map(async (img) => {
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              resolve({
                name: img.name,
                data: reader.result,
              });
            };
            reader.readAsDataURL(img.file);
          });
        })
      );

      const newTicket = {
        id: Date.now().toString(),
        fecha: new Date().toISOString(),
        cliente: formData.cliente,
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        porcentaje_usuarios_afectados: formData.porcentaje_usuarios_afectados,
        clasificacion: res.data,
        feedback: null,
        estado: 'pendiente',
        creadoPor: user.email,
        imagenes: imagesBase64,
      };
      
      const tickets = getStoredTickets();
      saveTickets([newTicket, ...tickets]);
      
      setTicketId(newTicket.id);
      setTicketData(newTicket);
      setSubmitted(true);
      
    } catch (err) {
      console.error('Error:', err);
      alert('Error al crear el ticket. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleNewTicket = () => {
    setSubmitted(false);
    setTicketId(null);
    setTicketData(null);
    setCopied(false);
    setImages([]);
    setFormData({
      cliente: '',
      titulo: '',
      descripcion: '',
      porcentaje_usuarios_afectados: 50
    });
  };

  const copyTicketId = () => {
    navigator.clipboard.writeText(ticketId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center shadow-lg">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-truora mb-2">¡Ticket Creado Exitosamente!</h2>
          <p className="text-gray-500 mb-4">
            Tu solicitud ha sido radicada. Un ingeniero de soporte la revisará pronto.
          </p>
          
          <div className="bg-gradient-to-r from-truora to-secondary rounded-xl p-6 mb-6 text-white">
            <div className="text-sm opacity-80 mb-1">Número de ticket</div>
            <div className="flex items-center justify-center gap-3">
              <span className="text-3xl font-mono font-bold">#{ticketId}</span>
              <button
                onClick={copyTicketId}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors border-0"
                title="Copiar número de ticket"
              >
                {copied ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                )}
              </button>
            </div>
            {copied && <p className="text-xs mt-2 opacity-80">¡Copiado!</p>}
          </div>

          {ticketData?.clasificacion && (
            <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
              <h3 className="text-sm font-semibold text-truora mb-3 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Información de tu ticket
              </h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="text-xs text-gray-500 mb-1">Prioridad asignada</div>
                  <span className={`font-bold ${
                    ticketData.clasificacion.prioridad === 'P1' ? 'text-red-600' :
                    ticketData.clasificacion.prioridad === 'P2' ? 'text-orange-600' :
                    ticketData.clasificacion.prioridad === 'P3' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {ticketData.clasificacion.prioridad}
                  </span>
                </div>
                <div className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="text-xs text-gray-500 mb-1">Urgencia</div>
                  <span className={`font-medium ${
                    ticketData.clasificacion.urgencia === 'Crítica' ? 'text-red-600' :
                    ticketData.clasificacion.urgencia === 'Alta' ? 'text-orange-600' :
                    ticketData.clasificacion.urgencia === 'Media' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {ticketData.clasificacion.urgencia}
                  </span>
                </div>
                <div className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="text-xs text-gray-500 mb-1">Primera respuesta</div>
                  <span className="font-mono text-truora">{ticketData.clasificacion.sla?.primera_respuesta}</span>
                </div>
                <div className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="text-xs text-gray-500 mb-1">Tiempo de solución</div>
                  <span className="font-mono text-truora">{ticketData.clasificacion.sla?.solucion}</span>
                </div>
              </div>
              <div className="mt-3 bg-white rounded-lg p-3 border border-gray-200">
                <div className="text-xs text-gray-500 mb-1">Categoría</div>
                <span className="text-gray-700">{ticketData.clasificacion.categoria}</span>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-left">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <div className="text-blue-800 font-medium mb-1">¿Qué sigue?</div>
                <p className="text-sm text-gray-600">
                  Recibirás una primera respuesta dentro del tiempo indicado. Guarda tu número de ticket para dar seguimiento.
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            {onBack && (
              <button
                onClick={onBack}
                className="px-6 py-4 bg-gray-100  rounded-xl font-semibold transition-all text-gray-700 "
              >
                Volver al panel
              </button>
            )}
            <button
              onClick={handleNewTicket}
              className="px-6 py-4 bg-truora hover:bg-secondary rounded-xl font-semibold transition-all text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border-0"
            >
              Crear otro ticket
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-truora to-secondary p-6 text-white">
          <h2 className="text-xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            Nuevo Ticket de Soporte
          </h2>
          <p className="text-white/70 mt-1 text-sm">Completa el formulario para reportar tu incidencia</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-truora">
              <span className="w-6 h-6 bg-truora text-white rounded-full flex items-center justify-center text-xs">1</span>
              Identificación
            </div>
            
            <Dropdown
              value={formData.cliente}
              onChange={(e) => setFormData({...formData, cliente: e.target.value})}
              options={clientes}
              placeholder=""
              required
              label="Seleccionar empresa"
            />

            {clienteInfo && <ClientInfo clienteInfo={clienteInfo} />}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-truora">
              <span className="w-6 h-6 bg-truora text-white rounded-full flex items-center justify-center text-xs">2</span>
              Descripción del problema
            </div>

            <FloatingInput
              label="Asunto"
              value={formData.titulo}
              onChange={(e) => setFormData({...formData, titulo: e.target.value})}
              required
            />

            <FloatingTextarea
              label="Describe el problema en detalle"
              value={formData.descripcion}
              onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
              required
              rows={5}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-truora">
              <span className="w-6 h-6 bg-truora text-white rounded-full flex items-center justify-center text-xs">3</span>
              Capturas de pantalla (opcional)
            </div>

            <ImageUpload 
              images={images}
              onChange={setImages}
              maxImages={5}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-truora">
              <span className="w-6 h-6 bg-truora text-white rounded-full flex items-center justify-center text-xs">4</span>
              Nivel de impacto
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <RangeSlider
                label="¿Qué porcentaje de usuarios está afectado?"
                value={formData.porcentaje_usuarios_afectados}
                onChange={(e) => setFormData({...formData, porcentaje_usuarios_afectados: parseInt(e.target.value)})}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-truora to-secondary hover:from-secondary hover:to-truora rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl text-white transform hover:-translate-y-0.5 disabled:transform-none border-0"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                Enviando ticket...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                Enviar Ticket
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserTicketForm;

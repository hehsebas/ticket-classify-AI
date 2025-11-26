import React from 'react';

const getStatusClass = (status) => {
  if (status?.includes('Riesgo')) return 'text-red-600';
  if (status?.includes('Crítico')) return 'text-red-700';
  if (status?.includes('Integración')) return 'text-yellow-600';
  return 'text-green-600';
};

const ClientInfo = ({ clienteInfo }) => {
  if (!clienteInfo) return null;

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-500">MRR</span>
        <span className="text-green-600 font-mono font-medium">${clienteInfo.mrr?.toLocaleString()} USD</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Caso de uso</span>
        <span className="text-gray-700 text-right max-w-[200px]">{clienteInfo.caso_uso}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Estado</span>
        <span className={getStatusClass(clienteInfo.estado)}>{clienteInfo.estado}</span>
      </div>
    </div>
  );
};

export default ClientInfo;

export const getConfidenceColor = (conf) => {
  if (conf >= 0.8) return 'bg-green-500';
  if (conf >= 0.6) return 'bg-yellow-500';
  return 'bg-red-500';
};

export const getPriorityColor = (priority) => {
  const colors = {
    'P1': 'bg-red-600 text-white',
    'P2': 'bg-orange-500 text-white',
    'P3': 'bg-yellow-500 text-black',
    'P4': 'bg-green-500 text-white'
  };
  return colors[priority] || 'bg-gray-500 text-white';
};

export const getUrgencyColor = (urgency) => {
  const colors = {
    'Crítica': 'text-red-400',
    'Alta': 'text-orange-400',
    'Media': 'text-yellow-400',
    'Baja': 'text-green-400'
  };
  return colors[urgency] || 'text-gray-400';
};

export const getStatusClass = (status) => {
  if (status?.includes('Riesgo')) return 'text-red-400';
  if (status?.includes('Crítico')) return 'text-red-500';
  if (status?.includes('Integración')) return 'text-yellow-400';
  return 'text-green-400';
};


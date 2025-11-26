import React from 'react';
import Dropdown from './ui/Dropdown';

const FeedbackSection = ({ 
  feedback, 
  showCorrection, 
  correction, 
  setCorrection,
  onConfirm, 
  onCorrect, 
  onSubmitCorrection 
}) => {
  const prioridadOptions = [
    { value: 'P1', label: 'P1 - Crítica' },
    { value: 'P2', label: 'P2 - Alta' },
    { value: 'P3', label: 'P3 - Media' },
    { value: 'P4', label: 'P4 - Baja' },
  ];

  const urgenciaOptions = [
    { value: 'Crítica', label: 'Crítica' },
    { value: 'Alta', label: 'Alta' },
    { value: 'Media', label: 'Media' },
    { value: 'Baja', label: 'Baja' },
  ];

  return (
    <div className="border-t border-gray-200 pt-4">
      <h3 className="text-xs font-medium text-gray-600 mb-3">Feedback</h3>
      
      {!feedback && !showCorrection && (
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 py-2 bg-gray-100 hover:bg-truora hover:text-white rounded-lg font-medium transition-all text-gray-700 text-xs"
          >
            Confirmar
          </button>
          <button
            onClick={onCorrect}
            className="flex-1 py-2 bg-gray-100 hover:bg-truora hover:text-white rounded-lg font-medium transition-all text-gray-700 text-sm"
          >
            Corregir
          </button>
        </div>
      )}

      {showCorrection && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Dropdown
              label="Prioridad"
              value={correction.prioridad}
              onChange={(e) => setCorrection({...correction, prioridad: e.target.value})}
              options={prioridadOptions}
              placeholder=""
            />
            <Dropdown
              label="Urgencia"
              value={correction.urgencia}
              onChange={(e) => setCorrection({...correction, urgencia: e.target.value})}
              options={urgenciaOptions}
              placeholder=""
            />
          </div>
          <button
            onClick={onSubmitCorrection}
            className="w-full py-2 bg-truora hover:bg-truora/80 rounded-lg font-medium transition-all text-white text-sm"
          >
            Enviar Corrección
          </button>
        </div>
      )}

      {feedback === 'confirmed' && (
        <div className="flex items-center justify-center gap-2 py-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          Clasificación confirmada
        </div>
      )}

      {feedback === 'corrected' && (
        <div className="flex items-center justify-center gap-2 py-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700 text-sm">
          Clasificación corregida - Feedback registrado
        </div>
      )}
    </div>
  );
};

export default FeedbackSection;

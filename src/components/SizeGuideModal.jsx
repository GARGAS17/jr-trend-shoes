import React, { useState, useMemo } from 'react';
import { X, Ruler, Info, ChevronRight } from 'lucide-react';
import { SIZE_TABLES } from '../lib/helpers.js';

export default function SizeGuideModal(props) {
  if (!props.isOpen) return null;
  return <SizeGuideModalContent key={props.initialGender || 'Hombre'} {...props} />;
}

function SizeGuideModalContent({
  onClose,
  initialGender = 'Hombre',
  availableSizes = null,
  selectedSize = null,
  onSelectSize = null,
}) {
  const [tab, setTab] = useState(initialGender === 'Mujer' ? 'dama' : 'caballero');
  const [unit, setUnit] = useState('CM'); // 'CM' | 'IN'
  const [highlightSystem, setHighlightSystem] = useState('CO'); // 'CO' | 'US' | 'EUR'
  const [footInput, setFootInput] = useState('');
  const [showHowToMeasure, setShowHowToMeasure] = useState(false);

  const rows = SIZE_TABLES[tab] || SIZE_TABLES.caballero;

  const recommendedRow = useMemo(() => {
    const val = parseFloat(String(footInput).replace(',', '.'));
    if (Number.isNaN(val) || val <= 0) return null;
    const cmVal = unit === 'IN' ? val * 2.54 : val;
    if (cmVal < 19 || cmVal > 32) return null;
    const exactOrNext = rows.find((r) => r.cm >= cmVal - 0.15);
    return exactOrNext || rows[rows.length - 1];
  }, [footInput, unit, rows]);

  const formatLength = (cm) => {
    if (unit === 'IN') return (cm / 2.54).toFixed(1) + '"';
    return String(cm).replace('.', ',') + ' cm';
  };

  const resolveSelectableSize = (row) => {
    if (!availableSizes || availableSizes.length === 0) return row.selectSizes[0];
    const match = row.selectSizes.find((sz) => availableSizes.includes(String(sz)));
    return match || null;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-neutral-900" />
            <h2 className="text-base sm:text-lg font-extrabold text-neutral-950">
              Guía de tallas oficial
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors"
            aria-label="Cerrar guía de tallas"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {/* Pestañas Caballero / Dama */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#F5F5F7] rounded-2xl">
            <button
              type="button"
              onClick={() => setTab('caballero')}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                tab === 'caballero'
                  ? 'bg-neutral-950 text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Caballero
            </button>
            <button
              type="button"
              onClick={() => setTab('dama')}
              className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                tab === 'dama'
                  ? 'bg-neutral-950 text-white shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Dama
            </button>
          </div>

          {/* Sistema principal + Unidad CM / IN */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-500 font-medium">Sistema:</span>
              {['CO', 'US', 'EUR'].map((sys) => (
                <button
                  key={sys}
                  type="button"
                  onClick={() => setHighlightSystem(sys)}
                  className={`px-2.5 py-1 rounded-full font-bold border transition-colors ${
                    highlightSystem === sys
                      ? 'bg-neutral-950 text-white border-neutral-950'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  {sys}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-[#F5F5F7] p-0.5 rounded-full">
              {['CM', 'IN'].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`px-3 py-1 rounded-full font-bold transition-colors ${
                    unit === u ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-500'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          {/* Calculadora rápida */}
          <div className="p-3.5 rounded-2xl bg-[#F5F5F7] space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-bold text-neutral-800">
                Calculadora rápida · ¿Cuánto mide tu pie? ({unit})
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.5"
                  placeholder={unit === 'CM' ? 'Ej: 26.5' : 'Ej: 10.4'}
                  value={footInput}
                  onChange={(e) => setFootInput(e.target.value)}
                  className="w-28 bg-white border border-neutral-200 rounded-xl px-3 py-1.5 text-xs font-bold outline-none focus:border-neutral-950"
                />
                {footInput && (
                  <button
                    type="button"
                    onClick={() => setFootInput('')}
                    className="text-[11px] font-semibold text-neutral-500 hover:text-neutral-900"
                  >
                    Borrar
                  </button>
                )}
              </div>
            </div>
            {recommendedRow && (
              <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl font-medium">
                Talla recomendada: <strong>CO {recommendedRow.co}</strong> (US {recommendedRow.us} · EUR{' '}
                {recommendedRow.eur})
              </p>
            )}
          </div>

          {/* Tabla exacta */}
          <div className="border border-neutral-200 rounded-2xl overflow-hidden">
            <table className="w-full text-center text-xs sm:text-sm">
              <thead className="bg-[#F5F5F7] text-neutral-600 font-bold text-[11px] uppercase">
                <tr>
                  <th
                    className={`py-3 px-2 ${
                      highlightSystem === 'CO' ? 'text-neutral-950 bg-neutral-200/70' : ''
                    }`}
                  >
                    CO
                  </th>
                  <th
                    className={`py-3 px-2 ${
                      highlightSystem === 'US' ? 'text-neutral-950 bg-neutral-200/70' : ''
                    }`}
                  >
                    US
                  </th>
                  <th
                    className={`py-3 px-2 ${
                      highlightSystem === 'EUR' ? 'text-neutral-950 bg-neutral-200/70' : ''
                    }`}
                  >
                    EUR
                  </th>
                  <th className="py-3 px-2">{unit}</th>
                  {onSelectSize && <th className="py-3 px-2">Acción</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {rows.map((row) => {
                  const isRecommended = recommendedRow && recommendedRow.co === row.co;
                  const chosenSize = resolveSelectableSize(row);
                  const isSelected = selectedSize && row.selectSizes.includes(String(selectedSize));
                  const isAvailable = Boolean(chosenSize);

                  return (
                    <tr
                      key={row.co}
                      className={`transition-colors ${
                        isRecommended
                          ? 'bg-emerald-50/90'
                          : isSelected
                          ? 'bg-neutral-100'
                          : 'hover:bg-neutral-50'
                      }`}
                    >
                      <td
                        className={`py-3 px-2 font-black ${
                          highlightSystem === 'CO' ? 'text-neutral-950' : 'text-neutral-700'
                        }`}
                      >
                        {row.co}
                      </td>
                      <td
                        className={`py-3 px-2 font-semibold ${
                          highlightSystem === 'US' ? 'text-neutral-950 font-black' : 'text-neutral-600'
                        }`}
                      >
                        {row.us}
                      </td>
                      <td
                        className={`py-3 px-2 font-semibold ${
                          highlightSystem === 'EUR' ? 'text-neutral-950 font-black' : 'text-neutral-600'
                        }`}
                      >
                        {row.eur}
                      </td>
                      <td className="py-3 px-2 font-bold text-neutral-900">
                        {formatLength(row.cm)}
                      </td>
                      {onSelectSize && (
                        <td className="py-2 px-2">
                          <button
                            type="button"
                            disabled={!isAvailable}
                            onClick={() => {
                              if (!chosenSize) return;
                              onSelectSize(chosenSize);
                              onClose();
                            }}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                              !isAvailable
                                ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                                : isSelected
                                ? 'bg-emerald-600 text-white'
                                : 'bg-neutral-950 hover:bg-neutral-800 text-white'
                            }`}
                          >
                            {!isAvailable ? 'Agotada' : isSelected ? 'Elegida' : 'Elegir'}
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-950 leading-relaxed flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              <strong>Importante:</strong> En Colombia trabajamos la talla <strong>CO</strong>. En la
              lengüeta interna del zapato suele venir marcada la equivalencia <strong>EUR</strong> (por
              ejemplo, un 39 CO de caballero equivale a 42 EUR).
            </span>
          </div>

          {/* Desplegable: ¿Cómo medir tu pie? */}
          <div className="border border-neutral-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowHowToMeasure((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-neutral-900 bg-neutral-50 hover:bg-neutral-100 transition-colors"
            >
              <span>¿Cómo medir tu pie?</span>
              <ChevronRight
                className={`w-4 h-4 transition-transform ${showHowToMeasure ? 'rotate-90' : ''}`}
              />
            </button>
            {showHowToMeasure && (
              <div className="p-4 text-xs text-neutral-600 space-y-3 bg-white">
                <svg viewBox="0 0 320 90" className="w-full h-24 bg-[#F5F5F7] rounded-xl p-2">
                  <line x1="40" y1="15" x2="40" y2="75" stroke="#18181B" strokeWidth="3" />
                  <path
                    d="M44 65 C60 66 150 67 230 62 C255 60 264 46 250 38 C236 30 185 38 145 36 C110 34 80 26 54 34 C44 38 42 54 44 65 Z"
                    fill="#D4D4D8"
                    stroke="#52525B"
                    strokeWidth="2"
                  />
                  <line
                    x1="44"
                    y1="78"
                    x2="256"
                    y2="78"
                    stroke="#16A34A"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                  <text x="150" y="74" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">
                    Mide del talón a la punta del dedo más largo (CM)
                  </text>
                </svg>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Coloca una hoja de papel en el piso pegada a la pared.</li>
                  <li>Apoya tu talón contra la pared y marca la punta de tu dedo más largo.</li>
                  <li>Mide la distancia en centímetros y compárala en la tabla superior.</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { RESOURCE_LIST } from '../constants/resources';

export default function TariffsModal({ isOpen, onClose, tariffs, onSaveTariffs }) {
  const [draft, setDraft] = useState(tariffs);

  useEffect(() => {
    if (isOpen) {
      setDraft(tariffs);
    }
  }, [isOpen, tariffs]);

  if (!isOpen) return null;

  const handleRateChange = (id, value) => {
    setDraft((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        rate: value === '' ? '' : Math.max(0, parseFloat(value)),
      },
    }));
  };

  const handleTypeChange = (id, isFixed) => {
    setDraft((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isFixed,
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = {};
    for (const key of Object.keys(draft)) {
      cleaned[key] = {
        rate: Number(draft[key].rate) || 0,
        isFixed: Boolean(draft[key].isFixed),
      };
    }
    onSaveTariffs(cleaned);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-window modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Настройка тарифов</h2>
            <p className="modal-subtitle">
              Новые тарифы применяются ко всем будущим расчётам показаний
            </p>
          </div>
          <button type="button" className="btn-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="tariffs-list">
            {RESOURCE_LIST.map((res) => {
              const current = draft[res.id] || { rate: res.defaultTariff, isFixed: res.isFixed };
              return (
                <div key={res.id} className="tariff-row">
                  <div className="tariff-info">
                    <span className="tariff-icon">{res.icon}</span>
                    <div>
                      <strong>{res.name}</strong>
                      <span className="tariff-unit">
                        Единица: {current.isFixed ? 'Фикс. за месяц' : `1 ${res.unit}`}
                      </span>
                    </div>
                  </div>

                  <div className="tariff-controls">
                    <select
                      value={current.isFixed ? 'fixed' : 'meter'}
                      onChange={(e) => handleTypeChange(res.id, e.target.value === 'fixed')}
                      aria-label={`Тип тарифа для ${res.name}`}
                    >
                      <option value="meter">По счётчику</option>
                      <option value="fixed">Фиксированный</option>
                    </select>

                    <div className="tariff-input-wrap">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={current.rate}
                        onChange={(e) => handleRateChange(res.id, e.target.value)}
                        required
                      />
                      <span>сум</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary">
              Сохранить тарифы
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

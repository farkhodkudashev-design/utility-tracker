import React, { useState, useEffect, useMemo } from 'react';
import { RESOURCE_CONFIG, RESOURCE_LIST } from '../constants/resources';
import { formatCurrency, formatNumber, getCurrentMonthKey } from '../utils/formatters';

export default function ReadingModal({
  isOpen,
  onClose,
  onSave,
  initialResourceId,
  tariffs,
  readings,
}) {
  const [resourceId, setResourceId] = useState('electricity');
  const [month, setMonth] = useState(getCurrentMonthKey());
  const [dueDate, setDueDate] = useState('');
  const [previousValue, setPreviousValue] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [error, setError] = useState('');

  const lastRecordedValue = useMemo(() => {
    const resourceReadings = readings
      .filter((r) => r.resourceId === resourceId)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    return resourceReadings.length > 0 ? resourceReadings[0].currentValue : 0;
  }, [readings, resourceId]);

  useEffect(() => {
    if (isOpen) {
      const targetResource = initialResourceId || 'electricity';
      setResourceId(targetResource);
      const currentMonth = getCurrentMonthKey();
      setMonth(currentMonth);
      setDueDate(`${currentMonth}-25`);
      setIsPaid(false);
      setError('');
    }
  }, [isOpen, initialResourceId]);

  useEffect(() => {
    setPreviousValue(String(lastRecordedValue));
    setCurrentValue('');
    setError('');
  }, [resourceId, lastRecordedValue, isOpen]);

  const resource = RESOURCE_CONFIG[resourceId];
  const tariff = tariffs[resourceId];

  const calculated = useMemo(() => {
    if (tariff?.isFixed) {
      return { consumption: 1, cost: Number(tariff.rate) || 0 };
    }
    const prev = parseFloat(previousValue);
    const curr = parseFloat(currentValue);
    if (isNaN(prev) || isNaN(curr) || curr < prev) {
      return { consumption: 0, cost: 0 };
    }
    const consumption = Number((curr - prev).toFixed(3));
    const cost = consumption * (Number(tariff?.rate) || 0);
    return { consumption, cost };
  }, [previousValue, currentValue, tariff]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!tariff.isFixed) {
      const prev = parseFloat(previousValue);
      const curr = parseFloat(currentValue);

      if (isNaN(prev) || prev < 0) {
        setError('Укажите корректные предыдущие показания.');
        return;
      }
      if (isNaN(curr)) {
        setError('Введите текущие показания счётчика.');
        return;
      }
      if (curr < prev) {
        setError(
          `Ошибка: текущие показания (${curr}) не могут быть меньше предыдущих (${prev})!`
        );
        return;
      }
    }

    onSave({
      resourceId,
      month,
      dueDate: dueDate || `${month}-25`,
      previousValue: tariff.isFixed ? 0 : parseFloat(previousValue),
      currentValue: tariff.isFixed ? 0 : parseFloat(currentValue),
      consumption: calculated.consumption,
      rateSnapshot: tariff.rate,
      cost: calculated.cost,
      isPaid,
    });

    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Внести показания и счёт</h2>
          <button type="button" className="btn-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Коммунальный ресурс</label>
            <div className="resource-selector-grid">
              {RESOURCE_LIST.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`resource-pill ${resourceId === item.id ? 'active' : ''}`}
                  style={{ '--pill-color': item.color }}
                  onClick={() => setResourceId(item.id)}
                >
                  <span>{item.icon}</span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reading-month">Расчётный месяц</label>
              <input
                id="reading-month"
                type="month"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value);
                  setDueDate(`${e.target.value}-25`);
                }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reading-due">Оплатить до</label>
              <input
                id="reading-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>
          </div>

          {!tariff.isFixed ? (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="prev-val">Предыдущие ({resource.unit})</label>
                <input
                  id="prev-val"
                  type="number"
                  step="any"
                  min="0"
                  value={previousValue}
                  onChange={(e) => setPreviousValue(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="curr-val">Текущие ({resource.unit})</label>
                <input
                  id="curr-val"
                  type="number"
                  step="any"
                  min="0"
                  placeholder={`> ${previousValue || 0}`}
                  value={currentValue}
                  onChange={(e) => setCurrentValue(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </div>
          ) : (
            <div className="info-banner">
              Для услуги <strong>{resource.name}</strong> установлен фиксированный ежемесячный платёж.
            </div>
          )}

          {error && <div className="form-error-alert">⚠️ {error}</div>}

          <div className="calculation-preview">
            <div>
              <span>Расход за период:</span>
              <strong>
                {tariff.isFixed
                  ? 'Фикс. тариф'
                  : `${formatNumber(calculated.consumption)} ${resource.unit}`}
              </strong>
            </div>
            <div>
              <span>Тариф:</span>
              <strong>{formatCurrency(tariff.rate)}</strong>
            </div>
            <div className="preview-total">
              <span>Итого к начислению:</span>
              <strong>{formatCurrency(calculated.cost)}</strong>
            </div>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isPaid}
              onChange={(e) => setIsPaid(e.target.checked)}
            />
            <span>Счёт уже оплачен</span>
          </label>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary">
              Сохранить запись
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

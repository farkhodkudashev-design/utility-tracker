import React from 'react';
import { formatCurrency, formatNumber, formatShortDate } from '../utils/formatters';

export default function MeterCard({
  resource,
  tariff,
  latestReading,
  previousReading,
  index,
  onAddReading,
}) {
  const hasReading = Boolean(latestReading);
  const consumption = hasReading ? latestReading.consumption : 0;
  const cost = hasReading ? latestReading.cost : 0;

  const prevConsumption = previousReading?.consumption || 0;
  let deltaPercent = null;
  if (hasReading && prevConsumption > 0 && !tariff.isFixed) {
    deltaPercent = Math.round(((consumption - prevConsumption) / prevConsumption) * 100);
  }

  return (
    <article
      className="meter-card stagger-item"
      style={{
        '--stagger-delay': `${index * 70}ms`,
        '--accent-color': resource.color,
        '--accent-glow': resource.bgGlow,
      }}
    >
      <div className="meter-card-header">
        <div className="meter-title-group">
          <span className="meter-icon">{resource.icon}</span>
          <div>
            <h3>{resource.name}</h3>
            <span className="meter-tariff-tag">
              {formatCurrency(tariff.rate)} / {tariff.isFixed ? 'мес' : resource.unit}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn-icon-add"
          onClick={() => onAddReading(resource.id)}
          title={`Внести показания: ${resource.name}`}
        >
          +
        </button>
      </div>

      {hasReading ? (
        <div className="meter-card-body">
          {!tariff.isFixed ? (
            <>
              <div className="meter-values-row">
                <div className="meter-stat">
                  <span className="stat-label">Текущее</span>
                  <strong className="stat-value">
                    {formatNumber(latestReading.currentValue)} <small>{resource.unit}</small>
                  </strong>
                </div>
                <div className="meter-stat">
                  <span className="stat-label">Расход</span>
                  <strong className="stat-value highlight">
                    +{formatNumber(consumption)} <small>{resource.unit}</small>
                  </strong>
                </div>
              </div>

              <div className="meter-progress-wrap">
                <div className="meter-progress-info">
                  <span>Предыдущее: {formatNumber(latestReading.previousValue)}</span>
                  {deltaPercent !== null && (
                    <span className={`delta-badge ${deltaPercent > 0 ? 'up' : 'down'}`}>
                      {deltaPercent > 0 ? `▲ +${deltaPercent}%` : `▼ ${deltaPercent}%`}
                    </span>
                  )}
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, Math.max(15, prevConsumption ? (consumption / (prevConsumption * 1.5)) * 100 : 65))}%`,
                    }}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="meter-fixed-box">
              <span className="stat-label">Фиксированный начисленный тариф</span>
              <p className="fixed-note">Счётчик не требуется, сумма берётся из тарифа</p>
            </div>
          )}

          <div className="meter-card-footer">
            <div>
              <span className="stat-label">К оплате ({latestReading.month})</span>
              <div className="meter-cost">{formatCurrency(cost)}</div>
            </div>
            <span className="meter-date">от {formatShortDate(latestReading.date)}</span>
          </div>
        </div>
      ) : (
        <div className="meter-empty">
          <p>Показания ещё не вносились</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onAddReading(resource.id)}
          >
            Добавить первую запись
          </button>
        </div>
      )}
    </article>
  );
}

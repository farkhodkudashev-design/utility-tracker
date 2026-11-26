import React, { useState, useMemo } from 'react';
import { RESOURCE_CONFIG, RESOURCE_LIST } from '../constants/resources';
import {
  formatCurrency,
  formatMonthLabel,
  formatNumber,
  formatShortDate,
} from '../utils/formatters';

export default function AnalyticsPanel({ readings }) {
  const [selectedResource, setSelectedResource] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('all');

  const availableMonths = useMemo(() => {
    return Array.from(new Set(readings.map((r) => r.month))).sort();
  }, [readings]);

  const filteredHistory = useMemo(() => {
    return readings
      .filter((r) => (selectedResource === 'all' ? true : r.resourceId === selectedResource))
      .filter((r) => (selectedMonth === 'all' ? true : r.month === selectedMonth))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [readings, selectedResource, selectedMonth]);

  const monthlyChartData = useMemo(() => {
    const map = {};
    readings.forEach((r) => {
      if (selectedResource !== 'all' && r.resourceId !== selectedResource) return;
      map[r.month] = (map[r.month] || 0) + r.cost;
    });

    const sortedKeys = Object.keys(map).sort().slice(-6);
    const maxVal = Math.max(...sortedKeys.map((k) => map[k]), 1);

    return sortedKeys.map((month) => ({
      month,
      label: formatMonthLabel(month).split(' ')[0].slice(0, 3),
      fullLabel: formatMonthLabel(month),
      value: map[month],
      percent: Math.round((map[month] / maxVal) * 100),
    }));
  }, [readings, selectedResource]);

  const resourceBreakdown = useMemo(() => {
    const targetReadings =
      selectedMonth === 'all'
        ? readings
        : readings.filter((r) => r.month === selectedMonth);

    const totalCost = targetReadings.reduce((sum, r) => sum + r.cost, 0);

    return RESOURCE_LIST.map((res) => {
      const resItems = targetReadings.filter((r) => r.resourceId === res.id);
      const cost = resItems.reduce((sum, r) => sum + r.cost, 0);
      const consumption = resItems.reduce((sum, r) => sum + r.consumption, 0);
      const share = totalCost > 0 ? Math.round((cost / totalCost) * 100) : 0;

      return {
        ...res,
        cost,
        consumption,
        share,
      };
    }).sort((a, b) => b.cost - a.cost);
  }, [readings, selectedMonth]);

  const totalFilteredSum = useMemo(
    () => filteredHistory.reduce((acc, r) => acc + r.cost, 0),
    [filteredHistory]
  );

  if (readings.length === 0) {
    return (
      <div className="empty-state-box">
        <div className="empty-icon">📈</div>
        <h3>Недостаточно данных для аналитики</h3>
        <p>Добавьте показания за один или несколько месяцев, чтобы увидеть графики расходов.</p>
      </div>
    );
  }

  return (
    <div className="analytics-section">
      <div className="filters-bar">
        <div className="filter-group">
          <label htmlFor="an-res">Услуга:</label>
          <select
            id="an-res"
            value={selectedResource}
            onChange={(e) => setSelectedResource(e.target.value)}
          >
            <option value="all">Все ресурсы</option>
            {RESOURCE_LIST.map((r) => (
              <option key={r.id} value={r.id}>
                {r.icon} {r.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="an-month">Период:</label>
          <select
            id="an-month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="all">За весь период</option>
            {[...availableMonths].reverse().map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>

        <div className="analytics-total-badge">
          Итого по выборке: <strong>{formatCurrency(totalFilteredSum)}</strong>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <h3>Динамика расходов по месяцам</h3>
            <span className="chart-hint">
              {selectedResource === 'all'
                ? 'Все услуги'
                : RESOURCE_CONFIG[selectedResource]?.name}
            </span>
          </div>

          <div className="bar-chart-container">
            {monthlyChartData.map((bar, idx) => (
              <div key={bar.month} className="bar-column" title={`${bar.fullLabel}: ${formatCurrency(bar.value)}`}>
                <span className="bar-value">{Math.round(bar.value / 1000)}к</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      height: `${Math.max(8, bar.percent)}%`,
                      '--bar-delay': `${idx * 80}ms`,
                      backgroundColor:
                        selectedResource !== 'all'
                          ? RESOURCE_CONFIG[selectedResource]?.color
                          : '#38bdf8',
                    }}
                  />
                </div>
                <span className="bar-label">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3>Структура затрат по услугам</h3>
            <span className="chart-hint">
              {selectedMonth === 'all' ? 'Все месяцы' : formatMonthLabel(selectedMonth)}
            </span>
          </div>

          <div className="breakdown-list">
            {resourceBreakdown.map((item) => (
              <div key={item.id} className="breakdown-item">
                <div className="breakdown-top">
                  <span>
                    {item.icon} {item.name}
                  </span>
                  <span>
                    <strong>{formatCurrency(item.cost)}</strong> ({item.share}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${item.share}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="history-card">
        <h3>Журнал показаний ({filteredHistory.length})</h3>
        <div className="table-responsive">
          <table className="history-table">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Месяц</th>
                <th>Услуга</th>
                <th>Показания</th>
                <th>Расход</th>
                <th>Сумма</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item) => {
                const res = RESOURCE_CONFIG[item.resourceId];
                return (
                  <tr key={item.id}>
                    <td>{formatShortDate(item.date)}</td>
                    <td>{formatMonthLabel(item.month)}</td>
                    <td>
                      <span className="table-res-cell">
                        {res?.icon} {res?.name}
                      </span>
                    </td>
                    <td>
                      {res?.isFixed
                        ? '—'
                        : `${formatNumber(item.previousValue)} → ${formatNumber(item.currentValue)}`}
                    </td>
                    <td>
                      {res?.isFixed
                        ? 'Фикс.'
                        : `${formatNumber(item.consumption)} ${res?.unit}`}
                    </td>
                    <td>
                      <strong>{formatCurrency(item.cost)}</strong>
                    </td>
                    <td>
                      <span className={`pill-status ${item.isPaid ? 'paid' : 'unpaid'}`}>
                        {item.isPaid ? 'Оплачено' : 'Не оплачено'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useMemo } from 'react';
import { RESOURCE_CONFIG } from '../constants/resources';
import {
  formatCurrency,
  formatMonthLabel,
  formatNumber,
  formatShortDate,
} from '../utils/formatters';

export default function PaymentsList({
  payments,
  onTogglePaid,
  onDeletePayment,
  onOpenReadingModal,
}) {
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const availableMonths = useMemo(() => {
    const months = Array.from(new Set(payments.map((p) => p.month)));
    return months.sort((a, b) => b.localeCompare(a));
  }, [payments]);

  const filteredPayments = useMemo(() => {
    return payments
      .filter((p) => (selectedMonth === 'all' ? true : p.month === selectedMonth))
      .filter((p) => {
        if (statusFilter === 'paid') return p.isPaid;
        if (statusFilter === 'unpaid') return !p.isPaid;
        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [payments, selectedMonth, statusFilter]);

  const summary = useMemo(() => {
    const targetList =
      selectedMonth === 'all'
        ? payments
        : payments.filter((p) => p.month === selectedMonth);

    const total = targetList.reduce((acc, p) => acc + p.cost, 0);
    const unpaid = targetList
      .filter((p) => !p.isPaid)
      .reduce((acc, p) => acc + p.cost, 0);
    const paid = total - unpaid;

    return { total, unpaid, paid };
  }, [payments, selectedMonth]);

  if (payments.length === 0) {
    return (
      <div className="empty-state-box">
        <div className="empty-icon">🧾</div>
        <h3>Список платежей пуст</h3>
        <p>
          Внесите показания счётчиков, чтобы система автоматически сформировала счета и рассчитала сумму к оплате.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onOpenReadingModal(null)}
        >
          + Добавить первые показания
        </button>
      </div>
    );
  }

  return (
    <div className="payments-section">
      <div className="payments-summary-grid">
        <div className="summary-card">
          <span className="stat-label">
            Всего начислено ({selectedMonth === 'all' ? 'за всё время' : formatMonthLabel(selectedMonth)})
          </span>
          <strong className="summary-amount">{formatCurrency(summary.total)}</strong>
        </div>

        <div className="summary-card warning">
          <span className="stat-label">Осталось оплатить</span>
          <strong className="summary-amount">{formatCurrency(summary.unpaid)}</strong>
        </div>

        <div className="summary-card success">
          <span className="stat-label">Уже оплачено</span>
          <strong className="summary-amount">{formatCurrency(summary.paid)}</strong>
        </div>
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <label htmlFor="pay-month-filter">Месяц:</label>
          <select
            id="pay-month-filter"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="all">Все месяцы</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>

        <div className="status-pills">
          <button
            type="button"
            className={`filter-pill ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            Все ({payments.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${statusFilter === 'unpaid' ? 'active' : ''}`}
            onClick={() => setStatusFilter('unpaid')}
          >
            Не оплачено
          </button>
          <button
            type="button"
            className={`filter-pill ${statusFilter === 'paid' ? 'active' : ''}`}
            onClick={() => setStatusFilter('paid')}
          >
            Оплачено
          </button>
        </div>
      </div>

      {filteredPayments.length === 0 ? (
        <div className="empty-state-box compact">
          <p>По выбранным фильтрам счетов не найдено.</p>
        </div>
      ) : (
        <div className="payments-list">
          {filteredPayments.map((item, idx) => {
            const res = RESOURCE_CONFIG[item.resourceId];
            const isOverdue =
              !item.isPaid && item.dueDate && new Date(item.dueDate) < new Date();

            return (
              <div
                key={item.id}
                className={`payment-row stagger-item ${item.isPaid ? 'is-paid' : ''}`}
                style={{ '--stagger-delay': `${idx * 45}ms` }}
              >
                <div className="payment-main">
                  <span
                    className="payment-icon"
                    style={{ backgroundColor: res?.bgGlow, color: res?.color }}
                  >
                    {res?.icon}
                  </span>
                  <div>
                    <div className="payment-title">
                      <strong>{res?.name}</strong>
                      <span className="payment-month-tag">{formatMonthLabel(item.month)}</span>
                    </div>
                    <div className="payment-meta">
                      {item.consumption > 0 && res && !res.isFixed ? (
                        <span>
                          Расход: {formatNumber(item.consumption)} {res.unit} ({formatNumber(item.previousValue)} → {formatNumber(item.currentValue)})
                        </span>
                      ) : (
                        <span>Фиксированный тариф</span>
                      )}
                      <span>• Срок: {formatShortDate(item.dueDate)}</span>
                      {isOverdue && <span className="overdue-tag">Просрочено</span>}
                    </div>
                  </div>
                </div>

                <div className="payment-actions">
                  <div className="payment-cost">{formatCurrency(item.cost)}</div>

                  <button
                    type="button"
                    className={`status-toggle-btn ${item.isPaid ? 'paid' : 'unpaid'}`}
                    onClick={() => onTogglePaid(item.id)}
                  >
                    {item.isPaid ? '✓ Оплачено' : '○ Оплатить'}
                  </button>

                  <button
                    type="button"
                    className="btn-delete-row"
                    onClick={() => onDeletePayment(item.id)}
                    title="Удалить запись"
                  >
                    🗑
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

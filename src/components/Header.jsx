import React, { useRef } from 'react';

export default function Header({
  activeTab,
  setActiveTab,
  onOpenReadingModal,
  onOpenTariffsModal,
  onExportJSON,
  onImportJSON,
  unpaidCount,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJSON(file);
      e.target.value = '';
    }
  };

  return (
    <header className="app-header">
      <div className="header-top">
        <div className="brand">
          <div className="brand-logo">⚡</div>
          <div>
            <h1>Коммунальный Контроль</h1>
            <p className="brand-subtitle">Учёт счётчиков, тарифов и ежемесячных счетов</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenTariffsModal}
            title="Настройка тарифов"
          >
            ⚙️ Тарифы
          </button>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={onExportJSON}
            title="Экспорт всех данных в JSON"
          >
            ↓ Экспорт
          </button>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => fileInputRef.current?.click()}
            title="Импорт данных из JSON"
          >
            ↑ Импорт
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            hidden
          />

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenReadingModal(null)}
          >
            + Внести показания
          </button>
        </div>
      </div>

      <nav className="nav-tabs" aria-label="Разделы приложения">
        <button
          type="button"
          className={`nav-tab ${activeTab === 'meters' ? 'active' : ''}`}
          onClick={() => setActiveTab('meters')}
        >
          <span>📊</span> Счётчики
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          <span>💳</span> Платежи
          {unpaidCount > 0 && <span className="badge-count">{unpaidCount}</span>}
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <span>📈</span> История и аналитика
        </button>
      </nav>
    </header>
  );
}

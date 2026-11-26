import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_TARIFFS, RESOURCE_LIST } from './constants/resources';
import { formatCurrency, getCurrentMonthKey, formatMonthLabel } from './utils/formatters';
import Header from './components/Header';
import MeterCard from './components/MeterCard';
import ReadingModal from './components/ReadingModal';
import PaymentsList from './components/PaymentsList';
import TariffsModal from './components/TariffsModal';
import AnalyticsPanel from './components/AnalyticsPanel';
import './App.css';

const STORAGE_KEY = 'utility_tracker_data_v1';

const getSeedData = () => {
  const now = new Date();
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 20);
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
  const currMonth = getCurrentMonthKey();

  return {
    tariffs: INITIAL_TARIFFS,
    readings: [
      {
        id: 'seed-1',
        resourceId: 'electricity',
        month: prevMonth,
        date: prevDate.toISOString(),
        dueDate: `${prevMonth}-25`,
        previousValue: 1240,
        currentValue: 1460,
        consumption: 220,
        rateSnapshot: 450,
        cost: 99000,
        isPaid: true,
      },
      {
        id: 'seed-2',
        resourceId: 'coldWater',
        month: prevMonth,
        date: prevDate.toISOString(),
        dueDate: `${prevMonth}-25`,
        previousValue: 84,
        currentValue: 96,
        consumption: 12,
        rateSnapshot: 1400,
        cost: 16800,
        isPaid: true,
      },
      {
        id: 'seed-3',
        resourceId: 'electricity',
        month: currMonth,
        date: now.toISOString(),
        dueDate: `${currMonth}-25`,
        previousValue: 1460,
        currentValue: 1710,
        consumption: 250,
        rateSnapshot: 450,
        cost: 112500,
        isPaid: false,
      },
      {
        id: 'seed-4',
        resourceId: 'gas',
        month: currMonth,
        date: now.toISOString(),
        dueDate: `${currMonth}-25`,
        previousValue: 510,
        currentValue: 595,
        consumption: 85,
        rateSnapshot: 650,
        cost: 55250,
        isPaid: false,
      },
    ],
  };
};

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.tariffs && Array.isArray(parsed.readings)) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Ошибка чтения localStorage:', err);
    }
    return getSeedData();
  });

  const [activeTab, setActiveTab] = useState('meters');
  const [readingModalState, setReadingModalState] = useState({
    isOpen: false,
    resourceId: null,
  });
  const [isTariffsOpen, setIsTariffsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Ошибка сохранения в localStorage:', err);
    }
  }, [data]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  const handleAddReading = (newEntry) => {
    const record = {
      ...newEntry,
      id: `rec-${Date.now()}`,
      date: new Date().toISOString(),
    };

    setData((prev) => ({
      ...prev,
      readings: [record, ...prev.readings],
    }));

    showToast('Показания сохранены и счёт сформирован');
  };

  const handleTogglePaid = (id) => {
    setData((prev) => ({
      ...prev,
      readings: prev.readings.map((r) =>
        r.id === id ? { ...r, isPaid: !r.isPaid } : r
      ),
    }));
  };

  const handleDeleteRecord = (id) => {
    setData((prev) => ({
      ...prev,
      readings: prev.readings.filter((r) => r.id !== id),
    }));
    showToast('Запись удалена');
  };

  const handleSaveTariffs = (updatedTariffs) => {
    setData((prev) => ({
      ...prev,
      tariffs: updatedTariffs,
    }));
    showToast('Тарифы успешно обновлены');
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `utility-tracker-${getCurrentMonthKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Файл резервной копии JSON скачан');
  };

  const handleImportJSON = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result);
        if (!parsed.tariffs || !Array.isArray(parsed.readings)) {
          throw new Error('Неверный формат файла');
        }
        setData(parsed);
        showToast('Данные успешно импортированы');
      } catch {
        showToast('Ошибка: некорректный JSON-файл');
      }
    };
    reader.readAsText(file);
  };

  const latestByResource = useMemo(() => {
    const result = {};
    RESOURCE_LIST.forEach((res) => {
      const sorted = data.readings
        .filter((r) => r.resourceId === res.id)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      result[res.id] = {
        latest: sorted[0] || null,
        previous: sorted[1] || null,
      };
    });
    return result;
  }, [data.readings]);

  const currentMonthSummary = useMemo(() => {
    const curr = getCurrentMonthKey();
    const monthItems = data.readings.filter((r) => r.month === curr);
    const total = monthItems.reduce((s, r) => s + r.cost, 0);
    const unpaid = monthItems.filter((r) => !r.isPaid).reduce((s, r) => s + r.cost, 0);
    const totalUnpaidCount = data.readings.filter((r) => !r.isPaid).length;

    return { curr, total, unpaid, totalUnpaidCount };
  }, [data.readings]);

  return (
    <div className="app-shell">
      <div className="app-container">
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenReadingModal={(resId) =>
            setReadingModalState({ isOpen: true, resourceId: resId })
          }
          onOpenTariffsModal={() => setIsTariffsOpen(true)}
          onExportJSON={handleExportJSON}
          onImportJSON={handleImportJSON}
          unpaidCount={currentMonthSummary.totalUnpaidCount}
        />

        <main key={activeTab} className="tab-view-animate">
          {activeTab === 'meters' && (
            <section>
              <div className="month-overview-banner">
                <div>
                  <span className="banner-kicker">
                    Текущий период: {formatMonthLabel(currentMonthSummary.curr)}
                  </span>
                  <h2>
                    К оплате за месяц:{' '}
                    <span className="accent-text">
                      {formatCurrency(currentMonthSummary.unpaid)}
                    </span>
                  </h2>
                </div>
                <div className="banner-stats">
                  <div>
                    <span>Всего начислено:</span>
                    <strong>{formatCurrency(currentMonthSummary.total)}</strong>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setActiveTab('payments')}
                  >
                    Перейти к оплате →
                  </button>
                </div>
              </div>

              <div className="meters-grid">
                {RESOURCE_LIST.map((resource, index) => (
                  <MeterCard
                    key={resource.id}
                    resource={resource}
                    tariff={data.tariffs[resource.id]}
                    latestReading={latestByResource[resource.id]?.latest}
                    previousReading={latestByResource[resource.id]?.previous}
                    index={index}
                    onAddReading={(resId) =>
                      setReadingModalState({ isOpen: true, resourceId: resId })
                    }
                  />
                ))}
              </div>
            </section>
          )}

          {activeTab === 'payments' && (
            <PaymentsList
              payments={data.readings}
              onTogglePaid={handleTogglePaid}
              onDeletePayment={handleDeleteRecord}
              onOpenReadingModal={(resId) =>
                setReadingModalState({ isOpen: true, resourceId: resId })
              }
            />
          )}

          {activeTab === 'analytics' && <AnalyticsPanel readings={data.readings} />}
        </main>
      </div>

      <ReadingModal
        isOpen={readingModalState.isOpen}
        initialResourceId={readingModalState.resourceId}
        onClose={() => setReadingModalState({ isOpen: false, resourceId: null })}
        onSave={handleAddReading}
        tariffs={data.tariffs}
        readings={data.readings}
      />

      <TariffsModal
        isOpen={isTariffsOpen}
        onClose={() => setIsTariffsOpen(false)}
        tariffs={data.tariffs}
        onSaveTariffs={handleSaveTariffs}
      />

      {toastMessage && <div className="toast-notification">{toastMessage}</div>}
    </div>
  );
}

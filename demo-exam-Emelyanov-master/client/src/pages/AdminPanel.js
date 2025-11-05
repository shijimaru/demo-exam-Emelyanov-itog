import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminPanel = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/applications/all');
      setApplications(response.data);
    } catch (error) {
      console.error('Error loading applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (applicationId, newStatus) => {
    try {
      await api.patch(`/applications/${applicationId}/status`, { status: newStatus });
      loadApplications();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      pending: 'На рассмотрении',
      approved: 'Одобрено',
      completed: 'Выполнено',
      rejected: 'Отклонено'
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      pending: '#ffc107',
      approved: '#28a745',
      completed: '#007bff',
      rejected: '#dc3545'
    };
    return colorMap[status] || '#6c757d';
  };

  if (loading) {
    return (
      <div className="container">
        <h2>Панель администратора</h2>
        <p>Загрузка заявок...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h2>Панель администратора</h2>

      <div style={{ marginBottom: '20px' }}>
        <button onClick={loadApplications}>Обновить</button>
        <span style={{ marginLeft: '10px' }}>
          Найдено заявок: {applications.length}
        </span>
      </div>
      
      <div className="applications-list">
        {applications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <h3>Заявок нет</h3>
            <p>Пока не было создано ни одной заявки на тест-драйв</p>
          </div>
        ) : (
          applications.map(app => (
            <div key={app.id} className="application-card admin-card">
              <div style={{ 
                padding: '5px 10px', 
                backgroundColor: getStatusColor(app.status),
                color: 'white',
                borderRadius: '4px',
                marginBottom: '10px',
                display: 'inline-block'
              }}>
                <strong>Статус: {getStatusText(app.status)}</strong>
              </div>
              
              <div className="application-info">
                <p><strong>Клиент:</strong> {app.User?.fullName || 'Не указано'}</p>
                <p><strong>Логин:</strong> {app.User?.login || 'Не указано'}</p>
                <p><strong>Email:</strong> {app.User?.email || 'Не указано'}</p>
                <p><strong>Телефон:</strong> {app.User?.phone || 'Не указано'}</p>
                <p><strong>Автомобиль:</strong> {app.carBrand} {app.carModel}</p>
                <p><strong>Адрес:</strong> {app.address}</p>
                <p><strong>Контактный телефон:</strong> {app.contactPhone}</p>
                <p><strong>Желаемая дата:</strong> {new Date(app.desiredDate).toLocaleString('ru-RU')}</p>
                <p><strong>Водительское удостоверение:</strong> {app.licenseSeries} {app.licenseNumber}</p>
                <p><strong>Дата выдачи удостоверения:</strong> {new Date(app.licenseIssueDate).toLocaleDateString('ru-RU')}</p>
                <p><strong>Дата создания заявки:</strong> {new Date(app.createdAt).toLocaleString('ru-RU')}</p>
              </div>
              
              <div className="status-controls">
                <button 
                  onClick={() => updateStatus(app.id, 'approved')}
                  className={app.status === 'approved' ? 'active' : ''}
                >
                  Одобрить
                </button>
                <button 
                  onClick={() => updateStatus(app.id, 'completed')}
                  className={app.status === 'completed' ? 'active' : ''}
                >
                  Выполнено
                </button>
                <button 
                  onClick={() => updateStatus(app.id, 'rejected')}
                  className={app.status === 'rejected' ? 'active' : ''}
                >
                  Отклонить
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
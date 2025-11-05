import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [cars, setCars] = useState([]);
  const [models, setModels] = useState([]);
  const [formData, setFormData] = useState({
    address: '',
    contactPhone: '',
    desiredDate: '',
    licenseSeries: '',
    licenseNumber: '',
    licenseIssueDate: '',
    carBrand: '',
    carModel: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadApplications();
    loadCars();
  }, []);

  const loadApplications = async () => {
    try {
      const response = await api.get('/applications/my');
      setApplications(response.data);
    } catch (error) {
      console.error('Error loading applications:', error);
    }
  };

  const loadCars = async () => {
    try {
      const response = await api.get('/applications/cars');
      setCars(response.data);
    } catch (error) {
      console.error('Error loading cars:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === 'carBrand') {
      const selectedCar = cars.find(car => car.brand === value);
      setModels(selectedCar ? selectedCar.models : []);
      setFormData(prev => ({
        ...prev,
        carModel: ''
      }));
    }
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    let formattedValue = '+7(';
    
    if (value.length > 1) {
      formattedValue += value.substring(1, 4) + ')-';
      if (value.length > 4) {
        formattedValue += value.substring(4, 7) + '-';
        if (value.length > 7) {
          formattedValue += value.substring(7, 9) + '-';
          if (value.length > 9) {
            formattedValue += value.substring(9, 11);
          }
        }
      }
    }
    
    setFormData(prev => ({
      ...prev,
      contactPhone: formattedValue
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.address) newErrors.address = 'Адрес обязателен';
    if (!/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/.test(formData.contactPhone)) newErrors.contactPhone = 'Неверный формат телефона';
    if (!formData.desiredDate) newErrors.desiredDate = 'Дата обязательна';
    if (!formData.licenseSeries) newErrors.licenseSeries = 'Серия обязательна';
    if (!formData.licenseNumber) newErrors.licenseNumber = 'Номер обязателен';
    if (!formData.licenseIssueDate) newErrors.licenseIssueDate = 'Дата выдачи обязательна';
    if (!formData.carBrand) newErrors.carBrand = 'Марка обязательна';
    if (!formData.carModel) newErrors.carModel = 'Модель обязательна';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      await api.post('/applications', formData);
      setShowForm(false);
      setFormData({
        address: '',
        contactPhone: '',
        desiredDate: '',
        licenseSeries: '',
        licenseNumber: '',
        licenseIssueDate: '',
        carBrand: '',
        carModel: ''
      });
      loadApplications();
    } catch (error) {
      setErrors({ submit: error.response?.data?.error || 'Ошибка создания заявки' });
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

  return (
    <div className="container">
      <h2>Мои заявки на тест-драйв</h2>
      
      <button onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Отмена' : 'Создать новую заявку'}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="application-form">
          <h3>Новая заявка</h3>
          
          <div>
            <input
              type="text"
              name="address"
              placeholder="Адрес"
              value={formData.address}
              onChange={handleChange}
            />
            {errors.address && <span className="error">{errors.address}</span>}
          </div>
          
          <div>
            <input
              type="text"
              name="contactPhone"
              placeholder="Контактный телефон"
              value={formData.contactPhone}
              onChange={handlePhoneChange}
              maxLength="17"
            />
            {errors.contactPhone && <span className="error">{errors.contactPhone}</span>}
          </div>
          
          <div>
            <label>Желаемая дата и время:</label>
            <input
              type="datetime-local"
              name="desiredDate"
              value={formData.desiredDate}
              onChange={handleChange}
            />
            {errors.desiredDate && <span className="error">{errors.desiredDate}</span>}
          </div>
          
          <div>
            <input
              type="text"
              name="licenseSeries"
              placeholder="Серия водительского удостоверения"
              value={formData.licenseSeries}
              onChange={handleChange}
            />
            {errors.licenseSeries && <span className="error">{errors.licenseSeries}</span>}
          </div>
          
          <div>
            <input
              type="text"
              name="licenseNumber"
              placeholder="Номер водительского удостоверения"
              value={formData.licenseNumber}
              onChange={handleChange}
            />
            {errors.licenseNumber && <span className="error">{errors.licenseNumber}</span>}
          </div>
          
          <div>
            <label>Дата выдачи удостоверения:</label>
            <input
              type="date"
              name="licenseIssueDate"
              value={formData.licenseIssueDate}
              onChange={handleChange}
            />
            {errors.licenseIssueDate && <span className="error">{errors.licenseIssueDate}</span>}
          </div>
          
          <div>
            <select name="carBrand" value={formData.carBrand} onChange={handleChange}>
              <option value="">Выберите марку</option>
              {cars.map(car => (
                <option key={car.brand} value={car.brand}>{car.brand}</option>
              ))}
            </select>
            {errors.carBrand && <span className="error">{errors.carBrand}</span>}
          </div>
          
          <div>
            <select name="carModel" value={formData.carModel} onChange={handleChange}>
              <option value="">Выберите модель</option>
              {models.map(model => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
            {errors.carModel && <span className="error">{errors.carModel}</span>}
          </div>
          
          {errors.submit && <div className="error">{errors.submit}</div>}
          
          <button type="submit">Создать заявку</button>
        </form>
      )}

      <div className="applications-list">
        <h3>История заявок</h3>
        {applications.length === 0 ? (
          <p>Заявок пока нет</p>
        ) : (
          applications.map(app => (
            <div key={app.id} className="application-card">
              <p><strong>Статус:</strong> {getStatusText(app.status)}</p>
              <p><strong>Автомобиль:</strong> {app.carBrand} {app.carModel}</p>
              <p><strong>Дата:</strong> {new Date(app.desiredDate).toLocaleString()}</p>
              <p><strong>Адрес:</strong> {app.address}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Applications;
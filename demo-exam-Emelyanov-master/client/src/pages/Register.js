import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    fullName: '',
    phone: '',
    email: ''
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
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
    
    setFormData({
      ...formData,
      phone: formattedValue
    });
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (formData.login.length < 1) newErrors.login = 'Логин обязателен';
    if (formData.password.length < 6) newErrors.password = 'Пароль должен быть минимум 6 символов';
    if (!/^[А-Яа-яЁё\s]+$/.test(formData.fullName)) newErrors.fullName = 'ФИО должно содержать только кириллицу';
    if (!/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/.test(formData.phone)) newErrors.phone = 'Неверный формат телефона';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Неверный формат email';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const response = await api.post('/auth/register', formData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/applications');
    } catch (error) {
      setErrors({ submit: error.response?.data?.error || 'Ошибка регистрации' });
    }
  };

  return (
    <div className="container">
      <h2>Регистрация</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <input
            type="text"
            name="login"
            placeholder="Логин"
            value={formData.login}
            onChange={handleChange}
            required
          />
          {errors.login && <span className="error">{errors.login}</span>}
        </div>
        
        <div>
          <input
            type="password"
            name="password"
            placeholder="Пароль"
            value={formData.password}
            onChange={handleChange}
            required
          />
          {errors.password && <span className="error">{errors.password}</span>}
        </div>
        
        <div>
          <input
            type="text"
            name="fullName"
            placeholder="ФИО"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
          {errors.fullName && <span className="error">{errors.fullName}</span>}
        </div>
        
        <div>
          <input
            type="text"
            name="phone"
            placeholder="Телефон +7(XXX)-XXX-XX-XX"
            value={formData.phone}
            onChange={handlePhoneChange}
            maxLength="17"
            required
          />
          {errors.phone && <span className="error">{errors.phone}</span>}
        </div>
        
        <div>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          {errors.email && <span className="error">{errors.email}</span>}
        </div>
        
        {errors.submit && <div className="error">{errors.submit}</div>}
        
        <button type="submit">Зарегистрироваться</button>
      </form>
      
      <p>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </div>
  );
};

export default Register;
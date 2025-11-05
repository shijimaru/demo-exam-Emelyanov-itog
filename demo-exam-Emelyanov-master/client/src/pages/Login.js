import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Login = () => {
  const [formData, setFormData] = useState({
    login: '',
    password: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post('/auth/login', formData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify({
        ...response.data.user,
        isAdmin: response.data.isAdmin
      }));
      
      if (response.data.isAdmin) {
        navigate('/admin');
      } else {
        navigate('/applications');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Ошибка авторизации');
    }
  };

  return (
    <div className="container">
      <h2>Авторизация</h2>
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
        </div>
        
        {error && <div className="error">{error}</div>}
        
        <button type="submit">Войти</button>
      </form>
      
      <p>
        Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
      </p>
    </div>
  );
};

export default Login;
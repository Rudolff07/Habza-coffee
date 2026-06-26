// src/contexts/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Проверяем, есть ли пользователь в localStorage при загрузке
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            const response = await api.post('/auth/login/', { username, password });
            const { access, refresh } = response.data;

            // Сохраняем токены
            localStorage.setItem('accessToken', access);
            localStorage.setItem('refreshToken', refresh);

            // Получаем данные профиля пользователя
            const profileResponse = await api.get('/auth/profile/');
            const userData = profileResponse.data;
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));

            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            const message = error.response?.data?.detail || 'Ошибка входа. Проверьте логин и пароль.';
            return { success: false, message };
        }
    };

    const register = async (userData) => {
        try {
            const response = await api.post('/auth/register/', userData);
            // После регистрации сразу выполняем вход
            return await login(userData.username, userData.password);
        } catch (error) {
            console.error('Register error:', error);
            const errors = error.response?.data || {};
            let message = 'Ошибка регистрации.';
            if (errors.username) message = errors.username[0];
            else if (errors.email) message = errors.email[0];
            else if (errors.password) message = errors.password[0];
            else if (errors.non_field_errors) message = errors.non_field_errors[0];
            return { success: false, message };
        }
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        setUser(null);
    };

    const value = {
        user,
        setUser,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        loading,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
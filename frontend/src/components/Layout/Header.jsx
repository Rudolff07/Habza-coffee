// src/components/Layout/Header.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Header = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="header">
            <div className="container">
                <Link to="/" className="logo">
                    Habza <span>✦</span> Coffee
                </Link>
                <nav className="nav">
                    <Link to="/">Главная</Link>
                    <Link to="/menu">Меню</Link>
                    <Link to="/reviews">Отзывы</Link>
                    {isAuthenticated && (
                        <>
                            <Link to="/reservations">Бронирование</Link>
                            <Link to="/delivery">Доставка</Link>
                            <Link to="/reviews/create">Написать отзыв</Link>
                        </>
                    )}
                    {isAuthenticated ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ color: 'var(--primary-gold)' }}>
                                {user?.first_name || user?.username}
                            </span>
                            <button onClick={handleLogout} className="btn-secondary" style={{ padding: '4px 16px', fontSize: '0.8rem' }}>
                                Выйти
                            </button>
                        </div>
                    ) : (
                        <>
                            <Link to="/login" className="btn-secondary" style={{ padding: '4px 20px' }}>
                                Войти
                            </Link>
                            <Link to="/register" className="btn-primary" style={{ padding: '4px 20px', fontSize: '0.85rem' }}>
                                Регистрация
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;
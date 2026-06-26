// src/pages/MenuItemDetail.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

const MenuItemDetail = () => {
    const { id } = useParams();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchItem = async () => {
            try {
                const response = await api.get(`/menu-items/${id}/`);
                setItem(response.data);
                await api.post(`/menu-items/${id}/increment_views/`);
            } catch (err) {
                setError('Блюдо не найдено');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchItem();
    }, [id]);

    if (loading) {
        return <div className="loading-screen">Загрузка...</div>;
    }

    if (error || !item) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '60px 20px' }}>
                <h2>Блюдо не найдено</h2>
                <Link to="/menu" className="btn-primary" style={{ marginTop: '20px' }}>
                    Вернуться в меню
                </Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '40px 20px' }}>
            <Link to="/menu" className="btn-secondary" style={{ marginBottom: '24px', display: 'inline-block' }}>
                ← Назад в меню
            </Link>
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '40px',
                background: 'white',
                borderRadius: '16px',
                padding: '32px',
                boxShadow: 'var(--shadow)'
            }}>
                <div>
                    {item.photo ? (
                        <img
                            src={item.photo}
                            alt={item.title}
                            style={{ width: '100%', borderRadius: '12px', maxHeight: '400px', objectFit: 'cover' }}
                        />
                    ) : (
                        <div style={{
                            height: '300px',
                            background: '#E8DDD5',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '3rem',
                            color: '#999'
                        }}>
                            🍽️
                        </div>
                    )}
                </div>
                <div>
                    {item.is_signature && (
                        <span style={{
                            display: 'inline-block',
                            background: 'var(--primary-gold)',
                            color: 'white',
                            padding: '2px 16px',
                            borderRadius: '20px',
                            fontSize: '0.8rem',
                            fontWeight: '700',
                            marginBottom: '12px'
                        }}>
                            ✦ Фирменное блюдо
                        </span>
                    )}
                    <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>{item.title}</h1>
                    <p style={{ color: '#666', marginBottom: '16px' }}>
                        {item.category?.title || 'Категория'}
                    </p>
                    <p style={{
                        fontSize: '2rem',
                        color: 'var(--primary-maroon)',
                        fontWeight: '700',
                        marginBottom: '20px'
                    }}>
                        {item.price} ₽
                    </p>
                    <div style={{
                        padding: '16px 0',
                        borderTop: '1px solid #E8DDD5',
                        borderBottom: '1px solid #E8DDD5',
                        marginBottom: '20px'
                    }}>
                        <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8' }}>
                            {item.description || 'Описание отсутствует'}
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '20px', color: '#666', fontSize: '0.9rem' }}>
                        <span>👁️ {item.views} просмотров</span>
                        <span>📅 {new Date(item.created_at).toLocaleDateString('ru-RU')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MenuItemDetail;
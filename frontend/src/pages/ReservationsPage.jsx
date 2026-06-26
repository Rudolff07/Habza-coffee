// src/pages/ReservationsPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const ReservationsPage = () => {
    const { user } = useAuth();
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: user?.first_name || user?.username || '',
        phone: user?.phone || '',
        guests_count: 2,
        date: '',
        time: '19:00',
        comment: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchReservations = async () => {
        try {
            const response = await api.get('/reservations/');
            setReservations(response.data.results || response.data || []);
        } catch (err) {
            console.error('Error fetching reservations:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReservations();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        setSuccess('');

        try {
            await api.post('/reservations/', formData);
            setSuccess('Бронирование успешно создано!');
            setFormData({
                ...formData,
                date: '',
                comment: '',
            });
            fetchReservations();
        } catch (err) {
            console.error('Error creating reservation:', err);
            const errors = err.response?.data || {};
            let msg = 'Не удалось создать бронирование.';
            if (errors.guests_count) msg = 'Количество гостей должно быть от 1 до 8.';
            else if (errors.date) msg = 'Укажите корректную дату.';
            else if (errors.time) msg = 'Укажите корректное время.';
            setError(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const statusMap = {
        new: { label: 'Новая', color: '#C49A6C' },
        confirmed: { label: 'Подтверждена', color: '#2D4A33' },
        cancelled: { label: 'Отменена', color: '#8B2A2A' },
    };

    if (loading) {
        return <div className="loading-screen">Загрузка...</div>;
    }

    return (
        <div className="container" style={{ padding: '40px 20px', maxWidth: '800px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>✦ Бронирование столика</h1>
            <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
                Забронируйте столик в ресторане Habza Coffee
            </p>

            {/* Форма бронирования */}
            <div style={{ background: 'white', padding: '32px', borderRadius: '16px', boxShadow: 'var(--shadow)', marginBottom: '40px' }}>
                {error && (
                    <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>
                        {error}
                    </div>
                )}
                {success && (
                    <div style={{ background: '#D1FAE5', color: '#065F46', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Имя *</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Ваше имя"
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Телефон *</label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                                placeholder="+7 (XXX) XXX-XX-XX"
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Количество гостей (1-8) *</label>
                            <input
                                type="number"
                                name="guests_count"
                                value={formData.guests_count}
                                onChange={handleChange}
                                min="1"
                                max="8"
                                required
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Дата *</label>
                            <input
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                required
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Время *</label>
                            <input
                                type="time"
                                name="time"
                                value={formData.time}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Комментарий</label>
                            <input
                                type="text"
                                name="comment"
                                value={formData.comment}
                                onChange={handleChange}
                                placeholder="Особые пожелания"
                            />
                        </div>
                    </div>
                    <button type="submit" className="btn-primary" style={{ marginTop: '20px', width: '100%' }} disabled={submitting}>
                        {submitting ? 'Бронирование...' : 'Забронировать'}
                    </button>
                </form>
            </div>

            {/* Список бронирований */}
            {reservations.length > 0 && (
                <div>
                    <h3 style={{ marginBottom: '16px' }}>Ваши бронирования</h3>
                    {reservations.map((res) => (
                        <div key={res.id} style={{ background: 'white', padding: '16px 20px', borderRadius: '12px', boxShadow: 'var(--shadow)', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                                <strong>{res.date} в {res.time}</strong>
                                <span style={{ marginLeft: '16px', color: '#666' }}>
                                    {res.guests_count} гостя
                                </span>
                            </div>
                            <div>
                                <span style={{
                                    display: 'inline-block',
                                    padding: '2px 14px',
                                    borderRadius: '20px',
                                    fontSize: '0.8rem',
                                    fontWeight: '600',
                                    background: statusMap[res.status]?.color || '#999',
                                    color: 'white'
                                }}>
                                    {statusMap[res.status]?.label || res.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ReservationsPage;
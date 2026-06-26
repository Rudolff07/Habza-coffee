// src/pages/CreateReview.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const CreateReview = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        guest_name: user?.first_name || user?.username || '',
        rating: 5,
        text: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/reviews/', formData);
            navigate('/reviews');
        } catch (err) {
            console.error('Error creating review:', err);
            setError('Не удалось отправить отзыв. Попробуйте позже.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '600px', padding: '40px 20px' }}>
            <div style={{ background: 'white', padding: '40px', borderRadius: '16px', boxShadow: 'var(--shadow)' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '8px' }}>✧ Написать отзыв</h2>
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
                    Поделитесь впечатлениями о Habza Coffee
                </p>

                {error && (
                    <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Ваше имя *</label>
                        <input
                            type="text"
                            name="guest_name"
                            value={formData.guest_name}
                            onChange={handleChange}
                            required
                            placeholder="Как вас представить?"
                        />
                    </div>

                    <div className="form-group">
                        <label>Оценка *</label>
                        <select
                            name="rating"
                            value={formData.rating}
                            onChange={handleChange}
                            style={{ width: '100%', padding: '12px 16px', border: '2px solid #E8DDD5', borderRadius: '8px', fontSize: '1rem' }}
                            required
                        >
                            <option value="5">5 — Великолепно!</option>
                            <option value="4">4 — Очень хорошо</option>
                            <option value="3">3 — Хорошо</option>
                            <option value="2">2 — Удовлетворительно</option>
                            <option value="1">1 — Плохо</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Текст отзыва *</label>
                        <textarea
                            name="text"
                            value={formData.text}
                            onChange={handleChange}
                            required
                            placeholder="Расскажите о вашем опыте посещения ресторана..."
                            minLength="10"
                        />
                    </div>

                    <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Отправка...' : 'Отправить отзыв'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateReview;
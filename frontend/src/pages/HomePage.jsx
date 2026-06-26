// src/pages/HomePage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const HomePage = () => {
    const [signatureItems, setSignatureItems] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [itemsRes, reviewsRes] = await Promise.all([
                    api.get('/menu-items/?is_signature=true&page_size=4'),
                    api.get('/reviews/?page_size=3'),
                ]);
                setSignatureItems(itemsRes.data.results || itemsRes.data || []);
                setReviews(reviewsRes.data.results || reviewsRes.data || []);
            } catch (error) {
                console.error('Error fetching home data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return <div className="loading-screen">Загрузка...</div>;
    }

    return (
        <div>
            {/* Hero Section */}
            <section className="hero">
                <div>
                    <h1>Добро пожаловать в <span>Habza Coffee</span></h1>
                    <p>
                        Аутентичная кавказская кухня, приготовленная с любовью по
                        старинным рецептам. У нас вы почувствуете тепло гор и вкус
                        настоящего гостеприимства.
                    </p>
                    <Link to="/menu" className="btn-primary" style={{ fontSize: '1.1rem' }}>
                        Посмотреть меню
                    </Link>
                </div>
            </section>

            <div className="container">
                {/* Фирменные блюда */}
                <section style={{ padding: '40px 0' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>
                        ✦ Фирменные блюда ✦
                    </h2>
                    {signatureItems.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#666' }}>
                            Фирменные блюда скоро появятся...
                        </p>
                    ) : (
                        <div className="menu-grid">
                            {signatureItems.map((item) => (
                                <Link
                                    to={`/menu/${item.id}`}
                                    key={item.id}
                                    style={{ textDecoration: 'none', color: 'inherit' }}
                                >
                                    <div className="menu-card">
                                        {item.photo ? (
                                            <img src={item.photo} alt={item.title} />
                                        ) : (
                                            <div style={{ height: '220px', background: '#E8DDD5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                                                🍽️
                                            </div>
                                        )}
                                        <div className="card-body">
                                            <h3>{item.title}</h3>
                                            <p style={{ color: '#666', fontSize: '0.9rem', margin: '6px 0' }}>
                                                {item.category_title || 'Блюдо'}
                                            </p>
                                            <span className="price">{item.price} ₽</span>
                                            <div className="signature">✦ Фирменное</div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                    <div style={{ textAlign: 'center', marginTop: '20px' }}>
                        <Link to="/menu" className="btn-secondary">
                            Все блюда →
                        </Link>
                    </div>
                </section>

                {/* Отзывы */}
                <section style={{ padding: '40px 0', borderTop: '2px solid #E8DDD5' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>
                        ✦ Отзывы гостей ✦
                    </h2>
                    {reviews.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#666' }}>
                            Пока нет отзывов. Будьте первым!
                        </p>
                    ) : (
                        reviews.map((review) => (
                            <div key={review.id} className="review-card">
                                <div className="review-header">
                                    <span className="name">{review.guest_name}</span>
                                    <span className="rating">{'★'.repeat(review.rating)}</span>
                                </div>
                                <p className="review-text">{review.text}</p>
                                <small style={{ color: '#999' }}>
                                    {new Date(review.created_at).toLocaleDateString('ru-RU')}
                                </small>
                            </div>
                        ))
                    )}
                    <div style={{ textAlign: 'center', marginTop: '20px' }}>
                        <Link to="/reviews" className="btn-secondary">
                            Все отзывы
                        </Link>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default HomePage;
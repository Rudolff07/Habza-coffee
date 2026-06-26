// src/pages/ReviewsPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const ReviewsPage = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [nextPage, setNextPage] = useState(null);
    const { isAuthenticated } = useAuth();

    const fetchReviews = async (pageNum = 1) => {
        setLoading(true);
        try {
            const response = await api.get(`/reviews/?page=${pageNum}`);
            setReviews(response.data.results || response.data || []);
            setNextPage(response.data.next);
            setPage(pageNum);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const renderStars = (rating) => {
        return '★'.repeat(rating) + '☆'.repeat(5 - rating);
    };

    if (loading) {
        return <div className="loading-screen">Загрузка отзывов...</div>;
    }

    return (
        <div className="container" style={{ padding: '40px 20px', maxWidth: '800px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '12px' }}>
                <h1 style={{ marginBottom: 0 }}>✦ Отзывы гостей</h1>
                {isAuthenticated ? (
                    <Link to="/reviews/create" className="btn-primary">
                        Написать отзыв
                    </Link>
                ) : (
                    <Link to="/login" className="btn-secondary">
                        Войдите, чтобы оставить отзыв
                    </Link>
                )}
            </div>

            {reviews.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#666' }}>
                    <p style={{ fontSize: '1.2rem' }}>Пока нет отзывов</p>
                    <p>Станьте первым, кто поделится впечатлениями!</p>
                </div>
            ) : (
                <>
                    {reviews.map((review) => (
                        <div key={review.id} className="review-card">
                            <div className="review-header">
                                <span className="name">{review.guest_name}</span>
                                <span className="rating">{renderStars(review.rating)}</span>
                            </div>
                            <p className="review-text">{review.text}</p>
                            <small style={{ color: '#999' }}>
                                {new Date(review.created_at).toLocaleDateString('ru-RU', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </small>
                        </div>
                    ))}

                    {nextPage && (
                        <div style={{ textAlign: 'center', marginTop: '30px' }}>
                            <button
                                onClick={() => fetchReviews(page + 1)}
                                className="btn-secondary"
                            >
                                Загрузить ещё
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ReviewsPage;
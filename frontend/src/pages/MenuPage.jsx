// src/pages/MenuPage.jsx
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';

const MenuPage = () => {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();
    const [filters, setFilters] = useState({
        category: searchParams.get('category') || '',
        min_price: searchParams.get('min_price') || '',
        max_price: searchParams.get('max_price') || '',
        search: searchParams.get('search') || '',
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.category) params.append('category', filters.category);
            if (filters.min_price) params.append('min_price', filters.min_price);
            if (filters.max_price) params.append('max_price', filters.max_price);
            if (filters.search) params.append('search', filters.search);

            const [itemsRes, categoriesRes] = await Promise.all([
                api.get(`/menu-items/?${params.toString()}`),
                api.get('/categories/'),
            ]);
            setItems(itemsRes.data.results || itemsRes.data || []);
            setCategories(categoriesRes.data || []);
        } catch (error) {
            console.error('Error fetching menu:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters({ ...filters, [name]: value });
    };

    const applyFilters = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (filters.category) params.append('category', filters.category);
        if (filters.min_price) params.append('min_price', filters.min_price);
        if (filters.max_price) params.append('max_price', filters.max_price);
        if (filters.search) params.append('search', filters.search);
        setSearchParams(params);
        fetchData();
    };

    const resetFilters = () => {
        setFilters({ category: '', min_price: '', max_price: '', search: '' });
        setSearchParams({});
        fetchData();
    };

    if (loading) {
        return <div className="loading-screen">Загрузка меню...</div>;
    }

    return (
        <div className="container" style={{ padding: '40px 20px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>✦ Наше меню ✦</h1>
            <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
                Блюда кавказской кухни, приготовленные с душой
            </p>

            {/* Фильтры */}
            <form onSubmit={applyFilters} style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: 'var(--shadow)', marginBottom: '30px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', alignItems: 'end' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Поиск</label>
                        <input
                            type="text"
                            name="search"
                            value={filters.search}
                            onChange={handleFilterChange}
                            placeholder="Название блюда"
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Категория</label>
                        <select name="category" value={filters.category} onChange={handleFilterChange}>
                            <option value="">Все категории</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.title}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Цена от</label>
                        <input
                            type="number"
                            name="min_price"
                            value={filters.min_price}
                            onChange={handleFilterChange}
                            placeholder="0"
                            min="0"
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Цена до</label>
                        <input
                            type="number"
                            name="max_price"
                            value={filters.max_price}
                            onChange={handleFilterChange}
                            placeholder="1000"
                            min="0"
                        />
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                    <button type="submit" className="btn-primary">Применить</button>
                    <button type="button" onClick={resetFilters} className="btn-secondary">Сбросить</button>
                </div>
            </form>

            {/* Результаты */}
            {items.length === 0 ? (
                <p style={{ textAlign: 'center', fontSize: '1.1rem', color: '#666', padding: '40px 0' }}>
                    Блюда не найдены. Попробуйте изменить параметры поиска.
                </p>
            ) : (
                <>
                    <p style={{ color: '#666', marginBottom: '16px' }}>Найдено: {items.length} блюд</p>
                    <div className="menu-grid">
                        {items.map((item) => (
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
                                        {item.is_signature && (
                                            <div className="signature">✦ Фирменное</div>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default MenuPage;
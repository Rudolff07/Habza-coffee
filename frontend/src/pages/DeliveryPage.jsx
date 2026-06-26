// src/pages/DeliveryPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

const DeliveryPage = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: user?.first_name || user?.username || '',
        phone: user?.phone || '',
        address: '',
        comment: '',
        items: [],
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [selectedItem, setSelectedItem] = useState('');
    const [quantity, setQuantity] = useState(1);

    const fetchData = async () => {
        try {
            const [ordersRes, menuRes] = await Promise.all([
                api.get('/delivery-orders/'),
                api.get('/menu-items/'),
            ]);
            setOrders(ordersRes.data.results || ordersRes.data || []);
            setMenuItems(menuRes.data.results || menuRes.data || []);
        } catch (err) {
            console.error('Error fetching delivery data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const addItemToOrder = () => {
        if (!selectedItem) return;
        const item = menuItems.find((i) => i.id === parseInt(selectedItem));
        if (!item) return;

        setFormData({
            ...formData,
            items: [
                ...formData.items,
                { menu_item: item.id, title: item.title, price: item.price, quantity: quantity },
            ],
        });
        setSelectedItem('');
        setQuantity(1);
    };

    const removeItemFromOrder = (index) => {
        const newItems = [...formData.items];
        newItems.splice(index, 1);
        setFormData({ ...formData, items: newItems });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.items.length === 0) {
            setError('Добавьте хотя бы одно блюдо в заказ.');
            return;
        }
        setSubmitting(true);
        setError('');
        setSuccess('');

        const payload = {
            name: formData.name,
            phone: formData.phone,
            address: formData.address,
            comment: formData.comment,
            items: formData.items.map((item) => ({
                menu_item: item.menu_item,
                quantity: item.quantity,
            })),
        };

        try {
            await api.post('/delivery-orders/', payload);
            setSuccess('Заказ успешно оформлен!');
            setFormData({
                ...formData,
                address: '',
                comment: '',
                items: [],
            });
            fetchData();
        } catch (err) {
            console.error('Error creating order:', err);
            setError('Не удалось оформить заказ. Попробуйте позже.');
        } finally {
            setSubmitting(false);
        }
    };

    const statusMap = {
        new: { label: 'Новый', color: '#C49A6C' },
        processing: { label: 'В обработке', color: '#2D4A33' },
        delivered: { label: 'Доставлен', color: '#065F46' },
        cancelled: { label: 'Отменён', color: '#8B2A2A' },
    };

    if (loading) {
        return <div className="loading-screen">Загрузка...</div>;
    }

    const totalPrice = formData.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <div className="container" style={{ padding: '40px 20px', maxWidth: '900px' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>✦ Доставка ✦</h1>
            <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
                Закажите любимые блюда с доставкой на дом
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
                {/* Форма заказа */}
                <div style={{ background: 'white', padding: '32px', borderRadius: '16px', boxShadow: 'var(--shadow)' }}>
                    <h3 style={{ marginBottom: '20px' }}>Оформление заказа</h3>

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
                        <div className="form-group">
                            <label>Имя *</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Телефон *</label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Адрес доставки *</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                required
                                placeholder="Укажите адрес"
                            />
                        </div>
                        <div className="form-group">
                            <label>Комментарий</label>
                            <input
                                type="text"
                                name="comment"
                                value={formData.comment}
                                onChange={handleChange}
                                placeholder="Пожелания к заказу"
                            />
                        </div>

                        <div style={{ borderTop: '1px solid #E8DDD5', paddingTop: '16px', marginTop: '8px' }}>
                            <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Добавить блюдо</label>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <select
                                    value={selectedItem}
                                    onChange={(e) => setSelectedItem(e.target.value)}
                                    style={{ flex: 1, padding: '10px 14px', border: '2px solid #E8DDD5', borderRadius: '8px', fontSize: '1rem' }}
                                >
                                    <option value="">Выберите блюдо</option>
                                    {menuItems.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.title} — {item.price} ₽
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="number"
                                    value={quantity}
                                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                    min="1"
                                    style={{ width: '70px', padding: '10px', border: '2px solid #E8DDD5', borderRadius: '8px', textAlign: 'center' }}
                                />
                                <button type="button" onClick={addItemToOrder} className="btn-secondary" style={{ padding: '8px 16px' }}>
                                    Добавить
                                </button>
                            </div>
                        </div>

                        {/* Список позиций в заказе */}
                        {formData.items.length > 0 && (
                            <div style={{ marginTop: '16px' }}>
                                <p style={{ fontWeight: '600' }}>Ваш заказ:</p>
                                {formData.items.map((item, index) => (
                                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #E8DDD5' }}>
                                        <span>{item.title} × {item.quantity}</span>
                                        <span>{item.price * item.quantity} ₽</span>
                                        <button type="button" onClick={() => removeItemFromOrder(index)} style={{ background: 'none', border: 'none', color: '#8B2A2A', cursor: 'pointer', fontSize: '1.2rem' }}>
                                            ✕
                                        </button>
                                    </div>
                                ))}
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '1.1rem', paddingTop: '12px', borderTop: '2px solid var(--primary-gold)' }}>
                                    <span>Итого:</span>
                                    <span>{totalPrice} ₽</span>
                                </div>
                            </div>
                        )}

                        <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '20px' }} disabled={submitting}>
                            {submitting ? 'Оформление...' : 'Оформить заказ'}
                        </button>
                    </form>
                </div>

                {/* Список заказов */}
                <div>
                    <h3 style={{ marginBottom: '16px' }}>Мои заказы</h3>
                    {orders.length === 0 ? (
                        <p style={{ color: '#666' }}>У вас пока нет заказов.</p>
                    ) : (
                        orders.map((order) => (
                            <div key={order.id} style={{ background: 'white', padding: '16px 20px', borderRadius: '12px', boxShadow: 'var(--shadow)', marginBottom: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                    <div>
                                        <strong>Заказ #{order.id}</strong>
                                        <span style={{ marginLeft: '12px', color: '#666', fontSize: '0.9rem' }}>
                                            {new Date(order.created_at).toLocaleDateString('ru-RU')}
                                        </span>
                                    </div>
                                    <span style={{
                                        display: 'inline-block',
                                        padding: '2px 14px',
                                        borderRadius: '20px',
                                        fontSize: '0.8rem',
                                        fontWeight: '600',
                                        background: statusMap[order.status]?.color || '#999',
                                        color: 'white'
                                    }}>
                                        {statusMap[order.status]?.label || order.status}
                                    </span>
                                </div>
                                <div style={{ color: '#666', fontSize: '0.9rem', marginTop: '4px' }}>
                                    {order.address} | {order.total_price} ₽
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default DeliveryPage;
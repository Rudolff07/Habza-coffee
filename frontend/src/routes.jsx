// src/routes.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Layout
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';

// Pages
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import MenuItemDetail from './pages/MenuItemDetail';
import ReviewsPage from './pages/ReviewsPage';
import CreateReview from './pages/CreateReview';
import ReservationsPage from './pages/ReservationsPage';
import DeliveryPage from './pages/DeliveryPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

const AppRoutes = () => {
    const { loading } = useAuth();

    if (loading) {
        return <div className="loading-screen">Загрузка...</div>;
    }

    return (
        <BrowserRouter>
            <div className="app-container">
                <Header />
                <main className="main-content">
                    <Routes>
                        {/* Публичные маршруты */}
                        <Route path="/" element={<HomePage />} />
                        <Route path="/menu" element={<MenuPage />} />
                        <Route path="/menu/:id" element={<MenuItemDetail />} />
                        <Route path="/reviews" element={<ReviewsPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />

                        {/* Защищенные маршруты (требуют авторизации) */}
                        <Route element={<ProtectedRoute />}>
                            <Route path="/reviews/create" element={<CreateReview />} />
                            <Route path="/reservations" element={<ReservationsPage />} />
                            <Route path="/delivery" element={<DeliveryPage />} />
                        </Route>

                        {/* Перенаправление */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>
                <Footer />
            </div>
        </BrowserRouter>
    );
};

export default AppRoutes;
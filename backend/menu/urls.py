"""
URL-маршруты приложения menu (через DRF DefaultRouter).
Базовый префикс (см. config/urls.py): /api/
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r"categories", views.MenuCategoryViewSet, basename="category")
router.register(r"menu-items", views.MenuItemViewSet, basename="menu-item")
router.register(r"reviews", views.ReviewViewSet, basename="review")
router.register(r"reservations", views.ReservationViewSet, basename="reservation")
router.register(r"delivery-orders", views.DeliveryOrderViewSet, basename="delivery-order")

urlpatterns = [
    path("", include(router.urls)),
]

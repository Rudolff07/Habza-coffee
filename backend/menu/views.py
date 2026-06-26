"""
ViewSet'ы приложения menu — реализуют REST API с CRUD-операциями,
пагинацией, поиском, фильтрацией и разграничением доступа.
"""
from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import MenuCategory, MenuItem, Review, Reservation, DeliveryOrder
from .serializers import (
    MenuCategorySerializer,
    MenuItemListSerializer,
    MenuItemDetailSerializer,
    MenuItemCreateUpdateSerializer,
    ReviewSerializer,
    ReservationSerializer,
    DeliveryOrderSerializer,
)
from .permissions import IsAuthorOrReadOnly, IsAdminOrReadOnly
from .filters import MenuItemFilter


class MenuCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    GET /api/categories/        — список категорий меню
    GET /api/categories/{id}/   — детали категории
    Категории редактируются только через админ-панель (по ТЗ методички).
    """
    queryset = MenuCategory.objects.all()
    serializer_class = MenuCategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class MenuItemViewSet(viewsets.ModelViewSet):
    """
    Полноценный CRUD для блюд меню.

    GET    /api/menu-items/                 — список (публично, с пагинацией)
    GET    /api/menu-items/{id}/             — детально (публично)
    POST   /api/menu-items/                  — создать (только авторизованные)
    PUT/PATCH /api/menu-items/{id}/          — изменить (только автор/админ)
    DELETE /api/menu-items/{id}/             — удалить (только автор/админ)
    POST   /api/menu-items/{id}/increment_views/ — увеличить счётчик просмотров
    GET    /api/menu-items/by_category/?category_slug=... — блюда по категории

    Поддерживает поиск (?search=) по названию и описанию,
    фильтрацию (?category=, ?min_price=, ?max_price=, ?is_signature=)
    и сортировку (?ordering=price / -created_at и т.д.)
    """
    queryset = MenuItem.objects.filter(is_published=True).select_related("category", "author")
    filterset_class = MenuItemFilter
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title", "description"]
    ordering_fields = ["price", "created_at", "views"]

    def get_serializer_class(self):
        if self.action == "list":
            return MenuItemListSerializer
        elif self.action in ["create", "update", "partial_update"]:
            return MenuItemCreateUpdateSerializer
        return MenuItemDetailSerializer

    def get_permissions(self):
        if self.action in ["update", "partial_update", "destroy"]:
            return [IsAuthorOrReadOnly()]
        elif self.action == "create":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=["post"], permission_classes=[permissions.AllowAny])
    def increment_views(self, request, pk=None):
        item = self.get_object()
        item.views += 1
        item.save(update_fields=["views"])
        return Response({"views": item.views})

    @action(detail=False, methods=["get"], permission_classes=[permissions.AllowAny])
    def by_category(self, request):
        slug = request.query_params.get("category_slug")
        items = self.get_queryset()
        if slug:
            items = items.filter(category__slug=slug)
        page = self.paginate_queryset(items)
        serializer = MenuItemListSerializer(page or items, many=True)
        if page is not None:
            return self.get_paginated_response(serializer.data)
        return Response(serializer.data)


class ReviewViewSet(viewsets.ModelViewSet):
    """
    GET  /api/reviews/        — список опубликованных отзывов (публично)
    POST /api/reviews/        — оставить отзыв (только авторизованные)
    Редактирование/удаление отзывов — только администратор.
    """
    queryset = Review.objects.filter(is_published=True)
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.action == "create":
            return [permissions.IsAuthenticated()]
        if self.action in ["update", "partial_update", "destroy"]:
            return [IsAdminOrReadOnly()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        user = self.request.user
        serializer.save(user=user, guest_name=serializer.validated_data.get("guest_name") or user.username)


class ReservationViewSet(viewsets.ModelViewSet):
    """
    POST /api/reservations/        — создать бронирование (доступно всем, гость может бронировать без регистрации)
    GET  /api/reservations/        — список своих бронирований (авторизованный) или всех (админ)
    Используется формой "Бронирование" на сайте.
    """
    serializer_class = ReservationSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.is_staff:
            return Reservation.objects.all()
        if user.is_authenticated:
            return Reservation.objects.filter(user=user)
        return Reservation.objects.none()

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)


class DeliveryOrderViewSet(viewsets.ModelViewSet):
    """
    POST /api/delivery-orders/      — оформить заказ на доставку (доступно всем)
    GET  /api/delivery-orders/      — список своих заказов (авторизованный) или всех (админ)
    Принимает вложенный список позиций items=[{menu_item, quantity}, ...]
    """
    serializer_class = DeliveryOrderSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.is_staff:
            return DeliveryOrder.objects.all().prefetch_related("items")
        if user.is_authenticated:
            return DeliveryOrder.objects.filter(user=user).prefetch_related("items")
        return DeliveryOrder.objects.none()

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)

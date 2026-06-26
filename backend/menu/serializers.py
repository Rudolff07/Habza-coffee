"""
Сериализаторы приложения menu.
"""
from rest_framework import serializers
from django.db import transaction
from .models import (
    MenuCategory, MenuItem, Review, Reservation,
    DeliveryOrder, DeliveryOrderItem,
)


class MenuCategorySerializer(serializers.ModelSerializer):
    items_count = serializers.IntegerField(source="items.count", read_only=True)

    class Meta:
        model = MenuCategory
        fields = ["id", "title", "slug", "order", "items_count"]


class MenuItemListSerializer(serializers.ModelSerializer):
    """Сериализатор для списка блюд (облегчённый)."""

    category_title = serializers.CharField(source="category.title", read_only=True)

    class Meta:
        model = MenuItem
        fields = [
            "id", "title", "price", "photo", "category", "category_title",
            "is_signature", "views",
        ]


class MenuItemDetailSerializer(serializers.ModelSerializer):
    """Сериализатор для детального просмотра блюда."""

    category = MenuCategorySerializer(read_only=True)
    author = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = MenuItem
        fields = "__all__"


class MenuItemCreateUpdateSerializer(serializers.ModelSerializer):
    """Сериализатор для создания/редактирования блюда (приватная часть)."""

    class Meta:
        model = MenuItem
        fields = [
            "id", "title", "description", "price", "photo",
            "category", "is_published", "is_signature",
        ]
        extra_kwargs = {
            'is_signature': {'required': False},  # Делаем поле необязательным
        }


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ["id", "guest_name", "photo", "rating", "text", "created_at"]
        read_only_fields = ["id", "created_at"]


class ReservationSerializer(serializers.ModelSerializer):
    """
    Сериализатор бронирования столика.
    Поля name/phone обязательны, валидация количества гостей — на уровне модели (1-8).
    """

    class Meta:
        model = Reservation
        fields = [
            "id", "name", "phone", "guests_count", "date", "time",
            "comment", "status", "created_at",
        ]
        read_only_fields = ["id", "status", "created_at"]


class DeliveryOrderItemSerializer(serializers.ModelSerializer):
    """Позиция заказа на доставку — при создании принимаем id блюда и количество."""

    menu_item_title = serializers.CharField(source="menu_item.title", read_only=True)

    class Meta:
        model = DeliveryOrderItem
        fields = ["id", "menu_item", "menu_item_title", "quantity", "price_at_order"]
        read_only_fields = ["id", "price_at_order"]


class DeliveryOrderSerializer(serializers.ModelSerializer):
    """
    Сериализатор заказа на доставку с вложенными позициями (nested write).
    Цена фиксируется на момент заказа из текущей цены блюда.
    """

    items = DeliveryOrderItemSerializer(many=True)

    class Meta:
        model = DeliveryOrder
        fields = [
            "id", "name", "phone", "address", "comment",
            "status", "total_price", "created_at", "items",
        ]
        read_only_fields = ["id", "status", "total_price", "created_at"]

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Заказ должен содержать хотя бы одну позицию.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop("items")
        order = DeliveryOrder.objects.create(**validated_data)
        total = 0
        for item_data in items_data:
            menu_item = item_data["menu_item"]
            quantity = item_data["quantity"]
            price = menu_item.price
            DeliveryOrderItem.objects.create(
                order=order, menu_item=menu_item, quantity=quantity, price_at_order=price
            )
            total += price * quantity
        order.total_price = total
        order.save(update_fields=["total_price"])
        return order

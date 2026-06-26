"""
Модульные тесты приложения menu.
Запуск: python manage.py test menu
"""
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from .models import MenuCategory, MenuItem, Reservation, DeliveryOrder

User = get_user_model()


class MenuCategoryTests(APITestCase):
    def setUp(self):
        self.category = MenuCategory.objects.create(title="Горячее", slug="hot", order=1)

    def test_list_categories_public(self):
        """Список категорий доступен без авторизации."""
        url = reverse("category-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)


class MenuItemTests(APITestCase):
    def setUp(self):
        self.category = MenuCategory.objects.create(title="Горячее", slug="hot", order=1)
        self.user = User.objects.create_user(username="chef", password="Pass12345")
        self.item = MenuItem.objects.create(
            title="Хычины с сыром", description="Тонкие лепёшки с начинкой",
            price=350, category=self.category, author=self.user,
        )

    def test_list_menu_items_public(self):
        """Список блюд доступен без авторизации, с пагинацией."""
        url = reverse("menu-item-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("results", response.data)

    def test_create_menu_item_requires_auth(self):
        """Создание блюда без авторизации запрещено."""
        url = reverse("menu-item-list")
        data = {"title": "Манты", "description": "Манты с мясом", "price": 400, "category": self.category.id}
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_menu_item_authenticated(self):
        """Авторизованный пользователь может создать блюдо."""
        self.client.force_authenticate(user=self.user)
        url = reverse("menu-item-list")
        data = {"title": "Манты", "description": "Манты с мясом", "price": 400, "category": self.category.id}
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(MenuItem.objects.count(), 2)

    def test_other_user_cannot_edit_item(self):
        """Пользователь не может редактировать чужое блюдо."""
        other_user = User.objects.create_user(username="other", password="Pass12345")
        self.client.force_authenticate(user=other_user)
        url = reverse("menu-item-detail", kwargs={"pk": self.item.pk})
        response = self.client.patch(url, {"title": "Новое название"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_search_menu_items(self):
        """Поиск по названию блюда работает корректно."""
        url = reverse("menu-item-list")
        response = self.client.get(url, {"search": "Хычины"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

    def test_increment_views(self):
        """Счётчик просмотров увеличивается при вызове action."""
        url = reverse("menu-item-increment-views", kwargs={"pk": self.item.pk})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.item.refresh_from_db()
        self.assertEqual(self.item.views, 1)


class ReservationTests(APITestCase):
    def test_create_reservation_without_auth(self):
        """Гость может оставить бронирование без регистрации."""
        url = reverse("reservation-list")
        data = {
            "name": "Алим", "phone": "+79991234567", "guests_count": 4,
            "date": "2026-07-01", "time": "19:00", "comment": "У окна, пожалуйста",
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Reservation.objects.count(), 1)

    def test_guests_count_validation(self):
        """Количество гостей должно быть в диапазоне 1-8."""
        url = reverse("reservation-list")
        data = {
            "name": "Алим", "phone": "+79991234567", "guests_count": 12,
            "date": "2026-07-01", "time": "19:00",
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class DeliveryOrderTests(APITestCase):
    def setUp(self):
        self.category = MenuCategory.objects.create(title="Горячее", slug="hot")
        self.item1 = MenuItem.objects.create(title="Лагман", price=380, category=self.category)
        self.item2 = MenuItem.objects.create(title="Шашлык из баранины", price=550, category=self.category)

    def test_create_delivery_order_with_items(self):
        """Заказ с несколькими позициями корректно считает итоговую сумму."""
        url = reverse("delivery-order-list")
        data = {
            "name": "Марьям", "phone": "+79997654321", "address": "ул. Горная, 5",
            "items": [
                {"menu_item": self.item1.id, "quantity": 2},
                {"menu_item": self.item2.id, "quantity": 1},
            ],
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        order = DeliveryOrder.objects.first()
        self.assertEqual(order.total_price, 380 * 2 + 550)

    def test_order_requires_at_least_one_item(self):
        """Заказ без позиций должен отклоняться."""
        url = reverse("delivery-order-list")
        data = {"name": "Марьям", "phone": "+79997654321", "address": "ул. Горная, 5", "items": []}
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

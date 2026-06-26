"""
Модульные тесты приложения users.
Запуск: python manage.py test users
"""
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from .models import User


class RegisterTests(APITestCase):
    def test_register_success(self):
        """Успешная регистрация нового пользователя."""
        url = reverse("register")
        data = {
            "username": "guest1",
            "email": "guest1@habza-coffee.ru",
            "password": "StrongPass123",
            "password2": "StrongPass123",
            "first_name": "Алим",
            "last_name": "Кулов",
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(username="guest1").exists())

    def test_register_password_mismatch(self):
        """Регистрация должна отклоняться при несовпадении паролей."""
        url = reverse("register")
        data = {
            "username": "guest2",
            "email": "guest2@habza-coffee.ru",
            "password": "StrongPass123",
            "password2": "OtherPass456",
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class AuthTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="testuser", password="Pass12345")

    def test_login_returns_tokens(self):
        """Вход по логину/паролю должен возвращать access и refresh токены."""
        url = reverse("token_obtain_pair")
        response = self.client.post(
            url, {"username": "testuser", "password": "Pass12345"}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_profile_requires_authentication(self):
        """Без токена доступ к профилю должен быть запрещён."""
        url = reverse("profile")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_authenticated_access(self):
        """С валидным токеном доступ к профилю разрешён."""
        login_url = reverse("token_obtain_pair")
        login_resp = self.client.post(
            login_url, {"username": "testuser", "password": "Pass12345"}, format="json"
        )
        access_token = login_resp.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access_token}")
        response = self.client.get(reverse("profile"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["username"], "testuser")

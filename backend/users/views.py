"""
Представления (views) приложения users.
Реализуют регистрацию и управление профилем.
Вход/обновление токена реализованы через стандартные view rest_framework_simplejwt
(подключены непосредственно в users/urls.py).
"""
from rest_framework import generics, permissions
from .serializers import RegisterSerializer, ProfileUpdateSerializer


class RegisterView(generics.CreateAPIView):
    """
    POST /api/auth/register/
    Регистрация нового пользователя. Доступно всем (в т.ч. неавторизованным).
    """
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class ProfileView(generics.RetrieveUpdateAPIView):
    """
    GET /api/auth/profile/      — получить данные своего профиля
    PUT/PATCH /api/auth/profile/ — обновить свой профиль
    Доступно только авторизованным пользователям.
    """
    serializer_class = ProfileUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

"""
Кастомные разрешения приложения menu.
"""
from rest_framework import permissions


class IsAuthorOrReadOnly(permissions.BasePermission):
    """Изменять/удалять запись может только её автор (или staff)."""

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user and request.user.is_staff:
            return True
        return getattr(obj, "author_id", None) == request.user.id


class IsAdminOrReadOnly(permissions.BasePermission):
    """Изменять данные могут только администраторы (is_staff)."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_staff)

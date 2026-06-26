"""
Фильтры для REST API приложения menu (django-filter).
"""
import django_filters
from .models import MenuItem
from django.db import models


class MenuItemFilter(django_filters.FilterSet):
    category = django_filters.NumberFilter(field_name="category__id")
    category_slug = django_filters.CharFilter(field_name="category__slug")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    is_signature = django_filters.BooleanFilter(field_name="is_signature")
    search = django_filters.CharFilter(method='filter_search')

    class Meta:
        model = MenuItem
        fields = ["category", "category_slug", "min_price", "max_price", "is_signature"]

    def filter_search(self, queryset, name, value):
        # Поиск по названию и описанию
        return queryset.filter(
            models.Q(title__icontains=value) |
            models.Q(description__icontains=value)
        )

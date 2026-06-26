from django.contrib import admin
from .models import (
    MenuCategory, MenuItem, Review, Reservation,
    DeliveryOrder, DeliveryOrderItem,
)


@admin.register(MenuCategory)
class MenuCategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "slug", "order")
    list_display_links = ("id", "title")
    search_fields = ("title",)
    prepopulated_fields = {"slug": ("title",)}


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = (
        "id", "title", "category", "price", "author",
        "is_published", "is_signature", "views", "created_at",
    )
    list_display_links = ("id", "title")
    search_fields = ("title", "description")
    list_editable = ("is_published", "is_signature")
    list_filter = ("category", "is_published", "is_signature")
    readonly_fields = ("views",)


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("id", "guest_name", "rating", "is_published", "created_at")
    list_editable = ("is_published",)
    list_filter = ("rating", "is_published")
    search_fields = ("guest_name", "text")


@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "phone", "guests_count", "date", "time", "status")
    list_editable = ("status",)
    list_filter = ("status", "date")
    search_fields = ("name", "phone")


class DeliveryOrderItemInline(admin.TabularInline):
    model = DeliveryOrderItem
    extra = 0
    readonly_fields = ("price_at_order",)


@admin.register(DeliveryOrder)
class DeliveryOrderAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "phone", "address", "status", "total_price", "created_at")
    list_editable = ("status",)
    list_filter = ("status", "created_at")
    search_fields = ("name", "phone", "address")
    readonly_fields = ("total_price",)
    inlines = [DeliveryOrderItemInline]

"""
Модели предметной области приложения menu.

Сущности:
- MenuCategory  — категория меню (Горячее, Выпечка и лепёшки, Салаты, Напитки)
- MenuItem      — блюдо (основная сущность, аналог "Поста" по методичке)
- Review        — отзыв гостя
- Reservation   — бронирование столика
- DeliveryOrder / DeliveryOrderItem — заказ на доставку и его состав

Связи:
- MenuCategory (1) -> (N) MenuItem
- User (1) -> (N) MenuItem (author, кто добавил блюдо в админке/CRUD)
- User (1) -> (N) Review
- MenuItem (1) -> (N) DeliveryOrderItem -> DeliveryOrder (N)
"""
from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class MenuCategory(models.Model):
    """Категория блюд меню."""

    title = models.CharField(
        max_length=150, db_index=True, unique=True, verbose_name="Название категории"
    )
    slug = models.SlugField(
        max_length=160, unique=True, verbose_name="Слаг (для URL)"
    )
    order = models.PositiveSmallIntegerField(
        default=0, verbose_name="Порядок отображения"
    )

    class Meta:
        verbose_name = "Категория меню"
        verbose_name_plural = "Категории меню"
        ordering = ["order", "title"]

    def __str__(self):
        return self.title


class MenuItem(models.Model):
    """
    Блюдо меню — основная сущность приложения (аналог Recipe из методички).
    """

    title = models.CharField(max_length=200, verbose_name="Название блюда")
    description = models.TextField(verbose_name="Описание", blank=True)
    price = models.DecimalField(
        max_digits=8, decimal_places=2, verbose_name="Цена, ₽"
    )
    photo = models.ImageField(
        upload_to="menu_photos/%Y/%m/%d", verbose_name="Фото блюда", blank=True
    )
    category = models.ForeignKey(
        MenuCategory,
        on_delete=models.PROTECT,
        related_name="items",
        verbose_name="Категория",
    )
    is_published = models.BooleanField(default=True, verbose_name="Опубликовано")
    is_signature = models.BooleanField(
        default=False, verbose_name="Фирменное блюдо"
    )
    views = models.PositiveIntegerField(default=0, verbose_name="Просмотры")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Дата создания")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Дата обновления")
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="menu_items",
        verbose_name="Автор записи",
    )

    class Meta:
        verbose_name = "Блюдо"
        verbose_name_plural = "Блюда"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["category"], name="idx_item_category"),
            models.Index(fields=["created_at"], name="idx_item_created"),
        ]

    def __str__(self):
        return self.title


class Review(models.Model):
    """Отзыв гостя о ресторане."""

    guest_name = models.CharField(max_length=120, verbose_name="Имя гостя")
    photo = models.ImageField(
        upload_to="review_photos/%Y/%m/%d", verbose_name="Фото гостя", blank=True
    )
    rating = models.PositiveSmallIntegerField(
        default=5,
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        verbose_name="Оценка (1-5)",
    )
    text = models.TextField(verbose_name="Текст отзыва")
    is_published = models.BooleanField(default=True, verbose_name="Опубликован")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Дата создания")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviews",
        verbose_name="Пользователь",
    )

    class Meta:
        verbose_name = "Отзыв"
        verbose_name_plural = "Отзывы"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.guest_name} — {self.rating}★"


class Reservation(models.Model):
    """Бронирование столика."""

    STATUS_NEW = "new"
    STATUS_CONFIRMED = "confirmed"
    STATUS_CANCELLED = "cancelled"
    STATUS_CHOICES = [
        (STATUS_NEW, "Новая"),
        (STATUS_CONFIRMED, "Подтверждена"),
        (STATUS_CANCELLED, "Отменена"),
    ]

    name = models.CharField(max_length=120, verbose_name="Имя")
    phone = models.CharField(max_length=20, verbose_name="Телефон")
    guests_count = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(8)],
        verbose_name="Количество гостей",
    )
    date = models.DateField(verbose_name="Дата")
    time = models.TimeField(verbose_name="Время")
    comment = models.TextField(blank=True, verbose_name="Комментарий")
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default=STATUS_NEW, verbose_name="Статус"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Создано")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reservations",
        verbose_name="Пользователь",
    )

    class Meta:
        verbose_name = "Бронирование"
        verbose_name_plural = "Бронирования"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Бронь {self.name} на {self.date} {self.time}"


class DeliveryOrder(models.Model):
    """Заказ на доставку."""

    STATUS_NEW = "new"
    STATUS_PROCESSING = "processing"
    STATUS_DELIVERED = "delivered"
    STATUS_CANCELLED = "cancelled"
    STATUS_CHOICES = [
        (STATUS_NEW, "Новый"),
        (STATUS_PROCESSING, "В обработке"),
        (STATUS_DELIVERED, "Доставлен"),
        (STATUS_CANCELLED, "Отменён"),
    ]

    name = models.CharField(max_length=120, verbose_name="Имя")
    phone = models.CharField(max_length=20, verbose_name="Телефон")
    address = models.CharField(max_length=255, verbose_name="Адрес доставки")
    comment = models.TextField(blank=True, verbose_name="Комментарий")
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default=STATUS_NEW, verbose_name="Статус"
    )
    total_price = models.DecimalField(
        max_digits=9, decimal_places=2, default=0, verbose_name="Сумма заказа, ₽"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Создано")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="delivery_orders",
        verbose_name="Пользователь",
    )

    class Meta:
        verbose_name = "Заказ на доставку"
        verbose_name_plural = "Заказы на доставку"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Заказ №{self.pk} от {self.name}"

    def recalculate_total(self):
        total = sum(item.subtotal for item in self.items.all())
        self.total_price = total
        self.save(update_fields=["total_price"])


class DeliveryOrderItem(models.Model):
    """Позиция в заказе на доставку (связь MenuItem <-> DeliveryOrder)."""

    order = models.ForeignKey(
        DeliveryOrder, on_delete=models.CASCADE, related_name="items", verbose_name="Заказ"
    )
    menu_item = models.ForeignKey(
        MenuItem, on_delete=models.PROTECT, related_name="order_items", verbose_name="Блюдо"
    )
    quantity = models.PositiveSmallIntegerField(default=1, verbose_name="Количество")
    price_at_order = models.DecimalField(
        max_digits=8, decimal_places=2, verbose_name="Цена на момент заказа, ₽"
    )

    class Meta:
        verbose_name = "Позиция заказа"
        verbose_name_plural = "Позиции заказа"

    def __str__(self):
        return f"{self.menu_item.title} x{self.quantity}"

    @property
    def subtotal(self):
        return self.price_at_order * self.quantity

"""
Команда наполнения базы данных начальным контентом сайта Habza Coffee.

Запуск:
    python manage.py seed_data

Создаёт категории меню и блюда согласно ТЗ заказчика, а также 4 отзыва
для раздела "Отзывы". Безопасна для повторного запуска (использует
get_or_create).
"""
from django.core.management.base import BaseCommand
from menu.models import MenuCategory, MenuItem, Review


CATEGORIES = [
    {"title": "Горячее", "slug": "hot", "order": 1},
    {"title": "Выпечка и лепёшки", "slug": "bakery", "order": 2},
    {"title": "Салаты", "slug": "salads", "order": 3},
    {"title": "Напитки", "slug": "drinks", "order": 4},
]

ITEMS = [
    {
        "title": "Хычины с сыром и зеленью",
        "category_slug": "bakery",
        "price": 320,
        "description": "Тонкие лепёшки с начинкой из сыра и свежей зелени, выпеченные на сухой сковороде.",
        "is_signature": True,
    },
    {
        "title": "Манты",
        "category_slug": "hot",
        "price": 380,
        "description": "Паровые манты с сочной мясной начинкой и луком, подаются со сметаной.",
        "is_signature": False,
    },
    {
        "title": "Шашлык из баранины",
        "category_slug": "hot",
        "price": 590,
        "description": "Маринованная баранина на углях с традиционными специями.",
        "is_signature": True,
    },
    {
        "title": "Лагман",
        "category_slug": "hot",
        "price": 410,
        "description": "Наваристый суп с домашней лапшой, мясом и овощами.",
        "is_signature": False,
    },
    {
        "title": "Суп харчо",
        "category_slug": "hot",
        "price": 350,
        "description": "Острый суп на основе говядины с рисом, томатами и грецким орехом.",
        "is_signature": False,
    },
    {
        "title": "Лепёшки на тандыре",
        "category_slug": "bakery",
        "price": 180,
        "description": "Свежие лепёшки, выпеченные в традиционной тандырной печи.",
        "is_signature": False,
    },
    {
        "title": "Калмыцкий чай",
        "category_slug": "drinks",
        "price": 220,
        "description": "Чай с молоком, маслом и специями по традиционному рецепту.",
        "is_signature": False,
    },
    {
        "title": "Кофе по-восточному",
        "category_slug": "drinks",
        "price": 190,
        "description": "Крепкий кофе, сваренный на песке в турке с кардамоном.",
        "is_signature": False,
    },
    {
        "title": "Халва",
        "category_slug": "bakery",
        "price": 150,
        "description": "Десерт из карамелизированной муки и орехов.",
        "is_signature": False,
    },
    {
        "title": "Пахлава",
        "category_slug": "bakery",
        "price": 210,
        "description": "Слоёный десерт с орехами в медовом сиропе.",
        "is_signature": False,
    },
]

REVIEWS = [
    {
        "guest_name": "Алим",
        "rating": 5,
        "text": "Очень вкусные хычины, атмосфера как дома в горах!",
    },
    {
        "guest_name": "Марьям",
        "rating": 5,
        "text": "Лучший лагман в городе, всегда заказываю его с собой.",
    },
    {
        "guest_name": "Astemir",
        "rating": 5,
        "text": "Гостеприимство на высоте, персонал всегда рад помочь с выбором блюд.",
    },
    {
        "guest_name": "Зарина",
        "rating": 4,
        "text": "Прекрасное место для семейного обеда, особенно понравился шашлык из баранины.",
    },
]


class Command(BaseCommand):
    help = "Наполняет базу данных начальным контентом сайта Habza Coffee"

    def handle(self, *args, **options):
        category_map = {}
        for cat_data in CATEGORIES:
            category, created = MenuCategory.objects.get_or_create(
                slug=cat_data["slug"],
                defaults={"title": cat_data["title"], "order": cat_data["order"]},
            )
            category_map[cat_data["slug"]] = category
            if created:
                self.stdout.write(self.style.SUCCESS(f"Создана категория: {category.title}"))

        for item_data in ITEMS:
            category = category_map[item_data["category_slug"]]
            item, created = MenuItem.objects.get_or_create(
                title=item_data["title"],
                defaults={
                    "category": category,
                    "price": item_data["price"],
                    "description": item_data["description"],
                    "is_signature": item_data["is_signature"],
                },
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f"Создано блюдо: {item.title}"))

        for review_data in REVIEWS:
            review, created = Review.objects.get_or_create(
                guest_name=review_data["guest_name"],
                text=review_data["text"],
                defaults={"rating": review_data["rating"]},
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f"Создан отзыв от: {review.guest_name}"))

        self.stdout.write(self.style.SUCCESS("Наполнение базы данных завершено успешно."))

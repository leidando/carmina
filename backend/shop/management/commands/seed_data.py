from django.core.management.base import BaseCommand
from shop.models import User, FlowerCategory, Flower, BouquetTemplate, InventoryRecord


class Command(BaseCommand):
    help = 'Seed the database with sample flower inventory, bouquets, and users.'

    def handle(self, *args, **options):
        if User.objects.filter(email='admin@carminas.com').exists():
            self.stdout.write(self.style.WARNING('Seed data already installed.'))
            return

        admin = User.objects.create_superuser(email='admin@carminas.com', password='AdminPass123', first_name='Carmina')
        admin.email_verified = True
        admin.save()
        customer = User.objects.create_user(email='jane@flowers.com', password='Customer123', first_name='Jane', last_name='Doe', email_verified=True)

        categories = [
            {'name': 'Roses', 'slug': 'roses', 'description': 'Classic romantic flower collection.'},
            {'name': 'Lilies', 'slug': 'lilies', 'description': 'Elegant stems for celebrations.'},
            {'name': 'Seasonal', 'slug': 'seasonal', 'description': 'Fresh picks from our current season.'},
        ]
        category_objs = {}
        for category in categories:
            obj, _ = FlowerCategory.objects.get_or_create(**category)
            category_objs[category['slug']] = obj

        flowers = [
            {'name': 'Pink Rose', 'category': category_objs['roses'], 'flower_type': 'rose', 'color': 'pink', 'price': 12.50, 'stock': 42, 'description': 'Delicate pink roses with a soft scent.'},
            {'name': 'Cream Lily', 'category': category_objs['lilies'], 'flower_type': 'lily', 'color': 'cream', 'price': 14.00, 'stock': 34, 'description': 'Premium cream lilies for elegant arrangements.'},
            {'name': 'Lavender Wildflower', 'category': category_objs['seasonal'], 'flower_type': 'wildflower', 'color': 'lavender', 'price': 8.00, 'stock': 50, 'description': 'Light and airy lavender wildflowers.'},
        ]
        flower_objs = []
        for item in flowers:
            flower = Flower.objects.create(**item)
            flower_objs.append(flower)
            InventoryRecord.objects.update_or_create(flower=flower, defaults={'quantity_on_hand': flower.stock, 'low_stock_threshold': 12})

        bouquets = [
            {'title': 'Rose Petal Romance', 'description': 'A romantic bouquet filled with pink roses, perfect for anniversaries.', 'occasion': 'romantic', 'theme': 'classic', 'color_palette': 'pink,cream', 'base_price': 98.00, 'is_active': True},
            {'title': 'Elegant Lily Dream', 'description': 'A luxurious lily arrangement for formal occasions and celebrations.', 'occasion': 'wedding', 'theme': 'elegant', 'color_palette': 'cream,white', 'base_price': 110.00, 'is_active': True},
            {'title': 'Lavender Garden Joy', 'description': 'A fun, fragrant mix of seasonal lavender and wildflowers.', 'occasion': 'birthday', 'theme': 'fun', 'color_palette': 'lavender,pink', 'base_price': 78.00, 'is_active': True},
        ]
        for index, bouquet_data in enumerate(bouquets):
            bouquet = BouquetTemplate.objects.create(**bouquet_data)
            bouquet.flowers.set(flower_objs[: index + 1])

        self.stdout.write(self.style.SUCCESS('Seed data installed successfully.'))

from django.core.management.base import BaseCommand
from categories.models import Category


# All 20 default categories from frontend constants/index.ts
DEFAULT_CATEGORIES = [
    # Income categories
    {'name': 'Salary', 'icon': 'briefcase-outline', 'color': '#10B981', 'type': 'income'},
    {'name': 'Freelance', 'icon': 'laptop', 'color': '#6C63FF', 'type': 'income'},
    {'name': 'Investment', 'icon': 'trending-up', 'color': '#3B82F6', 'type': 'income'},
    {'name': 'Business', 'icon': 'storefront-outline', 'color': '#F59E0B', 'type': 'income'},
    {'name': 'Rental', 'icon': 'home-outline', 'color': '#8B5CF6', 'type': 'income'},
    {'name': 'Gift', 'icon': 'gift-outline', 'color': '#EC4899', 'type': 'income'},
    {'name': 'Refund', 'icon': 'cash-refund', 'color': '#14B8A6', 'type': 'income'},
    {'name': 'Other', 'icon': 'dots-horizontal-circle-outline', 'color': '#6B7280', 'type': 'income'},

    # Expense categories
    {'name': 'Food & Dining', 'icon': 'food', 'color': '#EF4444', 'type': 'expense'},
    {'name': 'Transportation', 'icon': 'car', 'color': '#F59E0B', 'type': 'expense'},
    {'name': 'Shopping', 'icon': 'shopping', 'color': '#EC4899', 'type': 'expense'},
    {'name': 'Entertainment', 'icon': 'movie-open-outline', 'color': '#8B5CF6', 'type': 'expense'},
    {'name': 'Bills & Utilities', 'icon': 'flash', 'color': '#3B82F6', 'type': 'expense'},
    {'name': 'Health', 'icon': 'heart-pulse', 'color': '#10B981', 'type': 'expense'},
    {'name': 'Education', 'icon': 'school', 'color': '#6C63FF', 'type': 'expense'},
    {'name': 'Housing', 'icon': 'home', 'color': '#14B8A6', 'type': 'expense'},
    {'name': 'Insurance', 'icon': 'shield-check-outline', 'color': '#6366F1', 'type': 'expense'},
    {'name': 'Personal Care', 'icon': 'face-man-shimmer', 'color': '#F472B6', 'type': 'expense'},
    {'name': 'Travel', 'icon': 'airplane', 'color': '#0EA5E9', 'type': 'expense'},
    {'name': 'Other', 'icon': 'dots-horizontal-circle-outline', 'color': '#6B7280', 'type': 'expense'},
]


class Command(BaseCommand):
    help = 'Seed the database with default categories from frontend constants'

    def handle(self, *args, **options):
        created_count = 0
        skipped_count = 0

        for cat_data in DEFAULT_CATEGORIES:
            obj, created = Category.objects.get_or_create(
                name=cat_data['name'],
                type=cat_data['type'],
                defaults={
                    'icon': cat_data['icon'],
                    'color': cat_data['color'],
                    'is_default': True,
                }
            )
            if created:
                created_count += 1
                self.stdout.write(self.style.SUCCESS(
                    f"  ✓ Created: {cat_data['name']} ({cat_data['type']})"
                ))
            else:
                skipped_count += 1
                self.stdout.write(self.style.WARNING(
                    f"  ⊘ Skipped (already exists): {cat_data['name']} ({cat_data['type']})"
                ))

        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS(
            f"Done! Created: {created_count}, Skipped: {skipped_count}"
        ))

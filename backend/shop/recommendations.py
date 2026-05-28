from django.db.models import Q
from .models import BouquetTemplate


def recommend_bouquets(criteria):
    occasion = criteria.get('occasion', '').lower()
    colors = [color.lower().strip() for color in criteria.get('colors', '').split(',') if color.strip()]
    budget = float(criteria.get('budget', 0) or 0)
    theme = criteria.get('theme', '').lower()
    preferences = [pref.strip().lower() for pref in criteria.get('preferences', '').split(',') if pref.strip()]

    queryset = BouquetTemplate.objects.filter(is_active=True)

    if occasion:
        queryset = queryset.filter(occasion__icontains=occasion)
    if theme:
        queryset = queryset.filter(theme__icontains=theme)
    if colors:
        color_queries = Q()
        for color in colors:
            color_queries |= Q(color_palette__icontains=color)
        queryset = queryset.filter(color_queries)
    if budget:
        queryset = queryset.filter(base_price__lte=budget)
    if preferences:
        pref_queries = Q()
        for pref in preferences:
            pref_queries |= Q(title__icontains=pref) | Q(description__icontains=pref)
        queryset = queryset.filter(pref_queries)

    return queryset.order_by('base_price')[:6]

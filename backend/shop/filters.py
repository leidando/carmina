import django_filters
from .models import BouquetTemplate, Flower


class BouquetTemplateFilter(django_filters.FilterSet):
    occasion = django_filters.CharFilter(field_name='occasion', lookup_expr='icontains')
    theme = django_filters.CharFilter(field_name='theme', lookup_expr='icontains')
    color = django_filters.CharFilter(field_name='color_palette', lookup_expr='icontains')
    min_price = django_filters.NumberFilter(field_name='base_price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='base_price', lookup_expr='lte')

    class Meta:
        model = BouquetTemplate
        fields = ['occasion', 'theme', 'color', 'min_price', 'max_price']


class FlowerFilter(django_filters.FilterSet):
    flower_type = django_filters.CharFilter(field_name='flower_type', lookup_expr='icontains')
    color = django_filters.CharFilter(field_name='color', lookup_expr='icontains')
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')

    class Meta:
        model = Flower
        fields = ['flower_type', 'color', 'min_price', 'max_price']

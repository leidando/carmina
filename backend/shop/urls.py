from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    UserViewSet,
    FlowerViewSet,
    BouquetTemplateViewSet,
    OrderViewSet,
    RecommendationAPIView,
    NotificationViewSet,
    ReviewViewSet,
    BouquetCustomizationViewSet,
    DashboardStatsAPIView,
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'flowers', FlowerViewSet)
router.register(r'bouquets', BouquetTemplateViewSet)
router.register(r'customizations', BouquetCustomizationViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'notifications', NotificationViewSet, basename='notification')
router.register(r'reviews', ReviewViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('recommendations/', RecommendationAPIView.as_view(), name='recommendations'),
    path('dashboard/', DashboardStatsAPIView.as_view(), name='dashboard_stats'),
]

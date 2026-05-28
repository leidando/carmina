from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.db.models import Count, F, Q, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from .filters import BouquetTemplateFilter, FlowerFilter
from .models import (
    User,
    Flower,
    BouquetTemplate,
    Order,
    Notification,
    Review,
    BouquetCustomization,
    InventoryRecord,
)
from .permissions import IsAdminOrReadOnly, IsOwnerOrAdmin
from .recommendations import recommend_bouquets
from .serializers import (
    UserSerializer,
    RegisterSerializer,
    ProfileSerializer,
    FlowerSerializer,
    BouquetTemplateSerializer,
    OrderSerializer,
    NotificationSerializer,
    ReviewSerializer,
    BouquetCustomizationSerializer,
)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['email', 'first_name', 'last_name']
    ordering_fields = ['date_joined', 'email']

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def register(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(email_verified=True)
        return Response({'detail': 'Account created successfully.'}, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def forgot_password(self, request):
        email = request.data.get('email')
        user = User.objects.filter(email=email).first()
        if user:
            token = default_token_generator.make_token(user)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            reset_url = f'{request.build_absolute_uri("/")}reset-password/?uid={uid}&token={token}'
            send_mail(
                'Password reset',
                f'Reset your password using this link: {reset_url}',
                None,
                [user.email],
                fail_silently=True,
            )
        return Response({'detail': 'If the account exists, a reset link has been sent.'})

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def reset_password(self, request):
        uid = request.data.get('uid')
        token = request.data.get('token')
        password = request.data.get('password')
        try:
            uid = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response({'detail': 'Invalid reset token.'}, status=status.HTTP_400_BAD_REQUEST)

        if default_token_generator.check_token(user, token):
            user.set_password(password)
            user.save()
            return Response({'detail': 'Password reset successfully.'})
        return Response({'detail': 'Invalid reset token.'}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        profile_serializer = ProfileSerializer(request.user.profile)
        return Response({'user': serializer.data, 'profile': profile_serializer.data})



class FlowerViewSet(viewsets.ModelViewSet):
    queryset = Flower.objects.filter(available=True).order_by('-created_at')
    serializer_class = FlowerSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_class = FlowerFilter
    search_fields = ['name', 'description']
    ordering_fields = ['price', 'stock', 'created_at']


class BouquetTemplateViewSet(viewsets.ModelViewSet):
    queryset = BouquetTemplate.objects.filter(is_active=True).order_by('-created_at')
    serializer_class = BouquetTemplateSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_class = BouquetTemplateFilter
    search_fields = ['title', 'description', 'occasion', 'theme', 'color_palette']
    ordering_fields = ['base_price', 'created_at']


class BouquetCustomizationViewSet(viewsets.ModelViewSet):
    queryset = BouquetCustomization.objects.all().order_by('-created_at')
    serializer_class = BouquetCustomizationSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_queryset(self):
        if self.request.user.is_admin:
            return super().get_queryset()
        return self.queryset.filter(user=self.request.user)


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().order_by('-created_at')
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['delivery_address', 'city', 'postal_code', 'phone', 'status']
    ordering_fields = ['created_at', 'total_amount', 'status']

    def get_queryset(self):
        if self.request.user.is_admin:
            return self.queryset
        return self.queryset.filter(user=self.request.user)


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Notification.objects.all().order_by('-created_at')
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]

    def get_queryset(self):
        if self.request.user.is_admin:
            return self.queryset
        return self.queryset.filter(user=self.request.user)


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all().order_by('-created_at')
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['comment', 'bouquet__title', 'user__email']
    ordering_fields = ['created_at', 'rating']

    def get_queryset(self):
        if self.request.user.is_admin:
            return self.queryset
        return self.queryset.filter(user=self.request.user)


class RecommendationAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data
        queryset = recommend_bouquets(data)
        serializer = BouquetTemplateSerializer(queryset, many=True)
        return Response(serializer.data)


class DashboardStatsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_admin:
            return Response({'detail': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

        sales = Order.objects.filter(status='completed').aggregate(total_sales=Sum('total_amount'))
        order_counts = Order.objects.count()
        low_stock = InventoryRecord.objects.filter(quantity_on_hand__lt=models.F('low_stock_threshold')).count()
        recent_orders = Order.objects.order_by('-created_at')[:5].values('id', 'status', 'total_amount', 'created_at', 'user__email')
        return Response({
            'total_sales': sales['total_sales'] or 0,
            'order_count': order_counts,
            'low_stock_alerts': low_stock,
            'recent_orders': recent_orders,
        })

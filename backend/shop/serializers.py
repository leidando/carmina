from django.contrib.auth import authenticate
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils import timezone
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from rest_framework import serializers
from .models import (
    User,
    CustomerProfile,
    FlowerCategory,
    Flower,
    BouquetTemplate,
    BouquetCustomization,
    Order,
    OrderItem,
    Payment,
    Notification,
    Review,
    ActivityLog,
    InventoryRecord,
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'date_joined', 'is_admin']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['email', 'first_name', 'last_name', 'password']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        return user


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerProfile
        fields = ['phone', 'address', 'city', 'country', 'bio']


class FlowerCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = FlowerCategory
        fields = ['id', 'name', 'slug', 'description']


class FlowerSerializer(serializers.ModelSerializer):
    category = FlowerCategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(source='category', queryset=FlowerCategory.objects.all(), write_only=True, required=False)

    class Meta:
        model = Flower
        fields = ['id', 'name', 'category', 'category_id', 'flower_type', 'color', 'price', 'stock', 'description', 'image', 'available', 'created_at']


class BouquetTemplateSerializer(serializers.ModelSerializer):
    flowers = FlowerSerializer(many=True, read_only=True)
    flower_ids = serializers.PrimaryKeyRelatedField(source='flowers', many=True, queryset=Flower.objects.all(), write_only=True, required=False)

    class Meta:
        model = BouquetTemplate
        fields = ['id', 'title', 'description', 'occasion', 'theme', 'color_palette', 'base_price', 'image', 'flowers', 'flower_ids', 'is_active', 'created_at']


class BouquetCustomizationSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = BouquetCustomization
        fields = ['id', 'user', 'name', 'wrapper', 'ribbon', 'message', 'selected_flowers', 'estimated_price', 'created_at']
        read_only_fields = ['user', 'estimated_price', 'created_at']

    def create(self, validated_data):
        request = self.context['request']
        validated_data['user'] = request.user
        selected_flowers = validated_data.get('selected_flowers', [])
        estimated_price = 0
        if selected_flowers:
            flower_ids = [item.get('flower_id') for item in selected_flowers if item.get('flower_id')]
            flowers = Flower.objects.filter(id__in=flower_ids)
            estimated_price = sum([f.price * next((item.get('quantity', 1) for item in selected_flowers if item.get('flower_id') == f.id), 1) for f in flowers])
        validated_data['estimated_price'] = estimated_price
        return super().create(validated_data)


class OrderItemSerializer(serializers.ModelSerializer):
    bouquet_template = serializers.PrimaryKeyRelatedField(queryset=BouquetTemplate.objects.filter(is_active=True), required=False, allow_null=True)
    customization = serializers.PrimaryKeyRelatedField(queryset=BouquetCustomization.objects.all(), required=False, allow_null=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'bouquet_template', 'customization', 'quantity', 'unit_price', 'custom_details']
        read_only_fields = ['unit_price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    user = UserSerializer(read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'user', 'status', 'total_amount', 'delivery_address', 'city', 'postal_code', 'country', 'phone', 'delivery_instructions', 'items', 'created_at', 'updated_at']
        read_only_fields = ['status', 'total_amount', 'created_at', 'updated_at']

    def validate(self, attrs):
        items = attrs.get('items', [])
        if not items:
            raise serializers.ValidationError('Order must contain at least one item.')
        return attrs

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        request = self.context['request']
        order = Order.objects.create(user=request.user, **validated_data)
        total_amount = 0

        for item_data in items_data:
            bouquet = item_data.get('bouquet_template')
            customization = item_data.get('customization')
            quantity = item_data.get('quantity', 1)
            details = item_data.get('custom_details', {})
            unit_price = 0

            if bouquet:
                if bouquet.base_price < 0:
                    raise serializers.ValidationError('Bouquet pricing error.')
                unit_price = bouquet.base_price
                for flower in bouquet.flowers.all():
                    if flower.stock < quantity:
                        raise serializers.ValidationError(f'{flower.name} is unavailable in enough quantity.')
                for flower in bouquet.flowers.all():
                    flower.stock = max(0, flower.stock - quantity)
                    flower.save()
            elif customization:
                unit_price = customization.estimated_price or 0
            else:
                raise serializers.ValidationError('Each order item must include a bouquet or a customization.')

            item = OrderItem.objects.create(
                order=order,
                bouquet_template=bouquet,
                customization=customization,
                quantity=quantity,
                unit_price=unit_price,
                custom_details=details,
            )
            total_amount += unit_price * quantity

        order.total_amount = total_amount
        order.save()
        Payment.objects.create(order=order, method='card', amount=total_amount, status='paid', paid_at=timezone.now())
        Notification.objects.create(
            user=request.user,
            title='Order Received',
            message=f'Your order #{order.id} has been placed and is now pending.',
        )
        ActivityLog.objects.create(user=request.user, action='Order created', details={'order_id': order.id})
        return order


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['id', 'order', 'method', 'amount', 'status', 'paid_at']
        read_only_fields = ['paid_at']


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'is_read', 'created_at']


class ReviewSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'user', 'bouquet', 'rating', 'comment', 'created_at']
        read_only_fields = ['user', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class ActivityLogSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'action', 'details', 'created_at']

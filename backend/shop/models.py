from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_admin', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_admin') is not True:
            raise ValueError('Superuser must have is_admin=True.')

        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=32)
    last_name = models.CharField(max_length=32, blank=True)
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_admin = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)
    email_verified = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name']

    def __str__(self):
        return self.email


class CustomerProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    phone = models.CharField(max_length=20, blank=True)
    address = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=80, blank=True)
    country = models.CharField(max_length=80, blank=True)
    bio = models.TextField(blank=True)

    def __str__(self):
        return f'Profile for {self.user.email}'


class FlowerCategory(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name_plural = 'Flower Categories'

    def __str__(self):
        return self.name


class Flower(models.Model):
    FLOWER_TYPES = [
        ('rose', 'Rose'),
        ('tulip', 'Tulip'),
        ('lily', 'Lily'),
        ('orchid', 'Orchid'),
        ('peony', 'Peony'),
        ('wildflower', 'Wildflower'),
        ('mixed', 'Mixed'),
    ]
    COLORS = [
        ('pink', 'Pink'),
        ('red', 'Red'),
        ('white', 'White'),
        ('cream', 'Cream'),
        ('lavender', 'Lavender'),
        ('yellow', 'Yellow'),
        ('green', 'Green'),
    ]

    name = models.CharField(max_length=140)
    category = models.ForeignKey(FlowerCategory, on_delete=models.SET_NULL, null=True, related_name='flowers')
    flower_type = models.CharField(max_length=40, choices=FLOWER_TYPES, default='mixed')
    color = models.CharField(max_length=40, choices=COLORS, default='pink')
    price = models.DecimalField(max_digits=8, decimal_places=2)
    stock = models.PositiveIntegerField(default=0)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='flowers/', blank=True, null=True)
    available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        InventoryRecord.objects.update_or_create(
            flower=self,
            defaults={
                'quantity_on_hand': self.stock,
                'low_stock_threshold': 12,
            },
        )


class BouquetTemplate(models.Model):
    OCCASIONS = [
        ('romantic', 'Romantic'),
        ('anniversary', 'Anniversary'),
        ('birthday', 'Birthday'),
        ('wedding', 'Wedding'),
        ('sympathy', 'Sympathy'),
        ('celebration', 'Celebration'),
    ]
    THEMES = [
        ('classic', 'Classic'),
        ('elegant', 'Elegant'),
        ('fun', 'Fun'),
        ('modern', 'Modern'),
        ('luxury', 'Luxury'),
        ('boho', 'Boho'),
    ]

    title = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    occasion = models.CharField(max_length=40, choices=OCCASIONS, default='celebration')
    theme = models.CharField(max_length=40, choices=THEMES, default='classic')
    color_palette = models.CharField(max_length=120, blank=True)
    base_price = models.DecimalField(max_digits=8, decimal_places=2)
    image = models.ImageField(upload_to='bouquets/', blank=True, null=True)
    flowers = models.ManyToManyField(Flower, related_name='bouquet_templates', blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class BouquetCustomization(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='customizations')
    name = models.CharField(max_length=140)
    wrapper = models.CharField(max_length=120, blank=True)
    ribbon = models.CharField(max_length=120, blank=True)
    message = models.TextField(blank=True)
    selected_flowers = models.JSONField(default=list, blank=True)
    estimated_price = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.name} by {self.user.email}'


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('preparing', 'Preparing'),
        ('ready', 'Ready'),
        ('out_for_delivery', 'Out for Delivery'),
        ('completed', 'Completed'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='pending')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    delivery_address = models.CharField(max_length=255)
    city = models.CharField(max_length=80)
    postal_code = models.CharField(max_length=20)
    country = models.CharField(max_length=80)
    phone = models.CharField(max_length=20)
    delivery_instructions = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'Order #{self.id} - {self.user.email}'


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    bouquet_template = models.ForeignKey(BouquetTemplate, on_delete=models.SET_NULL, null=True, blank=True)
    customization = models.ForeignKey(BouquetCustomization, on_delete=models.SET_NULL, null=True, blank=True)
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)], default=1)
    unit_price = models.DecimalField(max_digits=8, decimal_places=2)
    custom_details = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return f'{self.quantity} x {self.bouquet_template or self.customization}'


class Payment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('failed', 'Failed'),
    ]

    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='payment')
    method = models.CharField(max_length=80)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    paid_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f'Payment {self.status} for Order #{self.order.id}'


class Notification(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=180)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Notification for {self.user.email}'


class Review(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews')
    bouquet = models.ForeignKey(BouquetTemplate, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'bouquet')

    def __str__(self):
        return f'Review by {self.user.email} for {self.bouquet.title}'


class ActivityLog(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='activity_logs')
    action = models.CharField(max_length=180)
    details = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.action} at {self.created_at}'


class InventoryRecord(models.Model):
    flower = models.OneToOneField(Flower, on_delete=models.CASCADE, related_name='inventory')
    quantity_on_hand = models.PositiveIntegerField(default=0)
    low_stock_threshold = models.PositiveIntegerField(default=12)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.flower.name} stock {self.quantity_on_hand}'


@receiver(post_save, sender=User)
def create_customer_profile(sender, instance, created, **kwargs):
    if created:
        CustomerProfile.objects.create(user=instance)

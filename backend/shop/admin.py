from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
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


class UserAdmin(BaseUserAdmin):
    list_display = ('email', 'first_name', 'is_admin', 'is_staff')
    list_filter = ('is_admin', 'is_staff')
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('first_name', 'last_name')}),
        ('Permissions', {'fields': ('is_admin', 'is_staff', 'is_active', 'is_superuser', 'groups', 'user_permissions')}),
    )
    search_fields = ('email', 'first_name', 'last_name')
    ordering = ('email',)
    filter_horizontal = ('groups', 'user_permissions')


@admin.register(FlowerCategory)
class FlowerCategoryAdmin(admin.ModelAdmin):
    prepopulated_fields = {'slug': ('name',)}
    list_display = ('name', 'slug')


@admin.register(Flower)
class FlowerAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'flower_type', 'color', 'price', 'stock', 'available')
    list_filter = ('category', 'flower_type', 'color', 'available')
    search_fields = ('name', 'description')


@admin.register(BouquetTemplate)
class BouquetTemplateAdmin(admin.ModelAdmin):
    list_display = ('title', 'occasion', 'theme', 'base_price', 'is_active')
    list_filter = ('occasion', 'theme', 'is_active')
    search_fields = ('title', 'description')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'status', 'total_amount', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('user__email', 'delivery_address')


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'is_read', 'created_at')
    list_filter = ('is_read',)


admin.site.register(User, UserAdmin)
admin.site.register(CustomerProfile)
admin.site.register(BouquetCustomization)
admin.site.register(OrderItem)
admin.site.register(Payment)
admin.site.register(Review)
admin.site.register(ActivityLog)
admin.site.register(InventoryRecord)

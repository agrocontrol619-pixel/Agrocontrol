from rest_framework import serializers
from .models import User, Role
from django.contrib.auth.hashers import make_password

class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ['id', 'name', 'description']

class UserSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source='role.name', read_only=True)
    farm_name = serializers.SerializerMethodField()
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'role_name', 'farm_name', 'avatar_url',
            'is_active', 'date_joined', 'password'
        ]
        read_only_fields = ['id', 'date_joined']

    def get_farm_name(self, obj):
        farm = obj.farms.first() if hasattr(obj, 'farms') else None
        return farm.nombre if farm else None

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        if not validated_data.get('avatar_url'):
            name_q = validated_data.get('first_name') or validated_data.get('username') or 'User'
            validated_data['avatar_url'] = (
                f"https://ui-avatars.com/api/?name={name_q}&background=059669&color=ffffff&bold=true"
            )
        user = super().create(validated_data)
        if password:
            user.set_password(password)
            user.save(update_fields=['password'])
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        user = super().update(instance, validated_data)
        if password:
            user.set_password(password)
            user.save(update_fields=['password'])
        return user

"""
Сериализаторы приложения users: регистрация, профиль.
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Базовое представление пользователя (для чтения, например, как автор)."""

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "bio", "avatar", "phone"]


class RegisterSerializer(serializers.ModelSerializer):
    """Сериализатор регистрации нового пользователя с подтверждением пароля."""

    password = serializers.CharField(
        write_only=True, required=True, validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, required=True, label="Подтверждение пароля")

    class Meta:
        model = User
        fields = ["username", "email", "password", "password2", "first_name", "last_name"]

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Пользователь с таким email уже зарегистрирован.")
        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({"password": "Пароли не совпадают."})
        return attrs

    def create(self, validated_data):
        validated_data.pop("password2")
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """Сериализатор для просмотра и редактирования собственного профиля."""

    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "email", "bio", "avatar", "phone"]
        read_only_fields = ["id", "username"]

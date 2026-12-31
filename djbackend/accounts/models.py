from django.conf import settings
from django.db import models


class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    garage_name = models.CharField(max_length=150)
    mobile = models.CharField(max_length=10, unique=True)

    def __str__(self):
        return self.garage_name
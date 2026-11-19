import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models
from auditlog.registry import auditlog

class Organization(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="members",
        null=True,
        blank=True,
    )
    role = models.CharField(
        max_length=50,
        choices=[("admin", "Firm Admin"), ("attorney", "Attorney"), ("paralegal", "Paralegal")],
        default="attorney",
    )

auditlog.register(Organization)
auditlog.register(User)
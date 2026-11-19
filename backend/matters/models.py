import uuid
from django.db import models
from django.conf import settings
from auditlog.registry import auditlog
from accounts.models import Organization

class Matter(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="matters",
    )
    title = models.CharField(max_length=255)
    client_name = models.CharField(max_length=255)
    practice_area = models.CharField(max_length=100)
    lead_attorney = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="led_matters",
    )
    is_privileged = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} ({self.organization.name})"

auditlog.register(Matter)
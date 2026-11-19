import jwt
from datetime import datetime, timedelta, timezone
from django.conf import settings
from django.contrib.auth import get_user_model
from ninja.security import HttpBearer

User = get_user_model()

def create_access_token(user) -> str:
    payload = {
        "user_id": str(user.id),
        "org_id": str(user.organization_id) if user.organization_id else None,
        "exp": datetime.now(timezone.utc) + timedelta(hours=12),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")

class JWTAuth(HttpBearer):
    def authenticate(self, request, token: str):
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
            user = User.objects.select_related("organization").get(
                id=payload["user_id"], is_active=True
            )
            request.user = user
            return user
        except (jwt.PyJWTError, User.DoesNotExist):
            return None
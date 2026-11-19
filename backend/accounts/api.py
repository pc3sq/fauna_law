from django.contrib.auth import authenticate
from ninja import Router, Schema
from ninja.errors import HttpError
from .auth import JWTAuth, create_access_token

router = Router(tags=["Auth"])

class LoginIn(Schema):
    username: str
    password: str

class TokenOut(Schema):
    access_token: str
    token_type: str = "bearer"
    organization_name: str | None
    role: str

class UserMeOut(Schema):
    id: str
    username: str
    email: str
    role: str
    organization_id: str | None
    organization_name: str | None

@router.post("/login", response=TokenOut)
def login(request, payload: LoginIn):
    user = authenticate(username=payload.username, password=payload.password)
    if not user or not user.is_active:
        raise HttpError(401, "Invalid username or password.")

    return TokenOut(
        access_token=create_access_token(user),
        organization_name=user.organization.name if user.organization else None,
        role=user.role,
    )

@router.get("/me", response=UserMeOut, auth=JWTAuth())
def get_me(request):
    user = request.auth
    return UserMeOut(
        id=str(user.id),
        username=user.username,
        email=user.email,
        role=user.role,
        organization_id=str(user.organization_id) if user.organization_id else None,
        organization_name=user.organization.name if user.organization else None,
    )

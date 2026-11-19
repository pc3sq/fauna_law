from datetime import datetime
from uuid import UUID
from django.shortcuts import get_object_or_404
from ninja import Router, Schema
from ninja.errors import HttpError
from accounts.auth import JWTAuth
from .models import Matter

router = Router(tags=["Matters"], auth=JWTAuth())

class MatterIn(Schema):
    title: str
    client_name: str
    practice_area: str
    is_privileged: bool = True

class MatterOut(Schema):
    id: UUID
    title: str
    client_name: str
    practice_area: str
    is_privileged: bool
    created_at: datetime

def _require_org(user):
    if not user.organization:
        raise HttpError(403, "User is not assigned to a law firm organization.")
    return user.organization

@router.get("/", response=list[MatterOut])
def list_matters(request):
    org = _require_org(request.auth)
    return Matter.objects.filter(organization=org)

@router.post("/", response={201: MatterOut})
def create_matter(request, payload: MatterIn):
    org = _require_org(request.auth)
    matter = Matter.objects.create(
        organization=org,
        lead_attorney=request.auth,
        **payload.dict(),
    )
    return 201, matter

@router.get("/{matter_id}", response=MatterOut)
def get_matter(request, matter_id: UUID):
    org = _require_org(request.auth)
    return get_object_or_404(Matter, id=matter_id, organization=org)

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_create_slot(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    resp = await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Fridge", "category": "refrigerator"})
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Fridge"
    assert data["category"] == "refrigerator"
    assert data["property_id"] == prop_id


@pytest.mark.asyncio
async def test_list_slots(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Slot 1"})
    await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Slot 2"})
    resp = await client.get(f"/api/properties/{prop_id}/slots")
    assert resp.status_code == 200
    assert len(resp.json()) == 2


@pytest.mark.asyncio
async def test_delete_slot(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    slot_resp = await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Delete Me"})
    slot_id = slot_resp.json()["id"]
    resp = await client.delete(f"/api/slots/{slot_id}")
    assert resp.status_code == 204

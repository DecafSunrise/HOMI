import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_create_appliance(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    slot_resp = await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Fridge"})
    slot_id = slot_resp.json()["id"]

    resp = await client.post(f"/api/slots/{slot_id}/appliances", json={
        "brand": "Samsung", "model": "RF123",
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data["brand"] == "Samsung"
    assert data["status"] == "active"


@pytest.mark.asyncio
async def test_list_appliances(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    slot_resp = await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Fridge"})
    slot_id = slot_resp.json()["id"]
    await client.post(f"/api/slots/{slot_id}/appliances", json={"brand": "A"})
    await client.post(f"/api/slots/{slot_id}/appliances", json={"brand": "B"})
    resp = await client.get(f"/api/slots/{slot_id}/appliances")
    assert resp.status_code == 200
    assert len(resp.json()) == 2


@pytest.mark.asyncio
async def test_appliance_age_computed(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    slot_resp = await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Fridge"})
    slot_id = slot_resp.json()["id"]

    resp = await client.post(f"/api/slots/{slot_id}/appliances", json={
        "brand": "LG", "purchase_date": "2020-01-01",
        "expected_lifespan_years": 10,
    })
    data = resp.json()
    assert data["age_years"] is not None
    assert data["life_remaining_years"] is not None
    assert data["life_remaining_pct"] is not None

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_create_repair(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    slot_resp = await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Fridge"})
    slot_id = slot_resp.json()["id"]
    app_resp = await client.post(f"/api/slots/{slot_id}/appliances", json={"brand": "GE"})
    app_id = app_resp.json()["id"]

    resp = await client.post(f"/api/appliances/{app_id}/repairs", json={
        "repair_date": "2024-06-01",
        "description": "Fixed compressor",
        "cost": 350.00,
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data["description"] == "Fixed compressor"
    assert data["cost"] == 350.00


@pytest.mark.asyncio
async def test_list_repairs_order(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    slot_resp = await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Fridge"})
    slot_id = slot_resp.json()["id"]
    app_resp = await client.post(f"/api/slots/{slot_id}/appliances", json={"brand": "GE"})
    app_id = app_resp.json()["id"]

    await client.post(f"/api/appliances/{app_id}/repairs", json={
        "repair_date": "2023-01-01", "description": "Old repair",
    })
    await client.post(f"/api/appliances/{app_id}/repairs", json={
        "repair_date": "2024-06-01", "description": "New repair",
    })

    resp = await client.get(f"/api/appliances/{app_id}/repairs")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 2
    assert data[0]["description"] == "New repair"
    assert data[1]["description"] == "Old repair"

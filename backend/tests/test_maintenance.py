import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_create_maintenance(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    slot_resp = await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Fridge"})
    slot_id = slot_resp.json()["id"]
    app_resp = await client.post(f"/api/slots/{slot_id}/appliances", json={"brand": "GE"})
    app_id = app_resp.json()["id"]

    resp = await client.post(f"/api/appliances/{app_id}/maintenance", json={
        "description": "Clean coils", "interval_days": 180,
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data["description"] == "Clean coils"
    assert data["interval_days"] == 180


@pytest.mark.asyncio
async def test_complete_maintenance(client: AsyncClient):
    prop_resp = await client.post("/api/properties", json={"name": "Home"})
    prop_id = prop_resp.json()["id"]
    slot_resp = await client.post(f"/api/properties/{prop_id}/slots", json={"name": "Fridge"})
    slot_id = slot_resp.json()["id"]
    app_resp = await client.post(f"/api/slots/{slot_id}/appliances", json={"brand": "GE"})
    app_id = app_resp.json()["id"]
    task_resp = await client.post(f"/api/appliances/{app_id}/maintenance", json={
        "description": "Clean coils", "interval_days": 180,
    })
    task_id = task_resp.json()["id"]

    resp = await client.post(f"/api/maintenance/{task_id}/complete")
    assert resp.status_code == 200
    assert resp.json()["last_completed_at"] is not None
    assert resp.json()["next_due_at"] is not None
    assert resp.json()["overdue"] is False

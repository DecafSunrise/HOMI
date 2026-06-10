import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_create_property(client: AsyncClient):
    resp = await client.post("/api/properties", json={"name": "My Home", "address": "123 Main St"})
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "My Home"
    assert data["address"] == "123 Main St"
    assert "id" in data


@pytest.mark.asyncio
async def test_list_properties(client: AsyncClient):
    await client.post("/api/properties", json={"name": "Home 1"})
    await client.post("/api/properties", json={"name": "Home 2"})
    resp = await client.get("/api/properties")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 2


@pytest.mark.asyncio
async def test_get_property(client: AsyncClient):
    create_resp = await client.post("/api/properties", json={"name": "Test Property"})
    prop_id = create_resp.json()["id"]
    resp = await client.get(f"/api/properties/{prop_id}")
    assert resp.status_code == 200
    assert resp.json()["name"] == "Test Property"


@pytest.mark.asyncio
async def test_get_property_not_found(client: AsyncClient):
    resp = await client.get("/api/properties/9999")
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_update_property(client: AsyncClient):
    create_resp = await client.post("/api/properties", json={"name": "Old Name"})
    prop_id = create_resp.json()["id"]
    resp = await client.put(f"/api/properties/{prop_id}", json={"name": "New Name"})
    assert resp.status_code == 200
    assert resp.json()["name"] == "New Name"


@pytest.mark.asyncio
async def test_delete_property(client: AsyncClient):
    create_resp = await client.post("/api/properties", json={"name": "Delete Me"})
    prop_id = create_resp.json()["id"]
    resp = await client.delete(f"/api/properties/{prop_id}")
    assert resp.status_code == 204
    resp = await client.get(f"/api/properties/{prop_id}")
    assert resp.status_code == 404

"""A policy edit must use the same fresh/profile traffic as the live map."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

from sqlalchemy import func, select

from app.api.locations import _state
from app.models import TollLocation, TollPrice, TrafficRecord, TrafficSimulationSettings
from app.services.traffic.pricing import reprice_current_locations


def test_policy_reprice_uses_live_profile_when_recorded_traffic_has_expired(database, monkeypatch):
    location = database.scalar(select(TollLocation).where(TollLocation.code == "LDP"))
    now = datetime.now(UTC)
    traffic = TrafficRecord(location_id=location.id, measured_at=now - timedelta(days=28),
                            congestion_percentage=24, congestion_category="low",
                            vehicle_count=240, road_capacity=1000)
    database.add(traffic)
    database.flush()
    old_price = TollPrice(location_id=location.id, traffic_record_id=traffic.id,
                         effective_at=traffic.measured_at, amount=location.base_toll,
                         congestion_category="low")
    database.add(old_price)
    database.flush()
    monkeypatch.setattr("app.services.traffic.simulation.profile_congestion_for_time", lambda *_: Decimal(86))
    before_count = database.scalar(select(func.count(TrafficRecord.id)))
    before = _state(database, location)
    assert before["telemetry_source"] == "mixed"
    assert before["telemetry"]["congestion_percentage"] == 86
    assert before["telemetry"]["current_toll_price"] == old_price.amount

    settings = database.scalar(select(TrafficSimulationSettings))
    reprice_current_locations(database, settings, now)
    database.flush()
    after = _state(database, location)["telemetry"]
    price = database.scalar(select(TollPrice).where(TollPrice.location_id == location.id)
                            .order_by(TollPrice.effective_at.desc()))
    assert after["congestion_percentage"] == 86
    assert after["congestion_category"] == after["pricing_category"] == "severe"
    assert after["current_toll_price"] == location.base_toll * Decimal("2.50")
    assert price.traffic_record_id is None
    assert database.scalar(select(func.count(TrafficRecord.id))) == before_count
    database.refresh(traffic)
    database.refresh(old_price)
    assert traffic.congestion_percentage == 24 and old_price.amount == location.base_toll

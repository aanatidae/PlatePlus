"""Fresh persisted traffic selection shared by live telemetry and policy saves."""

from datetime import datetime, timedelta
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import TrafficRecord

# Match the dashboard's existing two-minute measurement freshness boundary.
TRAFFIC_MAX_AGE = timedelta(minutes=2)


def fresh_traffic_record(database: Session, location_id: UUID, now: datetime) -> TrafficRecord | None:
    """Use recent non-future measurements; older history must not pin live state."""
    return database.scalar(
        select(TrafficRecord)
        .where(
            TrafficRecord.location_id == location_id,
            TrafficRecord.measured_at >= now - TRAFFIC_MAX_AGE,
            TrafficRecord.measured_at <= now,
        )
        .order_by(TrafficRecord.measured_at.desc(), TrafficRecord.id.desc())
        .limit(1)
    )

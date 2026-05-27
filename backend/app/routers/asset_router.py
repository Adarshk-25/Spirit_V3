from fastapi import APIRouter
from app.controllers.main_controller import get_asset_timeseries , get_asset_predSummary , get_asset_anomalies , get_asset_rul,get_assetMaster
from app.models.asset_models import TimeSeriesQuery , predMaintSummary , anomalies

router = APIRouter()

@router.post("/api/asset/timeseries/alltags")
def fetch_timeseries(payload: TimeSeriesQuery):
    return get_asset_timeseries(payload.fromdate, payload.enddate, payload.asset_id)

@router.post("/api/asset/predictive-summary")
def fetch_predsummary(payload: predMaintSummary):
    return get_asset_predSummary(payload.fromdate, payload.enddate, payload.asset_id)

@router.post("/api/asset/anomaly")
def fetch_anomlaies(payload: anomalies):
    return get_asset_anomalies(payload.fromdate, payload.enddate, payload.asset_id)

@router.post("/api/asset/rul")
def fetch_rul(payload: anomalies):
    return get_asset_rul(payload.fromdate, payload.enddate, payload.asset_id)

@router.post("/api/asset/assetMaster")
def fetch_rul():
    return get_assetMaster()
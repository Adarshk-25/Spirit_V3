from pydantic import BaseModel
from typing import Optional

class TimeSeriesQuery(BaseModel):
    fromdate: str
    enddate: str
    asset_id: str

class predMaintSummary(BaseModel):
    fromdate: str
    enddate: str
    asset_id: str

class anomalies(BaseModel):
    fromdate: str
    enddate: str
    asset_id: str

class rul(BaseModel):
    fromdate: str
    enddate: str
    asset_id: str


    
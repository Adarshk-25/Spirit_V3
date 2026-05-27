from app.services.db_service import run_query
def get_asset_timeseries(fromdate: str, enddate: str, asset_id: str):
    query = """
    SELECT
    t.name AS tag_name,
    d.timestamp,
    d.value
    FROM 
        data d
    JOIN 
        tags t ON d.tag_id = t.id
    JOIN 
        assets a ON t.asset_id = a.id
    WHERE 
        a.id = %s
        AND d.timestamp BETWEEN %s AND %s
    ORDER BY 
        t.name, d.timestamp;
    """
    result = run_query(query, (asset_id, fromdate, enddate))
    
    if not result:
        return {"success": False, "data": {}}

    # grouping the data by tag name
    grouped = {}
    for tag, ts, val in result:
        if tag not in grouped:
            grouped[tag] = []
        grouped[tag].append({"timestamp": ts.isoformat(), "value": float(val)})

    return {"success": True, "data": grouped}

def get_asset_predSummary(fromdate: str, enddate: str, asset_id: str):
    query = """
       
    """
    result = run_query(query, (asset_id, fromdate, enddate))
    
    if not result:
        return {"success": False, "data": {}}

    # grouping the data by tag name
    grouped = {}
    for tag, ts, val in result:
        if tag not in grouped:
            grouped[tag] = []
        grouped[tag].append({"timestamp": ts.isoformat(), "value": float(val)})

    return {"success": True, "data": grouped}


def get_asset_anomalies( fromdate: str, enddate: str,asset_id: str):
    query = """
    SELECT 
        t.name AS tag_name,
        ma.name AS anomaly_name,
        ma.description,
        a.datetime
    FROM 
        anomaly a
    JOIN 
        tags t ON a.tagid = t.id
    JOIN 
        assets asset ON t.asset_id = asset.id
    JOIN 
        master_anomaly ma ON a.anomalyid = ma.id
    WHERE 
        asset.id = %s
        AND a.datetime BETWEEN %s AND %s
    ORDER BY 
        t.name, a.datetime;
    """
    
    result = run_query(query, (asset_id,fromdate,enddate))
    if not result:
        return {"success": False, "data": {}}

    # grpng
    grouped = {}
    for tag, anomaly, description, ts in result:
        key = f"{tag} - {anomaly}"
        if key not in grouped:
            grouped[key] = {"description": description, "timestamps": []}
        grouped[key]["timestamps"].append(ts.isoformat())

    return {"success": True, "data": grouped}

def get_asset_rul(fromdate: str, enddate: str, asset_id: str):
    query = """
    SELECT 
        rul, datetime
    FROM 
        rul
    WHERE 
        assetid = %s
        AND datetime BETWEEN %s AND %s
    ORDER BY 
        datetime ASC;
    """
    
    result = run_query(query, (asset_id, fromdate, enddate))
    if not result:
        return {"success": False, "data": []}

    # Format data list
    data_list = [
        {
            "value": str(rul),
            "timestamp": ts.isoformat()
        }
        for rul, ts in result
    ]

    # Latest RUL is the last one by datetime (already ordered ASC)
    latest_rul = result[-1][0]

    return {
        "success": True,
        "RUL": latest_rul,
        "data": data_list
    }


def get_assetMaster():
    query = """
    SELECT 
        asset.id AS asset_id,
        asset.name AS asset_name,
        asset.type,
        asset.location,
        asset.created_date AS asset_created_date,
        tag.id AS tag_id,
        tag.name AS tag_name,
        tag.unit,
        tag.high_limit,
        tag.low_limit,
        tag.created_date AS tag_created_date
    FROM 
        assets asset
    LEFT JOIN 
        tags tag ON tag.asset_id = asset.id
    ORDER BY 
        asset.name, tag.name;
    """

    result = run_query(query)
    if not result:
        return {"success": False, "data": []}

    # Grouping tags under each asset
    grouped = {}
    for row in result:
        asset_id = row[0]
        if asset_id not in grouped:
            grouped[asset_id] = {
                "id": asset_id,
                "name": row[1],
                "type": row[2],
                "location": row[3],
                "created_date": row[4].isoformat() if row[4] else None,
                "tags": []
            }

        tag_id = row[5]
        if tag_id:
            tag_data = {
                "id": tag_id,
                "name": row[6],
                "unit": row[7],
                "high_limit": row[8],
                "low_limit": row[9],
                "created_date": row[10].isoformat() if row[10] else None
            }
            grouped[asset_id]["tags"].append(tag_data)

    return {"success": True, "data": list(grouped.values())}

def save_rul( fromdate: str, enddate: str,asset_id: str):
    # call RUL function rul()
     query = """

    """
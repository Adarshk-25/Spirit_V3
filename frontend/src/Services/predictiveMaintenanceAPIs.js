import axiosInstance from './axiosInstance';

const handleResponse = (response) => {
  if (response?.status === 200) {
    return response.data;
  } else {
    return'Request failed';
  }
};

// Get all time series data with asset ID
export const fetchAllTags = async ({ fromdate, enddate, asset_id }) => {
  try {
    const response = await axiosInstance.post('/asset/timeseries/alltags', {
      fromdate,
      enddate,
      asset_id,
    });
    return handleResponse(response);
  } catch (error) {
    console.error('Error fetching tags:', error);
    throw error;
  }
};

// Get anomaly data with asset ID
export const fetchAnomalies = async ({ fromdate, enddate, asset_id }) => {
  try {
    const response = await axiosInstance.post('/asset/anomaly', {
      fromdate,
      enddate,
      asset_id,
    });
    return handleResponse(response);
  } catch (error) {
    console.error('Error fetching anomalies:', error);
    throw error;
  }
};

// Get RUL (Remaining Useful Life) with asset ID
export const fetchRUL = async ({ fromdate, enddate, asset_id }) => {
  try {
    const response = await axiosInstance.post('/asset/rul', {
      fromdate,
      enddate,
      asset_id,
    });
    return handleResponse(response);
  } catch (error) {
    console.error('Error fetching RUL:', error);
    throw error;
  }
};

// Get all asset details
export const fetchAssetMaster = async () => {
  try {
    const response = await axiosInstance.post('/asset/assetMaster');
    return handleResponse(response);
  } catch (error) {
    console.error('Error fetching asset master:', error);
    throw error;
  }
};

export default {
  fetchAllTags,
  fetchAnomalies,
  fetchRUL,
  fetchAssetMaster,
};

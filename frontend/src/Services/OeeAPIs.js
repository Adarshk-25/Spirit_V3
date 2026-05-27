import axiosInstance from './axiosInstance';

const handleResponse = (response) => {
  if (response?.status === 200) {
    return response.data;
  } else {
    return 'Request failed';
  }
};

// Get OEE data with asset ID
export const fetchOEE = async ({ fromdate, enddate, asset_id }) => {
  try {
    const response = await axiosInstance.post('/asset/oee', {
      fromdate,
      enddate,
      asset_id,
    });
    return handleResponse(response);
  } catch (error) {
    console.error('Error fetching OEE data:', error);
    throw error;
  }
};

// Get state transaction data with asset ID
export const fetchStateTnx = async ({ fromdate, enddate, asset_id }) => {
  try {
    const response = await axiosInstance.post('/asset/stateTnx', {
      fromdate,
      enddate,
      asset_id,
    });
    return handleResponse(response);
  } catch (error) {
    console.error('Error fetching state transaction data:', error);
    throw error;
  }
};

// Get OEE KPI data with asset ID
export const fetchOEEKPI = async ({ fromdate, enddate, asset_id }) => {
  try {
    const response = await axiosInstance.post('/asset/oeeKPI', {
      fromdate,
      enddate,
      asset_id,
    });
    return handleResponse(response);
  } catch (error) {
    console.error('Error fetching OEE KPI data:', error);
    throw error;
  }
};

export default {
  fetchOEE,
  fetchStateTnx,
  fetchOEEKPI,
};

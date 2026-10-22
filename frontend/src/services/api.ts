import axios from 'axios';

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (!configuredApiBaseUrl) {
  throw new Error('VITE_API_BASE_URL must be configured.');
}

export const API_BASE_URL = configuredApiBaseUrl.replace(/\/$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

export interface CreateInspectionPayload {
  registration_number: string;
  owner_name?: string;
  model: string;
  fuel_type: string;
  location: string;
  operator_id?: string;
  device_id?: string;
}

export interface ApplicationConfig {
  demo_mode: boolean;
  sample_count: number;
}

export interface InspectionDetail {
  success?: boolean;
  inspection_id: string;
  date_time?: string;
  customer_name?: string;
  vehicle_number?: string;
  vehicle_model?: string;
  owner_name?: string;
  fuel_type?: string;
  location?: string;
  operator_id?: string;
  device_id?: string;
  status?: string;
  mode?: string;
  sample_count?: number;
  target_sample_count?: number;
  emission_score?: number;
  result?: string;
  confidence?: string | number;
  inspection_duration?: string;
  readings?: SampleReading[];
  samples?: SampleReading[];
  possible_causes?: unknown[];
  recommendations?: string[];
  sensors?: unknown[];
  has_report?: boolean;
  created_at?: string;
}

export interface SampleReading {
  sample_number: number;
  readings: Record<string, number>;
}

export interface ReportResponse {
  success: boolean;
  message?: string;
  inspection_id: string;
}

export interface InspectionListItem extends InspectionDetail {
  has_report?: boolean;
  started_at?: string;
  completed_at?: string;
}

/* ---------------------------------------------------------
   CONFIGURATION
--------------------------------------------------------- */

export const getApplicationConfig = async (): Promise<ApplicationConfig> => {
  const response = await api.get('/api/config');
  return response.data;
};

/* ---------------------------------------------------------
   DEVICE
--------------------------------------------------------- */

export const sendHeartbeat = async (deviceId: string) => {
  const response = await api.post(`/api/device/${deviceId}/heartbeat`, {
    firmware_version: '1.0.0',
    ip_address: '192.168.1.5',
  });

  return response.data;
};

/* ---------------------------------------------------------
   CREATE INSPECTION
--------------------------------------------------------- */

export const createInspection = async (
  payload: CreateInspectionPayload
): Promise<InspectionDetail> => {
  const response = await api.post('/api/inspections', payload);

  const data = response.data;

  if (!data?.success || !data?.inspection?.inspection_id) {
    throw new Error('Backend returned an invalid inspection response.');
  }

  return {
    success: true,
    inspection_id: data.inspection.inspection_id,
    date_time: data.inspection.date_time,
    customer_name: data.inspection.customer_name,
    vehicle_number: data.inspection.vehicle_number,
    vehicle_model: data.inspection.vehicle_model,
    fuel_type: data.inspection.fuel_type,
    location: data.inspection.location,
    operator_id: data.inspection.operator_id,
    device_id: data.inspection.device_id,
    status: data.inspection.status,
    mode: data.inspection.mode,
    sample_count: data.inspection.sample_count,
    target_sample_count: data.inspection.target_sample_count,
    created_at: data.inspection.created_at,
  };
};

export const runDemoInspection = async (inspectionId: string) => {
  const response = await api.post(`/api/inspections/${inspectionId}/demo-run`);
  return response.data;
};

export const getInspections = async (): Promise<InspectionListItem[]> => {
  const response = await api.get('/api/inspections');
  return response.data?.inspections ?? [];
};

/* ---------------------------------------------------------
   START INSPECTION
--------------------------------------------------------- */

export const startInspection = async (inspectionId: string) => {
  const response = await api.post(
    `/api/device/inspection/${inspectionId}/start`,
    {
      device_id: 'SEIK-001',
    }
  );

  return response.data;
};

/* ---------------------------------------------------------
   SEND SAMPLE
--------------------------------------------------------- */

export const sendInspectionSample = async (
  inspectionId: string,
  sampleNumber: number,
  readings: Record<string, number>,
  deviceId: string
) => {
  const response = await api.post(
    `/api/device/inspection/${inspectionId}/sample`,
    {
      device_id: deviceId,
      sample_number: sampleNumber,
      readings,
    }
  );

  return response.data;
};

/* ---------------------------------------------------------
   COMPLETE INSPECTION
--------------------------------------------------------- */

export const completeInspection = async (inspectionId: string) => {
  const response = await api.post(
    `/api/device/inspection/${inspectionId}/complete`
  );

  return response.data;
};

/* ---------------------------------------------------------
   GET INSPECTION
--------------------------------------------------------- */

export const getInspection = async (
  inspectionId: string,
  signal?: AbortSignal
): Promise<InspectionDetail> => {
  const response = await api.get(`/api/inspections/${inspectionId}`, { signal });

  const data = response.data;

  if (!data?.success || !data?.inspection?.inspection_id) {
    throw new Error('Backend returned an invalid inspection response.');
  }

  const inspection = data.inspection;

  return {
    success: true,
    inspection_id: inspection.inspection_id,
    date_time: inspection.date_time,
    customer_name: inspection.customer_name,
    vehicle_number: inspection.vehicle_number,
    vehicle_model: inspection.vehicle_model,
    fuel_type: inspection.fuel_type,
    location: inspection.location,
    operator_id: inspection.operator_id,
    device_id: inspection.device_id,
    status: inspection.status,
    mode: inspection.mode,
    sample_count: inspection.sample_count,
    target_sample_count: inspection.target_sample_count,
    emission_score: inspection.emission_score,
    result: inspection.result,
    confidence: inspection.confidence,
    inspection_duration: inspection.inspection_duration,
    samples: inspection.samples,
    readings: inspection.samples,
    possible_causes: inspection.possible_causes,
    recommendations: inspection.recommendations,
    sensors: inspection.sensors,
    has_report: inspection.has_report,
    created_at: inspection.created_at,
  };
};

/* ---------------------------------------------------------
   REPORT
--------------------------------------------------------- */

export const generateReport = async (
  inspectionId: string
): Promise<ReportResponse> => {
  const response = await api.post(
    `/api/inspections/${inspectionId}/report`
  );

  return response.data;
};

export const getReportDownloadUrl = (
  inspectionId: string
): string => {
  return `${API_BASE_URL}/api/inspections/${inspectionId}/report/download`;
};

export default api;

import { api } from '@/lib/api';

export interface HealthData {
  status: string;
}

export async function getHealth() {
  const res = await api.get<{ success: boolean; data: HealthData }>('/health');
  return res.data.data;
}

import { afterEach, expect, it, vi } from 'vitest';
import { apiClient, submitAppointment } from './api';

afterEach(() => vi.restoreAllMocks());

const request = {} as Parameters<typeof submitAppointment>[0];

it('does not say a booking was received when it could not be sent', async () => {
  vi.spyOn(apiClient, 'post').mockRejectedValue(new Error('Network Error'));
  await expect(submitAppointment(request)).rejects.toThrow('Network Error');
});

it('returns the booking reference when it was sent', async () => {
  vi.spyOn(apiClient, 'post').mockResolvedValue({ data: { success: true, data: { id: 'APT-1' } } });
  await expect(submitAppointment(request)).resolves.toMatchObject({ data: { id: 'APT-1' } });
});

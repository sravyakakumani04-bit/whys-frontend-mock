import Constants from 'expo-constants';

const API_URL =
  (Constants.expoConfig?.extra as any)?.apiUrl ||
  (Constants.manifest?.extra as any)?.apiUrl; // legacy fallback

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type CreateJobResponse = { jobId: string };
export type JobStatus =
  | 'queued'
  | 'processing'
  | 'done'
  | 'failed';

export type JobResult = {
  status: JobStatus;
  transcript?: string;
  summary?: string;
  error?: string;
};

export async function uploadRecordingAsync(uri: string): Promise<CreateJobResponse> {
  const form = new FormData();
  // name + type matter for many backends:
  form.append('file', {
    // @ts-ignore - React Native FormData file
    uri,
    name: 'recording.m4a',
    type: 'audio/mp4', // m4a container
  }as unknown as Blob );

  const res = await fetch(`${API_URL}/asr/jobs`, {
    method: 'POST',
    body: form,
    headers: {
      // Let fetch set Content-Type with multipart boundary
    },
  });
  return handle<CreateJobResponse>(res);
}

export async function getJobAsync(jobId: string): Promise<JobResult> {
  const res = await fetch(`${API_URL}/asr/jobs/${encodeURIComponent(jobId)}`);
  return handle<JobResult>(res);
}

// Mock CCTV Service for pulling feeds/snapshots

export class CCTVService {
    /**
     * Simulates fetching a snapshot from a CCTV camera
     * @param cameraName Name or ID of the camera
     * @returns A mock URL to the captured snapshot
     */
    static async captureSnapshot(cameraName: string): Promise<string> {
      console.log(`[CCTV Service] Requesting snapshot from camera: ${cameraName}...`);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Return a mock URL
      const timestamp = new Date().getTime();
      const mockUrl = `https://mock-cctv-server.local/snapshots/${cameraName.replace(/\s+/g, '-').toLowerCase()}-${timestamp}.jpg`;

      console.log(`[CCTV Service] Snapshot captured: ${mockUrl}`);
      return mockUrl;
    }
  }

// Mock SMS Service for MTN, Airtel, Zamtel (Zambia context)

export class SMSService {
    /**
     * Simulates sending an SMS to a customer or owner
     * @param phoneNumber Destination phone number
     * @param message Message content
     */
    static async sendSMS(phoneNumber: string, message: string): Promise<boolean> {
      console.log(`[SMS Service] Sending SMS to ${phoneNumber}...`);
      console.log(`[SMS Service] Message: "${message}"`);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));

      // Determine provider randomly or based on prefix for mock purposes
      let provider = 'Unknown';
      if (phoneNumber.startsWith('+26096') || phoneNumber.startsWith('096')) provider = 'MTN';
      else if (phoneNumber.startsWith('+26097') || phoneNumber.startsWith('097')) provider = 'Airtel';
      else if (phoneNumber.startsWith('+26095') || phoneNumber.startsWith('095')) provider = 'Zamtel';

      console.log(`[SMS Service] Successfully sent via ${provider}`);
      return true;
    }
  }

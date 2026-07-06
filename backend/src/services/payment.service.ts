// Mock Mobile Money Service for MTN, Airtel, Zamtel (Zambia)

export interface MobileMoneyRequest {
    phoneNumber: string;
    amount: number;
    provider: 'MTN' | 'Airtel' | 'Zamtel';
    reference: string;
  }

  export class MobileMoneyService {
    /**
     * Simulates initiating a Mobile Money push prompt (USSD push) to the customer's phone
     */
    static async requestPayment(request: MobileMoneyRequest): Promise<{ success: boolean; transactionId?: string; message: string }> {
      console.log(`[Mobile Money Service] Initiating payment request...`);
      console.log(`[Mobile Money Service] Provider: ${request.provider}, Phone: ${request.phoneNumber}, Amount: ZMW ${request.amount}, Ref: ${request.reference}`);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));

      // Simulate a 90% success rate
      const isSuccess = Math.random() > 0.1;

      if (isSuccess) {
        const transactionId = `TXN-${request.provider.toUpperCase()}-${new Date().getTime()}`;
        console.log(`[Mobile Money Service] Payment successful. TXN ID: ${transactionId}`);
        return {
          success: true,
          transactionId,
          message: 'Payment processed successfully.',
        };
      } else {
        console.log(`[Mobile Money Service] Payment failed (e.g., insufficient funds, user cancelled).`);
        return {
          success: false,
          message: 'Payment failed or cancelled by user.',
        };
      }
    }
  }

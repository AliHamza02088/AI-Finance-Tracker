import { PaymentMethod, PaymentRecord } from '../types';
import { api } from './api';

// Connected to Django DRF Backend payments endpoints
class PaymentService {
  async processPayment(method: PaymentMethod, amount: number): Promise<PaymentRecord> {
    await this.delay(2000);
    
    // Simulate payment transaction outcome (90% success rate)
    const status = Math.random() > 0.1 ? 'success' : 'failed';

    try {
      const response = await api.post('/payments/', {
        method,
        amount,
        status,
      });

      const backendRecord = response.data.data;
      return {
        id: String(backendRecord.id),
        method: backendRecord.method as PaymentMethod,
        amount: parseFloat(backendRecord.amount),
        status: backendRecord.status as 'success' | 'failed' | 'pending',
        date: backendRecord.date,
        reference: backendRecord.reference || '',
      };
    } catch (error) {
      console.error('processPayment API error, falling back to mock:', error);
      // Fallback to local simulation if Django server or DB is down
      return {
        id: `mock_${Date.now()}`,
        method,
        amount,
        status,
        date: new Date().toISOString(),
        reference: `MOCK_TX_${Date.now()}`,
      };
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const paymentService = new PaymentService();

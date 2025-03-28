import { processPayment } from '../pages/payments.js';
import { apiRequest } from '../api.js';

export function renderPaymentCard(container) {
  container.innerHTML = `
    <div class="card payment-card">
      <div class="card-header">
        <h3 class="card-title"><i class="fas fa-wallet"></i> Make a Payment</h3>
      </div>
      <div class="payment-methods">
        <div class="payment-method" data-method="mpesa">
          <i class="fas fa-mobile-alt"></i>
          <span>M-Pesa</span>
        </div>
        <div class="payment-method" data-method="bank">
          <i class="fas fa-university"></i>
          <span>Bank</span>
        </div>
        <div class="payment-method" data-method="paypal">
          <i class="fab fa-paypal"></i>
          <span>PayPal</span>
        </div>
      </div>
      <form id="payment-form" style="display: none;">
        <div class="form-group">
          <label class="form-label" for="amount">Amount (KES)</label>
          <input class="form-control" type="number" id="amount" required>
        </div>
        <div id="method-specific"></div>
        <button type="submit" class="btn btn-primary" id="pay-btn">Pay Now</button>
      </form>
      <div id="payment-feedback" style="display: none; margin-top: 1rem; text-align: center;"></div>
      <div id="receipt-link" style="display: none; margin-top: 1rem; text-align: center;"></div>
    </div>
    <div class="card" id="payment-history">
      <div class="card-header">
        <h3 class="card-title"><i class="fas fa-history"></i> Payment History</h3>
      </div>
      <div id="payment-history-list"></div>
    </div>
  `;

  const methods = container.querySelectorAll('.payment-method');
  const form = container.querySelector('#payment-form');
  const methodSpecific = container.querySelector('#method-specific');
  const payBtn = container.querySelector('#pay-btn');
  const feedback = container.querySelector('#payment-feedback');
  const receiptLink = container.querySelector('#receipt-link');
  let selectedMethod = null;

  // Load payment history
  const user = JSON.parse(localStorage.getItem('user'));
  apiRequest('get', '/payments', { userId: user.id }).then(response => {
    const payments = response.data;
    const historyList = container.querySelector('#payment-history-list');
    historyList.innerHTML = payments.length > 0 ? payments.map(payment => `
      <div class="payment-item">
        <div class="payment-header">
          <span class="payment-method">${payment.method ? payment.method.toUpperCase() : 'UNKNOWN'}</span>
          <span class="payment-status ${payment.status}">${payment.status}</span>
        </div>
        <p>Amount: KES ${payment.amount}</p>
        <span class="text-muted">Date: ${payment.createdAt.split('T')[0]}</span>
      </div>
    `).join('') : '<p class="text-muted">No payment history available.</p>';
  }).catch(error => {
    console.error('Failed to load payment history:', error.response?.data || error.message);
  });

  methods.forEach(method => {
    method.addEventListener('click', () => {
      methods.forEach(m => m.classList.remove('active'));
      method.classList.add('active');
      selectedMethod = method.dataset.method;
      form.style.display = 'block';
      feedback.style.display = 'none';
      receiptLink.style.display = 'none';
      methodSpecific.innerHTML = selectedMethod === 'mpesa' ? `
        <div class="form-group">
          <label class="form-label" for="phone">Phone Number</label>
          <input class="form-control" type="tel" id="phone" placeholder="e.g., +254712345678" required>
        </div>
      ` : selectedMethod === 'bank' ? `
        <div class="form-group">
          <label class="form-label" for="account">Account Number</label>
          <input class="form-control" type="text" id="account" placeholder="e.g., 1234567890" required>
        </div>
      ` : `
        <div class="form-group">
          <label class="form-label" for="paypal-email">PayPal Email</label>
          <input class="form-control" type="email" id="paypal-email" placeholder="e.g., user@paypal.com" required>
        </div>
      `;
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = form.querySelector('#amount').value;
    payBtn.disabled = true;
    payBtn.textContent = 'Processing...';
    feedback.style.display = 'none';
    receiptLink.style.display = 'none';

    try {
      const { receipt } = await processPayment(selectedMethod, amount);
      feedback.style.display = 'block';
      feedback.className = 'text-success';
      feedback.textContent = 'Payment successful!';
      receiptLink.style.display = 'block';
      receiptLink.innerHTML = `<a href="${receipt}" target="_blank" class="btn btn-outline">Download Receipt</a>`;
      form.reset();
      form.style.display = 'none';
      methods.forEach(m => m.classList.remove('active'));

      // Refresh payment history
      apiRequest('get', '/payments', { userId: user.id }).then(response => {
        const payments = response.data;
        const historyList = container.querySelector('#payment-history-list');
        historyList.innerHTML = payments.map(payment => `
          <div class="payment-item">
            <div class="payment-header">
              <span class="payment-method">${payment.method ? payment.method.toUpperCase() : 'UNKNOWN'}</span>
              <span class="payment-status ${payment.status}">${payment.status}</span>
            </div>
            <p>Amount: KES ${payment.amount}</p>
            <span class="text-muted">Date: ${payment.createdAt.split('T')[0]}</span>
          </div>
        `).join('');
      });
    } catch (error) {
      feedback.style.display = 'block';
      feedback.className = 'text-danger';
      feedback.textContent = error.message;
    } finally {
      payBtn.disabled = false;
      payBtn.textContent = 'Pay Now';
    }
  });
}
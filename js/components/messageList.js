import { apiRequest } from '../api.js';

export function renderMessageList(container, messages) {
  const user = JSON.parse(localStorage.getItem('user'));
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i class="fas fa-envelope"></i> Messages</h3>
      </div>
      <div class="message-list">
        ${messages.map(msg => `
          <div class="message-item ${msg.read ? 'read' : 'unread'}">
            <div class="message-header">
              <h4>${msg.title}</h4>
              <span class="message-status">${msg.read ? 'Read' : 'Unread'}</span>
            </div>
            <p>${msg.content}</p>
            <span class="text-muted">${msg.date}</span>
            <div class="message-actions">
              ${!msg.read ? `<button class="btn btn-outline mark-read" data-id="${msg.id}">Mark as Read</button>` : ''}
              <button class="btn btn-outline reply-btn" data-id="${msg.id}">Reply</button>
            </div>
            <div class="reply-form" id="reply-form-${msg.id}" style="display: none; margin-top: 1rem;">
              <form>
                <div class="form-group">
                  <label class="form-label" for="reply-content-${msg.id}">Your Reply</label>
                  <textarea class="form-control" id="reply-content-${msg.id}" rows="3" required></textarea>
                </div>
                <button type="submit" class="btn btn-primary send-reply" data-id="${msg.id}">Send Reply</button>
              </form>
              <div id="reply-feedback-${msg.id}" style="display: none; margin-top: 1rem; text-align: center;"></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Mark as read
  container.querySelectorAll('.mark-read').forEach(btn => {
    btn.addEventListener('click', async () => {
      const messageId = btn.dataset.id;
      try {
        await apiRequest('post', '/messages/mark-read', { messageId, userId: user.id });
        const messageItem = btn.closest('.message-item');
        messageItem.classList.remove('unread');
        messageItem.classList.add('read');
        messageItem.querySelector('.message-status').textContent = 'Read';
        btn.remove();
      } catch (error) {
        alert('Failed to mark message as read: ' + (error.response?.data?.msg || error.message));
      }
    });
  });

  // Toggle reply form
  container.querySelectorAll('.reply-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const messageId = btn.dataset.id;
      const replyForm = container.querySelector(`#reply-form-${messageId}`);
      replyForm.style.display = replyForm.style.display === 'none' ? 'block' : 'none';
    });
  });

  // Send reply
  container.querySelectorAll('.send-reply').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const messageId = btn.dataset.id;
      const content = container.querySelector(`#reply-content-${messageId}`).value.trim();
      const feedback = container.querySelector(`#reply-feedback-${messageId}`);

      if (!content) {
        feedback.style.display = 'block';
        feedback.className = 'text-danger';
        feedback.textContent = 'Reply cannot be empty.';
        return;
      }

      try {
        await apiRequest('post', '/messages/reply', { messageId, userId: user.id, content });
        feedback.style.display = 'block';
        feedback.className = 'text-success';
        feedback.textContent = 'Reply sent successfully!';
        container.querySelector(`#reply-content-${messageId}`).value = '';
        setTimeout(() => {
          feedback.style.display = 'none';
          container.querySelector(`#reply-form-${messageId}`).style.display = 'none';
        }, 2000);
      } catch (error) {
        feedback.style.display = 'block';
        feedback.className = 'text-danger';
        feedback.textContent = 'Failed to send reply: ' + (error.response?.data?.msg || error.message);
      }
    });
  });
}

import { apiRequest } from '../api.js';

export function renderVisitorLog(container, visitors) {
  const user = JSON.parse(localStorage.getItem('user'));
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i class="fas fa-users"></i> Visitor Log</h3>
      </div>
      <div class="visitor-form">
        <h4>Add New Visitor</h4>
        <form id="visitor-form">
          <div class="form-group">
            <label class="form-label" for="visitor-name">Name</label>
            <input class="form-control" type="text" id="visitor-name" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="visitor-date">Date</label>
            <input class="form-control" type="date" id="visitor-date" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="visitor-time">Time</label>
            <input class="form-control" type="time" id="visitor-time" required>
          </div>
          <button type="submit" class="btn btn-primary" id="add-visitor-btn">Add Visitor</button>
        </form>
        <div id="visitor-feedback" style="display: none; margin-top: 1rem; text-align: center;"></div>
      </div>
      <div class="visitor-filter">
        <label class="form-label" for="visitor-date-filter">Filter by Date:</label>
        <input class="form-control" type="date" id="visitor-date-filter">
      </div>
      <div class="visitor-log" id="visitor-log-list">
        ${renderVisitors(visitors)}
      </div>
    </div>
  `;

  const form = container.querySelector('#visitor-form');
  const addBtn = container.querySelector('#add-visitor-btn');
  const feedback = container.querySelector('#visitor-feedback');
  const dateFilter = container.querySelector('#visitor-date-filter');

  // Add new visitor
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.querySelector('#visitor-name').value.trim();
    const date = form.querySelector('#visitor-date').value;
    const time = form.querySelector('#visitor-time').value;
    if (!name || !date || !time) {
      showFeedback(feedback, 'All fields are required.', 'text-danger');
      return;
    }

    addBtn.disabled = true;
    addBtn.textContent = 'Adding...';
    try {
      const response = await apiRequest('post', '/visitors/add', { userId: user.id, name, date, time });
      visitors.push(response.data);
      updateVisitorList(container, visitors, dateFilter.value);
      form.reset();
      showFeedback(feedback, 'Visitor added successfully!', 'text-success');
    } catch (error) {
      showFeedback(feedback, 'Failed to add visitor: ' + (error.response?.data?.msg || error.message), 'text-danger');
    } finally {
      addBtn.disabled = false;
      addBtn.textContent = 'Add Visitor';
    }
  });

  // Filter by date
  dateFilter.addEventListener('change', () => {
    updateVisitorList(container, visitors, dateFilter.value);
  });
}

function renderVisitors(visitors) {
  return visitors.length > 0 ? visitors.map(visitor => `
    <div class="visitor-item">
      <h4>${visitor.name}</h4>
      <span class="text-muted">${visitor.date} at ${visitor.time}</span>
      <button class="btn btn-outline delete-visitor" data-id="${visitor.id}">Delete</button>
    </div>
  `).join('') : '<p class="text-muted">No visitors found.</p>';
}

function updateVisitorList(container, visitors, filterDate) {
  const filtered = filterDate ? visitors.filter(v => v.date === filterDate) : visitors;
  const visitorLogList = container.querySelector('#visitor-log-list');
  visitorLogList.innerHTML = renderVisitors(filtered);

  // Attach delete event listeners
  visitorLogList.querySelectorAll('.delete-visitor').forEach(btn => {
    btn.addEventListener('click', async () => {
      const visitorId = btn.dataset.id;
      const user = JSON.parse(localStorage.getItem('user'));
      try {
        await apiRequest('post', '/visitors/delete', { visitorId, userId: user.id });
        visitors = visitors.filter(v => v.id !== visitorId);
        updateVisitorList(container, visitors, filterDate);
      } catch (error) {
        alert('Failed to delete visitor: ' + (error.response?.data?.msg || error.message));
      }
    });
  });
}

function showFeedback(element, message, className) {
  element.style.display = 'block';
  element.className = className;
  element.textContent = message;
  setTimeout(() => element.style.display = 'none', 3000);
}

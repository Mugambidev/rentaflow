export function renderUpdateCard(container, updates) {
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i class="fas fa-bell"></i> Updates</h3>
      </div>
      <div class="updates-list">
        ${updates.map(update => `
          <div class="update-item ${update.urgent ? 'urgent' : ''}">
            <div class="update-header">
              <span class="update-title">${update.title}</span>
              ${update.urgent ? '<span class="update-badge">Urgent</span>' : ''}
            </div>
            <p class="update-content">${update.content}</p>
            <div class="update-meta">
              <span><i class="fas fa-calendar"></i> ${update.date}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
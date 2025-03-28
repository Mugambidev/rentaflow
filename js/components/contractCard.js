export function renderContractCard(container, contract) {
  container.innerHTML = `
    <div class="card contract-card">
      <div class="card-header">
        <h3 class="card-title"><i class="fas fa-file-contract"></i> Your Contract</h3>
      </div>
      <div class="contract-status ${contract.status}">
        <i class="fas fa-circle"></i> ${contract.status.charAt(0).toUpperCase() + contract.status.slice(1)}
      </div>
      <div class="contract-details">
        <div class="contract-detail">
          <span class="contract-label">Contract ID</span>
          <span class="contract-value">${contract.id}</span>
        </div>
        <div class="contract-detail">
          <span class="contract-label">End Date</span>
          <span class="contract-value">${contract.endDate}</span>
        </div>
      </div>
    </div>
  `;
}
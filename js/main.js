/**
 * Main application logic
 */

// State
let currentPage = 1;
const itemsPerPage = 5;
let currentDeleteId = null;

// DOM Elements
const tableBody = document.getElementById('tableBody');
const pagination = document.getElementById('pagination');
const summarySection = document.getElementById('summarySection');
const requestModal = document.getElementById('requestModal');
const deleteModal = document.getElementById('deleteModal');
const requestForm = document.getElementById('requestForm');
const modalTitle = document.getElementById('modalTitle');

// Inputs
const inputs = {
  id: document.getElementById('requestId'),
  customerName: document.getElementById('customerName'),
  email: document.getElementById('email'),
  phone: document.getElementById('phone'),
  orderId: document.getElementById('orderId'),
  productName: document.getElementById('productName'),
  reason: document.getElementById('reason'),
  date: document.getElementById('date'),
  amount: document.getElementById('amount'),
  status: document.getElementById('status')
};

// Initial Render
function init() {
  render();
  setupEventListeners();
}

function render() {
  const requests = getRequests();
  renderSummary(requests);
  renderTable(requests);
  renderPagination(requests);
}

function renderSummary(requests) {
  const total = requests.length;
  const approved = requests.filter(r => r.status === 'Approved').length;
  const rejected = requests.filter(r => r.status === 'Rejected').length;
  const totalRefunded = requests
    .filter(r => r.status === 'Refunded')
    .reduce((sum, r) => sum + parseFloat(r.amount), 0);

  summarySection.innerHTML = `
    <div class="card">
        <h3>Total Requests</h3>
        <div class="value">${total}</div>
    </div>
    <div class="card">
        <h3>Approved Requests</h3>
        <div class="value">${approved}</div>
    </div>
    <div class="card">
        <h3>Rejected Requests</h3>
        <div class="value">${rejected}</div>
    </div>
    <div class="card">
        <h3>Total Refunded Amount</h3>
        <div class="value">₹${totalRefunded.toFixed(2)}</div>
    </div>
  `;
}

function renderTable(requests) {
  tableBody.innerHTML = '';
  
  // Pagination Logic
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const paginatedItems = requests.slice(start, end);

  if (paginatedItems.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="11" style="text-align: center;">No requests found</td></tr>';
    return;
  }

  paginatedItems.forEach(req => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${req.id}</td>
        <td>${req.customerName}</td>
        <td>${req.email}</td>
        <td>${req.phone}</td>
        <td>${req.orderId}</td>
        <td>${req.productName}</td>
        <td>${req.reason}</td>
        <td>${req.date}</td>
        <td>₹${parseFloat(req.amount).toFixed(2)}</td>
        <td><span class="status-badge status-${req.status.toLowerCase()}">${req.status}</span></td>
        <td>
            <button class="btn btn-primary action-btn" onclick="editRequest('${req.id}')">Edit</button>
            <button class="btn btn-danger action-btn" onclick="promptDelete('${req.id}')">Delete</button>
        </td>
    `;
    tableBody.appendChild(tr);
  });
}

function renderPagination(requests) {
  pagination.innerHTML = '';
  const totalPages = Math.ceil(requests.length / itemsPerPage);
  
  if (totalPages <= 1) return;

  // Prev Button
  const prevBtn = document.createElement('button');
  prevBtn.className = 'page-btn';
  prevBtn.innerText = 'Prev';
  prevBtn.disabled = currentPage === 1;
  prevBtn.onclick = () => {
    if (currentPage > 1) {
      currentPage--;
      render();
    }
  };
  pagination.appendChild(prevBtn);

  // Page Numbers
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
    btn.innerText = i;
    btn.onclick = () => {
      currentPage = i;
      render();
    };
    pagination.appendChild(btn);
  }

  // Next Button
  const nextBtn = document.createElement('button');
  nextBtn.className = 'page-btn';
  nextBtn.innerText = 'Next';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.onclick = () => {
    if (currentPage < totalPages) {
      currentPage++;
      render();
    }
  };
  pagination.appendChild(nextBtn);
}

// Modal Functions
function openModal(modalId) {
  document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
  if (modalId === 'requestModal') {
    requestForm.reset();
    inputs.id.value = '';
    // Clear validations
    document.querySelectorAll('.error-msg').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.form-control').forEach(el => el.style.borderColor = '');
  }
}

// Global functions for inline onclick handlers
window.closeModal = closeModal;

window.editRequest = (id) => {
  const requests = getRequests();
  const req = requests.find(r => r.id === id);
  if (req) {
    modalTitle.innerText = 'Edit Return / Refund Request';
    inputs.id.value = req.id;
    inputs.customerName.value = req.customerName;
    inputs.email.value = req.email;
    inputs.phone.value = req.phone;
    inputs.orderId.value = req.orderId;
    inputs.productName.value = req.productName;
    inputs.reason.value = req.reason;
    inputs.date.value = req.date;
    inputs.amount.value = req.amount;
    inputs.status.value = req.status;
    openModal('requestModal');
  }
};

window.promptDelete = (id) => {
  const requests = getRequests();
  const req = requests.find(r => r.id === id);
  if (req && req.status === 'Refunded') {
    alert('Refunded requests cannot be deleted.');
    return;
  }
  currentDeleteId = id;
  openModal('deleteModal');
};

// Event Listeners
function setupEventListeners() {
  document.getElementById('addRequestBtn').addEventListener('click', () => {
    modalTitle.innerText = 'Add Return / Refund Request';
    // Clear inputs just in case
    requestForm.reset();
    inputs.id.value = '';
    openModal('requestModal');
  });

  document.getElementById('confirmDeleteBtn').addEventListener('click', () => {
    if (currentDeleteId) {
      deleteRequest(currentDeleteId);
      closeModal('deleteModal');
      // Adjust page if empty
      const requests = getRequests();
      const totalPages = Math.ceil(requests.length / itemsPerPage);
      if (currentPage > totalPages && currentPage > 1) {
        currentPage--;
      }
      render();
    }
  });

  requestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateForm()) {
      const data = {
        id: inputs.id.value || null,
        customerName: inputs.customerName.value.trim(),
        email: inputs.email.value.trim(),
        phone: inputs.phone.value.trim(),
        orderId: inputs.orderId.value.trim(),
        productName: inputs.productName.value.trim(),
        reason: inputs.reason.value,
        date: inputs.date.value,
        amount: parseFloat(inputs.amount.value),
        status: inputs.status.value
      };
      
      saveRequest(data);
      closeModal('requestModal');
      render();
    }
  });

  // Add blur listeners for validation
  inputs.customerName.addEventListener('blur', () => Validator.validateName(inputs.customerName));
  inputs.email.addEventListener('blur', () => Validator.validateEmail(inputs.email));
  inputs.phone.addEventListener('blur', () => Validator.validatePhone(inputs.phone));
  inputs.orderId.addEventListener('blur', () => Validator.validateRequired(inputs.orderId, 'Order ID'));
  inputs.productName.addEventListener('blur', () => Validator.validateRequired(inputs.productName, 'Product Name'));
  inputs.reason.addEventListener('change', () => Validator.validateRequired(inputs.reason, 'Return Reason')); // Change for select
  inputs.date.addEventListener('blur', () => Validator.validateDate(inputs.date));
  inputs.amount.addEventListener('blur', () => Validator.validateAmount(inputs.amount));
  // Status usually has default value, but just in case
  inputs.status.addEventListener('change', () => Validator.validateRequired(inputs.status, 'Request Status'));
}

function validateForm() {
  let isValid = true;
  
  if (!Validator.validateName(inputs.customerName)) isValid = false;
  if (!Validator.validateEmail(inputs.email)) isValid = false;
  if (!Validator.validatePhone(inputs.phone)) isValid = false;
  if (!Validator.validateRequired(inputs.orderId, 'Order ID')) isValid = false;
  if (!Validator.validateRequired(inputs.productName, 'Product Name')) isValid = false;
  if (!Validator.validateRequired(inputs.reason, 'Return Reason')) isValid = false;
  if (!Validator.validateDate(inputs.date)) isValid = false;
  if (!Validator.validateAmount(inputs.amount)) isValid = false;
  if (!Validator.validateRequired(inputs.status, 'Request Status')) isValid = false;

  return isValid;
}

// Start
init();

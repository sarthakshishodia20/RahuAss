/**
 * Data management module
 */

const STORAGE_KEY = 'refund_requests_data';

const initialData = [
  {
    id: "RR-0001",
    customerName: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    phone: "9876543210",
    orderId: "ORD-1001",
    productName: "Bluetooth Headphones",
    reason: "Damaged",
    date: "2026-02-10",
    amount: 1999.00,
    status: "Requested"
  },
  {
    id: "RR-0003",
    customerName: "Amit Gupta",
    email: "amit.gupta@example.com",
    phone: "9898989898",
    orderId: "ORD-1003",
    productName: "Laptop Bag",
    reason: "Not Needed",
    date: "2026-02-10",
    amount: 899.00,
    status: "Rejected"
  },
  {
    id: "RR-0004",
    customerName: "Neha Singh",
    email: "neha.singh@example.com",
    phone: "9090909090",
    orderId: "ORD-1004",
    productName: "Wireless Mouse",
    reason: "Quality Issue",
    date: "2026-02-10",
    amount: 599.00,
    status: "Refunded"
  },
  {
    id: "RR-0005",
    customerName: "Sandeep Kumar",
    email: "sandeep.k@example.com",
    phone: "9812345678",
    orderId: "ORD-1005",
    productName: "Mobile Cover",
    reason: "Other",
    date: "2026-02-10",
    amount: 299.00,
    status: "Requested"
  }
];

function initializeData() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
  }
}

function getRequests() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveRequest(request) {
  const requests = getRequests();
  
  if (request.id) {
    // Update existing
    const index = requests.findIndex(r => r.id === request.id);
    if (index !== -1) {
      requests[index] = request;
    }
  } else {
    // Create new
    request.id = generateId(requests);
    requests.push(request);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

function deleteRequest(id) {
  let requests = getRequests();
  requests = requests.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

function generateId(requests) {
  // Simple ID generation
  if (requests.length === 0) return "RR-0001";
  
  // Find highest ID properly
  const maxId = requests.reduce((max, r) => {
    const num = parseInt(r.id.split('-')[1]);
    return num > max ? num : max;
  }, 0);
  
  const nextNum = maxId + 1;
  return `RR-${String(nextNum).padStart(4, '0')}`;
}

// Initialize on load
initializeData();

/**
 * Validator module
 */

// Helper to set error message
function setError(input, message) {
  const formGroup = input.parentElement;
  const errorDisplay = formGroup.querySelector('.error-msg');
  if (errorDisplay) {
    errorDisplay.innerText = message;
    errorDisplay.style.display = 'block';
    input.style.borderColor = '#ef4444'; // Red
  }
  return false;
}

// Helper to clear error
function clearError(input) {
  const formGroup = input.parentElement;
  const errorDisplay = formGroup.querySelector('.error-msg');
  if (errorDisplay) {
    errorDisplay.style.display = 'none';
    input.style.borderColor = '#334155'; // Default border color
  }
  return true;
}

const Validator = {
  validateName: (input) => {
    const value = input.value.trim();
    if (value.length < 3) {
      return setError(input, "Name must be at least 3 characters");
    }
    return clearError(input);
  },

  validateEmail: (input) => {
    const value = input.value.trim();
    // Allow multiple emails comma separated? The request says "Multiple allowed but one required"
    // Regex for single email: ^[^\s@]+@[^\s@]+\.[^\s@]+$
    // Split by comma
    if (!value) {
      return setError(input, "Email is required");
    }
    
    const emails = value.split(',').map(e => e.trim());
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    for (const email of emails) {
      if (!emailRegex.test(email)) {
        return setError(input, `Invalid email format: ${email}`);
      }
    }
    return clearError(input);
  },

  validatePhone: (input) => {
    const value = input.value.trim();
    // Indian format: 10 digits, maybe +91. 
    // Simplified regex for 10 digits
    if (!value) {
      return setError(input, "Phone number is required");
    }
    
    // Split by comma
    const phones = value.split(',').map(p => p.trim());
    // Basic indian phone regex: ^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$ is strict.
    // Let's go simple: Just 10 digits validation for simplicity for "beginner level"
    const phoneRegex = /^[6-9]\d{9}$/; 

    for (const phone of phones) {
       // Remove +91 or spaces for check
       const cleanPhone = phone.replace('+91', '').replace(/\s/g, '');
       if (!phoneRegex.test(cleanPhone)) {
         return setError(input, `Invalid Indian phone number: ${phone}`);
       }
    }
    
    return clearError(input);
  },

  validateRequired: (input, fieldName) => {
    if (!input.value.trim()) {
      return setError(input, `${fieldName} is required`);
    }
    return clearError(input);
  },

  validateDate: (input) => {
    if (!input.value) {
      return setError(input, "Date is required");
    }
    const selectedDate = new Date(input.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time for comparison
    
    if (selectedDate > today) {
      return setError(input, "Date cannot be in the future");
    }
    return clearError(input);
  },

  validateAmount: (input) => {
    const value = parseFloat(input.value);
    if (!value || value <= 0) {
      return setError(input, "Amount must be greater than 0");
    }
    return clearError(input);
  }
};

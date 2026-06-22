// Utility functions for SDET Bank

// Simulate API delay (500ms - 2000ms)
export function simulateDelay(): Promise<void> {
  const delay = 500 + Math.random() * 1500;
  return new Promise(resolve => setTimeout(resolve, delay));
}

// Random failure simulation (10% chance)
export function shouldSimulateFailure(): boolean {
  return Math.random() < 0.1;
}

// Generate a 6-digit OTP
export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Validate Indian PIN code
export function isValidPincode(pincode: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pincode);
}

// Validate PAN card number
export function isValidPAN(pan: string): boolean {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan);
}

// Validate Aadhaar number
export function isValidAadhaar(aadhaar: string): boolean {
  return /^[2-9]{1}[0-9]{11}$/.test(aadhaar.replace(/\s/g, ''));
}

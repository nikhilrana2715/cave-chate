// ============================================================
// MRS Chat — 10-Digit User Code Generator
// ============================================================

import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/services/firebase';

/**
 * Generate a cryptographically random 10-digit numeric code.
 */
function generateRandomCode(): string {
  const digits = '0123456789';
  let code = '';
  
  // Use crypto.getRandomValues for better randomness
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint8Array(10);
    crypto.getRandomValues(array);
    for (let i = 0; i < 10; i++) {
      code += digits[array[i] % 10];
    }
  } else {
    // Fallback for environments without crypto
    for (let i = 0; i < 10; i++) {
      code += digits[Math.floor(Math.random() * 10)];
    }
  }
  
  // Ensure the first digit is not 0
  if (code[0] === '0') {
    code = (Math.floor(Math.random() * 9) + 1).toString() + code.substring(1);
  }
  
  return code;
}

/**
 * Generate a unique 10-digit user code.
 * Checks Firestore's userCodes collection to ensure uniqueness.
 * Retries up to maxAttempts times.
 */
export async function generateUniqueUserCode(maxAttempts = 10): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = generateRandomCode();
    
    // Check if code already exists in Firestore
    const codeRef = doc(db, 'userCodes', code);
    const codeSnap = await getDoc(codeRef);
    
    if (!codeSnap.exists()) {
      return code;
    }
  }
  
  throw new Error('Failed to generate a unique user code after maximum attempts');
}

/**
 * Register a user code in the userCodes lookup collection.
 */
export async function registerUserCode(code: string, userId: string): Promise<void> {
  const codeRef = doc(db, 'userCodes', code);
  await setDoc(codeRef, { userId });
}

/**
 * Look up a user ID from a user code.
 * Returns the userId if found, null otherwise.
 */
export async function lookupUserCode(code: string): Promise<string | null> {
  const cleanCode = code.replace(/[-\s]/g, '');
  const codeRef = doc(db, 'userCodes', cleanCode);
  const codeSnap = await getDoc(codeRef);
  
  if (codeSnap.exists()) {
    return codeSnap.data().userId;
  }
  
  return null;
}

/**
 * Format a 10-digit code as XXXX-XXX-XXX for display.
 */
export function formatUserCode(code: string): string {
  const clean = code.replace(/[-\s]/g, '');
  if (clean.length !== 10) return code;
  return `${clean.slice(0, 4)}-${clean.slice(4, 7)}-${clean.slice(7, 10)}`;
}

/**
 * Strip formatting from a user code.
 */
export function stripUserCode(formattedCode: string): string {
  return formattedCode.replace(/[-\s]/g, '');
}

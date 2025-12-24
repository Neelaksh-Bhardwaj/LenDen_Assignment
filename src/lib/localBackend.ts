// Lightweight local backend to replace Supabase functions for dev
// - Stores a single `profile` in localStorage keyed by user id
// - Uses Web Crypto AES-GCM with key from `import.meta.env.VITE_ENCRYPTION_KEY`

async function getKey(): Promise<CryptoKey> {
  const keyString = (import.meta.env.VITE_ENCRYPTION_KEY as string) || '';
  if (!keyString) throw new Error('VITE_ENCRYPTION_KEY not configured');
  const encoder = new TextEncoder();
  const keyData = encoder.encode(keyString);
  const hashBuffer = await crypto.subtle.digest('SHA-256', keyData);
  return await crypto.subtle.importKey('raw', hashBuffer, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function encrypt(plaintext: string): Promise<string> {
  const key = await getKey();
  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encrypted), iv.length);
  return btoa(String.fromCharCode(...combined));
}

async function decrypt(encryptedData: string): Promise<string> {
  const key = await getKey();
  const combined = new Uint8Array(atob(encryptedData).split('').map(c => c.charCodeAt(0)));
  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return new TextDecoder().decode(decrypted);
}

function storageKey(userId: string) {
  return `local_profile_${userId}`;
}

export async function saveEncryptedAadhaar(userId: string, encrypted: string) {
  const raw = localStorage.getItem(storageKey(userId));
  const profile = raw ? JSON.parse(raw) : { user_id: userId };
  profile.encrypted_aadhaar = encrypted;
  localStorage.setItem(storageKey(userId), JSON.stringify(profile));
}

export async function fetchProfile(userId: string) {
  const raw = localStorage.getItem(storageKey(userId));
  return raw ? JSON.parse(raw) : null;
}

export async function updateProfile(userId: string, patch: Record<string, any>) {
  const raw = localStorage.getItem(storageKey(userId));
  const profile = raw ? JSON.parse(raw) : { user_id: userId };
  Object.assign(profile, patch);
  localStorage.setItem(storageKey(userId), JSON.stringify(profile));
  return profile;
}

export async function encryptAndSaveAadhaar(userId: string, aadhaar: string) {
  const encrypted = await encrypt(aadhaar);
  await saveEncryptedAadhaar(userId, encrypted);
  return { success: true };
}

export async function decryptAadhaarForUser(userId: string) {
  const profile = await fetchProfile(userId);
  if (!profile || !profile.encrypted_aadhaar) return { aadhaarNumber: null };
  const decrypted = await decrypt(profile.encrypted_aadhaar);
  const formatted = decrypted.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
  return { aadhaarNumber: formatted };
}

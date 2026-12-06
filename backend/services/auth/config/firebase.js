import { cert, initializeApp } from 'firebase-admin';
import { readFileSync } from 'node:fs';

const getServiceAccount = () => {
  const credentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (credentials) {
    try {
      return JSON.parse(credentials);
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON contains invalid JSON.');
    }
  }

  // Local development fallback. This file is ignored by Git.
  try {
    return JSON.parse(
      readFileSync(
        new URL('../serviceAccountKey.json', import.meta.url),
        'utf8',
      ),
    );
  } catch {
    throw new Error(
      'Firebase credentials not found. Configure FIREBASE_SERVICE_ACCOUNT_JSON.',
    );
  }
};

const serviceAccount = getServiceAccount();

export const app = initializeApp({
  credential: cert(serviceAccount),
});

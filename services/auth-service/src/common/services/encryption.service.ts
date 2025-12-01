import crypto from 'crypto';
import { Logger } from '../utils/logger';
import { getErrorMessage } from '../types/errors';

const logger = new Logger('EncryptionService');

interface EncryptionConfig {
  algorithm: string;
  key: Buffer;
}

let config: EncryptionConfig | null = null;

const getConfig = (): EncryptionConfig => {
  if (!config) {
    const encryptionKey = process.env.ENCRYPTION_KEY;
    
    if (!encryptionKey || encryptionKey.length !== 32) {
      throw new Error('ENCRYPTION_KEY must be exactly 32 characters long');
    }
    
    config = {
      algorithm: 'aes-256-gcm',
      key: Buffer.from(encryptionKey, 'utf8')
    };
  }
  
  return config;
};

export const encrypt = (text: string): string => {
  try {
    const { algorithm, key } = getConfig();
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, key, iv)  as crypto.CipherGCM;
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  } catch (error) {
    logger.error('Encryption failed', { error: getErrorMessage(error) });
    throw new Error('Failed to encrypt data');
  }
};

export const decrypt = (encryptedText: string): string => {
  try {
    const parts = encryptedText.split(':');
    
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted text format');
    }
    
    const [ivHex, authTagHex, encrypted] = parts;
    const { algorithm, key } = getConfig();
    
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv(algorithm, key, iv) as crypto.DecipherGCM;;
    
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    logger.error('Decryption failed', { error: getErrorMessage(error) });
    throw new Error('Failed to decrypt data');
  }
};

// For testing purposes - allows resetting config
export const resetConfig = (): void => {
  config = null;
};
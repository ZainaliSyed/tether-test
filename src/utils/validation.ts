import { isAddress } from 'ethers';
import { generateMnemonic, validateMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';

export function isValidMnemonic(mnemonic: string): boolean {
  return validateMnemonic(mnemonic.trim().toLowerCase(), wordlist);
}

export function createMnemonic(words: 12 | 24 = 12): string {
  const strength = words === 24 ? 256 : 128;
  return generateMnemonic(wordlist, strength);
}

export function isValidEvmAddress(address: string): boolean {
  return isAddress(address.trim());
}


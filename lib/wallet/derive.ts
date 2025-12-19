import { Wallet } from 'ethers';

export function deriveEthereumAddressFromMnemonic(mnemonic: string): string {
  const wallet = Wallet.fromPhrase(mnemonic.trim().toLowerCase());
  return wallet.address;
}


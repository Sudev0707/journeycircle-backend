export function encrypt(plaintext: string, key: Buffer): { iv: string; tag: string; ciphertext: string } {
  void plaintext;
  void key;
  throw new Error('encrypt not implemented — use AES-256-GCM');
}

export function decrypt(payload: { iv: string; tag: string; ciphertext: string }, key: Buffer): string {
  void payload;
  void key;
  throw new Error('decrypt not implemented — use AES-256-GCM');
}

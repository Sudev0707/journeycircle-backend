export async function hashPassword(plain: string, rounds: number): Promise<string> {
  // bcrypt implementation placeholder — install bcrypt at implementation time
  void plain;
  void rounds;
  throw new Error('hashPassword not implemented');
}

export async function comparePassword(plain: string, hash: string): Promise<boolean> {
  void plain;
  void hash;
  throw new Error('comparePassword not implemented');
}

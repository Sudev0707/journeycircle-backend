export const otpService = {
  generate: (): string => String(Math.floor(100000 + Math.random() * 900000)),
  store: async (_email: string, _code: string) => { /* Redis TTL */ },
  verify: async (_email: string, _code: string) => false,
};

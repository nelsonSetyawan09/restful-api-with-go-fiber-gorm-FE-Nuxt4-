export const normalizePhone = (input: string): string =>
  input
    .replace(/[\s().-]/g, "") // hapus spasi, dash, titik, kurung
    .replace(/^\+?620?/, "0") // +62, 62, +620, 620 -> 0
    .replace(/^8/, "08"); // 812... -> 0812...

export const isValidPhone = (input: string): boolean =>
  /^628\d{9,16}$/.test(normalizePhone(input));

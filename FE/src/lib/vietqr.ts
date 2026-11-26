export interface VietQrConfig {
  bankBin: string;
  bankName: string;
  bankAccountNo: string;
  bankAccountName: string;
  tuitionNote: string;
  hotlineDisplay: string;
  zaloUrl: string;
}

export const POPULAR_VN_BANKS = [
  { bin: "970422", name: "MB Bank" },
  { bin: "970436", name: "Vietcombank" },
  { bin: "970407", name: "Techcombank" },
  { bin: "970418", name: "BIDV" },
  { bin: "970415", name: "VietinBank" },
  { bin: "970416", name: "ACB" },
  { bin: "970423", name: "TPBank" },
  { bin: "970432", name: "VPBank" },
  { bin: "970405", name: "Agribank" },
  { bin: "970403", name: "Sacombank" },
];

export function buildVietQrImageUrl(
  config: VietQrConfig,
  transferNote: string,
  amount?: number,
): string | null {
  const accountNo = config.bankAccountNo.replace(/\s+/g, "");
  if (!config.bankBin || !accountNo) return null;

  const params = new URLSearchParams();
  if (transferNote.trim()) {
    params.set("addInfo", transferNote.trim());
  }
  if (config.bankAccountName.trim()) {
    params.set("accountName", config.bankAccountName.trim());
  }
  if (amount && amount > 0) {
    params.set("amount", String(Math.round(amount)));
  }

  return `https://img.vietqr.io/image/${encodeURIComponent(config.bankBin)}-${encodeURIComponent(accountNo)}-compact2.png?${params.toString()}`;
}

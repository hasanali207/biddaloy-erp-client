const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

const toBnNumber = (num: number | string) =>
  String(num)
    .split("")
    .map((d) => (/\d/.test(d) ? bnDigits[Number(d)] : d))
    .join("");

export const formatDateBn = (dateInput: string | Date) => {
  if (!dateInput) return "-";

  return new Intl.DateTimeFormat("bn-BD", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(dateInput));
};

export const formatBanglaDateTime = (isoString: string) => {
  if (!isoString) return "-";

  return new Intl.DateTimeFormat("bn-BD", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoString));
};

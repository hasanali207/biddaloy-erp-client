export const numberToBanglaWords = (num: number): string => {
  if (num === 0) return "শূন্য";

  const ones = ["", "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়"];
  const tens = [
    "",
    "দশ",
    "বিশ",
    "ত্রিশ",
    "চল্লিশ",
    "পঞ্চাশ",
    "ষাট",
    "সত্তর",
    "আশি",
    "নব্বই",
  ];
  const teens = [
    "দশ",
    "এগারো",
    "বারো",
    "তেরো",
    "চৌদ্দ",
    "পনেরো",
    "ষোল",
    "সতেরো",
    "আঠারো",
    "উনিশ",
  ];

  const units = ["", "হাজার", "লক্ষ", "কোটি"];

  let word = "";

  const processHundred = (n: number) => {
    let str = "";
    const h = Math.floor(n / 100);
    const rem = n % 100;

    if (h > 0) str += ones[h] + " শত ";

    if (rem > 0) {
      if (rem < 10) str += ones[rem] + " ";
      else if (rem < 20) str += teens[rem - 10] + " ";
      else {
        const t = Math.floor(rem / 10);
        const o = rem % 10;
        if (t > 0) str += tens[t] + " ";
        if (o > 0) str += ones[o] + " ";
      }
    }

    return str.trim();
  };

  let unitIndex = 0;

  while (num > 0) {
    const n = num % 1000;
    if (n !== 0)
      word =
        processHundred(n) +
        (units[unitIndex] ? " " + units[unitIndex] : "") +
        " " +
        word;
    num = Math.floor(num / 1000);
    unitIndex++;
  }

  return word.trim();
};

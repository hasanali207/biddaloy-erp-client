"use client";

import api from "@/lib/axios";
import { useEffect, useMemo, useState } from "react";

/* ---------------- Types ---------------- */
type Donation = {
  id: string;
  donorName: string;
  receiptNo: string;
  totalAmount: number;
  createdAt: string;
  items: { title: string; amount: number }[];
};

/* ---------------- Component ---------------- */
export default function DonationReportAdvanced() {
  const [loading, setLoading] = useState(true);
  const [rawData, setRawData] = useState<Donation[]>([]);
  console.log({ rawData });
  /* Filters */
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  /* ---------------- Fetch ---------------- */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/api/v1/donations/");

        setRawData(res.data.data || []);
        setLoading(false);
      } catch (err) {
        console.error("Data load error", err);
      }
    };
    fetchData();
  }, []);

  /* ---------------- Process + Filter ---------------- */
  const processed = useMemo(() => {
    let matched: any[] = [];
    let unmatched: any[] = [];

    let matchedSum = 0;
    let unmatchedSum = 0;

    let fundMap: Record<string, number> = {};

    const filtered = rawData.filter((d) => {
      const matchSearch =
        d.donorName?.toLowerCase().includes(search.toLowerCase()) ||
        d.receiptNo.includes(search);

      const date = new Date(d.createdAt).getTime();
      const from = fromDate ? new Date(fromDate).getTime() : null;
      const to = toDate ? new Date(toDate).getTime() : null;

      const matchDate = (!from || date >= from) && (!to || date <= to);

      return matchSearch && matchDate;
    });

    filtered.forEach((d) => {
      const itemSum = d.items.reduce((s, i) => s + i.amount, 0);
      const isMatched = itemSum === d.totalAmount;

      /* Fund breakdown */
      d.items.forEach((i) => {
        fundMap[i.title] = (fundMap[i.title] || 0) + i.amount;
      });

      const titles = d.items.map((i) => i.title).join(", ");

      const row = { ...d, itemSum, status: isMatched, titles };

      if (isMatched) {
        matched.push(row);
        matchedSum += d.totalAmount;
      } else {
        unmatched.push(row);
        unmatchedSum += d.totalAmount;
      }
    });

    return {
      matched,
      unmatched,
      matchedSum,
      unmatchedSum,
      fundMap,
      all: [...matched, ...unmatched],
    };
  }, [rawData, search, fromDate, toDate]);

  /* ---------------- Export Excel ---------------- */
  const exportExcel = () => {
    const rows = processed.all.map((d) => ({
      Receipt: d.receiptNo,
      Donor: d.donorName,
      Total: d.totalAmount,
      ItemSum: d.itemSum,
      Status: d.status ? "Matched" : "Unmatched",
    }));

    const csv =
      "Receipt,Donor,Total,ItemSum,Status\n" +
      rows
        .map((r) =>
          Object.values(r)
            .map((v) => `"${v}"`)
            .join(","),
        )
        .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "donation_report.csv";
    a.click();
  };

  /* ---------------- Print ---------------- */
  const handlePrint = () => {
    window.print();
  };

  if (loading) return <p className="text-center p-10">Loading...</p>;

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto print:p-0">
      <h1 className="text-2xl font-bold mb-4 text-center">Donation Report</h1>

      {/* Filters */}
      <div className="grid md:grid-cols-4 gap-3 mb-5">
        <input
          type="text"
          placeholder="Search donor / receipt"
          className="border p-2 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <input
          type="date"
          className="border p-2 rounded"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />

        <input
          type="date"
          className="border p-2 rounded"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />

        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="bg-blue-600 text-white px-3 py-2 rounded w-full"
          >
            Print
          </button>

          <button
            onClick={exportExcel}
            className="bg-green-600 text-white px-3 py-2 rounded w-full"
          >
            Excel
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">Receipt</th>
              <th className="p-2">Donor</th>
              <th className="p-2">Fund</th> {/* 👈 NEW */}
              <th className="p-2 text-right">Total</th>
            </tr>
          </thead>

          <tbody>
            {processed.all.map((d) => (
              <tr key={d.id} className="border-t">
                <td className="p-2">{d.receiptNo}</td>
                <td className="p-2">{d.donorName}</td>

                {/* 👇 Fund Titles */}
                <td className="p-2">
                  <div className="flex flex-wrap gap-1">
                    {d.items.map((i: any, index: number) => (
                      <span
                        key={index}
                        className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs"
                      >
                        {i.title}
                      </span>
                    ))}
                  </div>
                </td>

                <td className="p-2 text-right">{d.totalAmount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="grid md:grid-cols-2 gap-4 mt-5">
        <div className="bg-green-100 p-4 rounded">
          Matched: {processed.matchedSum}
        </div>
        <div className="bg-red-100 p-4 rounded">
          Unmatched: {processed.unmatchedSum}
        </div>
      </div>

      {/* Fund Breakdown */}
      <div className="mt-6">
        <h2 className="font-bold mb-2">Fund Breakdown</h2>
        <table className="w-full border">
          <tbody>
            {Object.entries(processed.fundMap).map(([k, v]) => (
              <tr key={k} className="border-t">
                <td className="p-2">{k}</td>
                <td className="p-2 text-right">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PDF Note */}
      <p className="text-xs text-gray-500 mt-4">
        👉 PDF export: use Print → Save as PDF
      </p>
    </div>
  );
}

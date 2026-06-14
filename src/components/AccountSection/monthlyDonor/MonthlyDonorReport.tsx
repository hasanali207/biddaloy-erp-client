"use client";

import api from "@/lib/axios";
import React, { useCallback, useEffect, useMemo, useState } from "react";
// ─────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
interface Transaction {
  totalAmount: number;
  method: string;
  receivedBy: string;
  receivedAt: string;
  roshidNo: string;
}

interface InvoiceItem {
  feeName: string;
  transaction: Transaction;
}

interface DonorInfo {
  name: string;
  fatherName: string;
  motherName: string;
  mobile1: string;
  mobile2: string;
}

interface MonthlyDonor {
  monthlyAmount: number;
  startMonth: string;
  isActive: boolean;
  donor: DonorInfo;
}

interface Invoice {
  id: string;
  monthlyDonorId: string;
  month: number;
  year: number;
  amount: number;
  paidAmount: number;
  status: "PAID" | "UNPAID";
  invoiceNo: string;
  createdAt: string;
  updatedAt: string;
  donor: MonthlyDonor;
  items: InvoiceItem[];
}

interface DonorGroup {
  monthlyDonorId: string;
  donor: DonorInfo;
  monthlyAmount: number;
  invoices: Invoice[];
}

type Tab = "paid" | "unpaid";

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────

const MONTHS = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTH_SHORT = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

function fmt(n: number): string {
  return "৳" + Number(n).toLocaleString("en-BD");
}

function groupByDonor(data: Invoice[]): DonorGroup[] {
  const map: Record<string, DonorGroup> = {};

  data.forEach((inv) => {
    const key = inv.monthlyDonorId;

    if (!map[key]) {
      map[key] = {
        monthlyDonorId: key,
        donor: inv.donor.donor,
        monthlyAmount: inv.donor.monthlyAmount,
        invoices: [],
      };
    }

    map[key].invoices.push(inv);
  });

  return Object.values(map);
}

// ─────────────────────────────────────────────────────────────
// SMALL UI
// ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: "PAID" | "UNPAID" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium border ${
        status === "PAID"
          ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800"
          : "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800"
      }`}
    >
      {status}
    </span>
  );
}

function MethodBadge({ method }: { method: string }) {
  return (
    <span className="inline-flex items-center rounded-full px-2 py-1 text-[10px] font-medium border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
      {method}
    </span>
  );
}

function SummaryCards({
  data,
  groups,
}: {
  data: Invoice[];
  groups: DonorGroup[];
}) {
  const totalAmount = data.reduce((s, d) => s + d.amount, 0);

  const totalPaid = data.reduce((s, d) => s + d.paidAmount, 0);

  const totalDue = totalAmount - totalPaid;

  const cards = [
    {
      title: "Donors",
      value: groups.length,
    },
    {
      title: "Invoices",
      value: data.length,
    },
    {
      title: "Total Amount",
      value: fmt(totalAmount),
    },
    {
      title: "Collected",
      value: fmt(totalPaid),
      valueClass: "text-green-600 dark:text-green-400",
    },
    {
      title: "Due",
      value: fmt(totalDue),
      valueClass: "text-red-600 dark:text-red-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {cards.map((card) => (
        <div
          key={card.title}
          className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4"
        >
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {card.title}
          </p>

          <h3
            className={`mt-2 text-xl font-semibold text-gray-900 dark:text-white ${
              card.valueClass || ""
            }`}
          >
            {card.value}
          </h3>
        </div>
      ))}
    </div>
  );
}

function DesktopTable({ groups }: { groups: DonorGroup[] }) {
  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 py-20 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No invoices found
        </p>
      </div>
    );
  }

  let serial = 0;

  return (
    <div className="hidden lg:block overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 w-14">
                #
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">
                Month
              </th>

              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">
                Amount
              </th>

              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">
                Paid
              </th>

              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">
                Due
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">
                Method
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">
                Receipt
              </th>

              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">
                Received By
              </th>

              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {groups.map((group) => {
              const totalAmount = group.invoices.reduce(
                (s, i) => s + i.amount,
                0,
              );

              const totalPaid = group.invoices.reduce(
                (s, i) => s + i.paidAmount,
                0,
              );

              const totalDue = totalAmount - totalPaid;

              return (
                <React.Fragment key={group.monthlyDonorId}>
                  {/* GROUP HEADER */}
                  <tr
                    key={group.monthlyDonorId}
                    className="bg-gray-50/60 dark:bg-gray-800/30 border-y border-gray-200 dark:border-gray-700"
                  >
                    <td
                      colSpan={2}
                      className="px-4 py-4 align-top border-r border-gray-200 dark:border-gray-700"
                    >
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {group.donor.name}
                        </h3>

                        <div className="mt-1 text-xs text-gray-500 dark:text-gray-400 space-y-0.5">
                          <p>{group.donor.mobile1}</p>

                          {group.donor.mobile2 && <p>{group.donor.mobile2}</p>}

                          <p>
                            Monthly Amount:{" "}
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                              {fmt(group.monthlyAmount)}
                            </span>
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-right font-semibold text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-700">
                      {fmt(totalAmount)}
                    </td>

                    <td className="px-4 py-4 text-right font-semibold text-green-600 dark:text-green-400 border-r border-gray-200 dark:border-gray-700">
                      {fmt(totalPaid)}
                    </td>

                    <td
                      className={`px-4 py-4 text-right font-semibold border-r border-gray-200 dark:border-gray-700 ${
                        totalDue > 0
                          ? "text-red-600 dark:text-red-400"
                          : "text-green-600 dark:text-green-400"
                      }`}
                    >
                      {totalDue > 0 ? fmt(totalDue) : "—"}
                    </td>

                    <td
                      colSpan={4}
                      className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400"
                    >
                      {group.invoices.length} invoice
                      {group.invoices.length > 1 ? "s" : ""}
                    </td>
                  </tr>

                  {/* CHILD ROWS */}
                  {group.invoices.map((inv) => {
                    serial++;

                    const txn = inv.items[0]?.transaction;

                    const due = inv.amount - inv.paidAmount;

                    return (
                      <tr
                        key={inv.id}
                        className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/20"
                      >
                        <td className="px-4 py-3 text-sm text-gray-500 border-r border-gray-100 dark:border-gray-800">
                          {serial}
                        </td>

                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 border-r border-gray-100 dark:border-gray-800">
                          {MONTHS[inv.month]} {inv.year}
                        </td>

                        <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white border-r border-gray-100 dark:border-gray-800">
                          {fmt(inv.amount)}
                        </td>

                        <td className="px-4 py-3 text-right font-medium text-green-600 dark:text-green-400 border-r border-gray-100 dark:border-gray-800">
                          {fmt(inv.paidAmount)}
                        </td>

                        <td
                          className={`px-4 py-3 text-right font-medium border-r border-gray-100 dark:border-gray-800 ${
                            due > 0
                              ? "text-red-600 dark:text-red-400"
                              : "text-green-600 dark:text-green-400"
                          }`}
                        >
                          {due > 0 ? fmt(due) : "—"}
                        </td>

                        <td className="px-4 py-3 border-r border-gray-100 dark:border-gray-800">
                          {txn ? <MethodBadge method={txn.method} /> : "—"}
                        </td>

                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 border-r border-gray-100 dark:border-gray-800">
                          {txn ? `#${txn.roshidNo}` : "—"}
                        </td>

                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 border-r border-gray-100 dark:border-gray-800">
                          {txn?.receivedBy || "—"}
                        </td>

                        <td className="px-4 py-3 text-center">
                          <StatusBadge status={inv.status} />
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MobileCard({ group }: { group: DonorGroup }) {
  const [open, setOpen] = useState(false);

  const totalAmount = group.invoices.reduce((s, i) => s + i.amount, 0);

  const totalPaid = group.invoices.reduce((s, i) => s + i.paidAmount, 0);

  const totalDue = totalAmount - totalPaid;

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-4 text-left"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 dark:text-white truncate">
              {group.donor.name}
            </h3>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {group.donor.mobile1}
            </p>

            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-md bg-green-50 px-2 py-1 text-green-700 dark:bg-green-900/20 dark:text-green-300">
                Paid {fmt(totalPaid)}
              </span>

              <span className="rounded-md bg-red-50 px-2 py-1 text-red-700 dark:bg-red-900/20 dark:text-red-300">
                Due {fmt(totalDue)}
              </span>
            </div>
          </div>

          <div
            className={`text-sm text-gray-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          >
            ▼
          </div>
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-200 dark:border-gray-800">
          {group.invoices.map((inv) => {
            const txn = inv.items[0]?.transaction;

            const due = inv.amount - inv.paidAmount;

            return (
              <div
                key={inv.id}
                className="border-b border-gray-100 dark:border-gray-800 p-4 last:border-b-0"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {MONTHS[inv.month]} {inv.year}
                  </h4>

                  <StatusBadge status={inv.status} />
                </div>

                <div className="space-y-2.5">
                  <Row label="Invoice" value={inv.invoiceNo} />

                  <Row label="Amount" value={fmt(inv.amount)} />

                  <Row
                    label="Paid"
                    value={fmt(inv.paidAmount)}
                    valueClass="text-green-600 dark:text-green-400"
                  />

                  <Row
                    label="Due"
                    value={due > 0 ? fmt(due) : "—"}
                    valueClass={
                      due > 0
                        ? "text-red-600 dark:text-red-400"
                        : "text-green-600 dark:text-green-400"
                    }
                  />

                  {txn && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          Method
                        </span>

                        <MethodBadge method={txn.method} />
                      </div>

                      <Row label="Receipt" value={`#${txn.roshidNo}`} />

                      <Row label="Received By" value={txn.receivedBy} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>

      <span
        className={`text-sm font-medium text-right text-gray-900 dark:text-white ${valueClass}`}
      >
        {value}
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────

export default function MonthlyDonorReport() {
  const [tab, setTab] = useState<Tab>("paid");

  const [paidData, setPaidData] = useState<Invoice[]>([]);
  const [unpaidData, setUnpaidData] = useState<Invoice[]>([]);

  const [loading, setLoading] = useState(false);

  const [fromMonth, setFromMonth] = useState(1);
  const [fromYear, setFromYear] = useState(2026);

  const [toMonth, setToMonth] = useState(3);
  const [toYear, setToYear] = useState(2026);

  const [page, setPage] = useState(1);
  const [limit] = useState(52);
  const [totalPages, setTotalPages] = useState(1);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        fromMonth: String(fromMonth),
        fromYear: String(fromYear),
        toMonth: String(toMonth),
        toYear: String(toYear),
        page: String(page),
        limit: String(limit),
      }).toString();

      const [paidRes, unpaidRes] = await Promise.all([
        api.get(`/api/v1/monthlydonations/paid?${params}`),
        api.get(`/api/v1/monthlydonations/unpaid?${params}`),
      ]);

      if (paidRes.data.success) {
        const { data, meta } = paidRes.data;
        setPaidData(data);
        setTotalPages(meta ? Math.ceil(meta.total / limit) : 1);
      }

      if (unpaidRes.data.success) {
        const { data, meta } = unpaidRes.data;
        setUnpaidData(data);
        setTotalPages(meta ? Math.ceil(meta.total / limit) : 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [fromMonth, fromYear, toMonth, toYear, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeData = useMemo(() => {
    return tab === "paid" ? paidData : unpaidData;
  }, [tab, paidData, unpaidData]);

  const groups = useMemo(() => {
    return groupByDonor(activeData);
  }, [activeData]);

  const years = useMemo(() => {
    const current = new Date().getFullYear();
    const range = [];

    for (let i = current - 3; i <= current + 1; i++) {
      range.push(i);
    }

    return range;
  }, []);

  const changePage = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* HEADER */}
        <div className="mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Monthly Donation
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
              Invoice Report
            </h1>
          </div>

          {/* TABS */}
          <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-1">
            <button
              onClick={() => setTab("paid")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === "paid"
                  ? "bg-green-600 text-white"
                  : "text-gray-600 dark:text-gray-400"
              }`}
            >
              Paid
            </button>

            <button
              onClick={() => setTab("unpaid")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === "unpaid"
                  ? "bg-orange-500 text-white"
                  : "text-gray-600 dark:text-gray-400"
              }`}
            >
              Unpaid
            </button>
          </div>
        </div>

        {/* FILTER */}
        <div className="mb-6 rounded-xl border bg-white dark:bg-gray-900 p-4 dark:border-gray-800">
          <div className="flex flex-wrap items-center gap-4">
            {/* FROM */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">FROM</span>

              <Select
                value={String(fromMonth)}
                onValueChange={(v) => setFromMonth(Number(v))}
              >
                <SelectTrigger className="w-[110px]">
                  <SelectValue placeholder="Month" />
                </SelectTrigger>

                <SelectContent>
                  {MONTH_SHORT.slice(1).map((m, i) => (
                    <SelectItem key={i + 1} value={String(i + 1)}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={String(fromYear)}
                onValueChange={(v) => setFromYear(Number(v))}
              >
                <SelectTrigger className="w-[110px]">
                  <SelectValue placeholder="Year" />
                </SelectTrigger>

                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* TO */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">TO</span>

              <Select
                value={String(toMonth)}
                onValueChange={(v) => setToMonth(Number(v))}
              >
                <SelectTrigger className="w-[110px]">
                  <SelectValue placeholder="Month" />
                </SelectTrigger>

                <SelectContent>
                  {MONTH_SHORT.slice(1).map((m, i) => (
                    <SelectItem key={i + 1} value={String(i + 1)}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={String(toYear)}
                onValueChange={(v) => setToYear(Number(v))}
              >
                <SelectTrigger className="w-[110px]">
                  <SelectValue placeholder="Year" />
                </SelectTrigger>

                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* BUTTON */}
            <button
              onClick={loadData}
              disabled={loading}
              className="ml-auto h-10 px-5 rounded-lg bg-black text-white dark:bg-white dark:text-black text-sm font-medium disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* SUMMARY */}
        <SummaryCards groups={groups} data={activeData} />

        {/* LOADING */}
        {loading && (
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 py-20 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-gray-900 dark:border-gray-700 dark:border-t-white" />

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loading invoice data...
            </p>
          </div>
        )}

        {/* TABLE */}
        {!loading && <DesktopTable groups={groups} />}

        {/* MOBILE */}
        {!loading && (
          <div className="lg:hidden space-y-3">
            {groups.map((group) => (
              <MobileCard key={group.monthlyDonorId} group={group} />
            ))}
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="flex items-center gap-1 px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              ← Prev
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    page === p
                      ? "bg-green-600 text-white shadow-sm"
                      : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="flex items-center gap-1 px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

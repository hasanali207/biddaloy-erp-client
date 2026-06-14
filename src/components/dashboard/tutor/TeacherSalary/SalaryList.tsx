"use client"

import {
  ChevronDown,
  ChevronUp,
  Loader2,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import { Fragment, useEffect, useState } from "react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

// ─── Types ────────────────────────────────────────────────────────────────────

type SalaryStatus = "PAID" | "UNPAID" | "PARTIAL"
type AdjType = "BONUS" | "DEDUCTION"

type SalaryDetail = {
  id: string
  month: number
  year: number
  baseSalary: number
  totalAmount: number
  paidAmount: number
  dueAmount: number
  status: SalaryStatus
  createdAt: string
}

type Teacher = {
  id: string
  name: string
  code: string
  designation: string
  mobile1?: string
  email?: string
  TeacherSalary: SalaryDetail[]
}

// ─── Constants ────────────────────────────────────────────────────────────────

const BASE_URL = `${process.env.NEXT_PUBLIC_BASE_API}/api/v1`

const MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
]

const STATUS_CFG: Record<SalaryStatus, { label: string; className: string }> = {
  PAID: {
    label: "সম্পূর্ণ",
    className: "bg-green-600 text-white",
  },
  PARTIAL: {
    label: "আংশিক",
    className: "bg-gray-600 text-white",
  },
  UNPAID: {
    label: "বাকি",
    className: "bg-red-600 text-white",
  },
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function TeacherSalaryPage() {
  const [code, setCode] = useState("")
  const [teacher, setTeacher] = useState<Teacher | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchErr, setSearchErr] = useState("")
  const [recent, setRecent] = useState<string[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)

  // Modal state
  const [payModal, setPayModal] = useState<SalaryDetail | null>(null)
  const [adjModal, setAdjModal] = useState<SalaryDetail | null>(null)

  // ── Search teacher by code ─────────────────────────────────────────────────
  async function searchTeacher(searchCode = code) {
    const trimmed = searchCode.trim()
    if (!trimmed) return
    setLoading(true)
    setSearchErr("")
    setTeacher(null)

    try {
      // FIX: query param দিয়ে server-side filter — সব teacher আনা বন্ধ
      const res = await fetch(
        `${BASE_URL}/teacher/?code=${encodeURIComponent(trimmed)}`,
      )

      if (!res.ok) {
        throw new Error("সার্ভার থেকে সাড়া পাওয়া যায়নি")
      }

      const json = await res.json()

      // API single object বা array — দুটোই handle করা হচ্ছে
      let found: Teacher | null = null

      if (Array.isArray(json)) {
        found =
          json.find(
            (t: Teacher) => t.code?.toLowerCase() === trimmed.toLowerCase(),
          ) ?? null
      } else if (json?.data && Array.isArray(json.data)) {
        found =
          json.data.find(
            (t: Teacher) => t.code?.toLowerCase() === trimmed.toLowerCase(),
          ) ?? null
      } else if (json?.id) {
        // single object response
        found = json as Teacher
      }

      if (!found) {
        setSearchErr(`"${trimmed}" কোডের কোনো শিক্ষক পাওয়া যায়নি`)
      } else {
        setTeacher(found)
        setExpanded(null)
        setRecent((prev) =>
          [trimmed, ...prev.filter((r) => r !== trimmed)].slice(0, 5),
        )
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "সার্ভার থেকে সাড়া পাওয়া যায়নি"
      setSearchErr(message)
    } finally {
      setLoading(false)
    }
  }

  // ── Refresh teacher data ───────────────────────────────────────────────────
  async function refreshTeacher() {
    if (!teacher) return
    await searchTeacher(teacher.code)
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* ── Page Header ── */}
        <div>
          <h1 className="text-xl font-semibold tracking-tight">শিক্ষক বেতন</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            কোড দিয়ে শিক্ষক খুঁজুন এবং বেতন পরিচালনা করুন
          </p>
        </div>

        {/* ── Search Bar ── */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                className="pl-9 h-10"
                placeholder="শিক্ষক কোড লিখুন (যেমন: 112235)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchTeacher()}
              />
            </div>
            <Button
              className="h-10 px-5 gap-2"
              onClick={() => searchTeacher()}
              disabled={loading || !code.trim()}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              {loading ? "খোঁজা হচ্ছে" : "খুঁজুন"}
            </Button>
          </div>

          {/* Recent searches */}
          {recent.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-muted-foreground">সাম্প্রতিক:</span>
              {recent.map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setCode(r)
                    searchTeacher(r)
                  }}
                  className="text-xs px-2.5 py-1 rounded-full border bg-background hover:bg-muted transition-colors font-mono"
                >
                  #{r}
                </button>
              ))}
            </div>
          )}

          {searchErr && (
            <Alert variant="destructive" className="py-2">
              <AlertDescription className="text-sm">
                {searchErr}
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* ── Teacher Info ── */}
        {teacher && (
          <div className="bg-white dark:bg-zinc-900 border rounded-2xl shadow-sm p-5 flex items-center justify-between">
            {/* Left */}
            <div className="flex items-center gap-4">
              <div>
                <p className="text-base font-semibold text-gray-800 dark:text-gray-200">
                  {teacher.name}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1">
                  <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-zinc-800">
                    {teacher.designation}
                  </span>
                  <span className="font-mono text-gray-400">
                    #{teacher.code}
                  </span>
                  {teacher.mobile1 && (
                    <span className="flex items-center gap-1">
                      📱 {teacher.mobile1}
                    </span>
                  )}
                  {teacher.email && (
                    <span className="flex items-center gap-1">
                      ✉️ {teacher.email}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right Stats */}
            <div className="text-right">
              <p className="text-xs text-gray-400">Total Records</p>
              <p className="text-lg font-semibold text-blue-600">
                {teacher.TeacherSalary.length}
              </p>
            </div>
          </div>
        )}

        {/* ── Salary Table ── */}
        {teacher && (
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            {teacher.TeacherSalary.length === 0 ? (
              <div className="py-16 text-center text-sm text-muted-foreground">
                কোনো বেতন এন্ট্রি পাওয়া যায়নি
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                <table className="w-full text-sm border-collapse">
                  {/* Header */}
                  <thead className="bg-gray-100 text-xs uppercase text-gray-600 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left border-r">মাস</th>
                      <th className="px-4 py-3 text-right border-r">মোট</th>
                      <th className="px-4 py-3 text-right border-r">
                        পরিশোধিত
                      </th>
                      <th className="px-4 py-3 text-right border-r">বকেয়া</th>
                      <th className="px-4 py-3 text-center border-r">
                        স্ট্যাটাস
                      </th>
                      <th className="px-4 py-3 text-right">একশন</th>
                    </tr>
                  </thead>

                  {/* Body */}
                  <tbody className="divide-y">
                    {teacher.TeacherSalary.map((s, i) => {
                      const cfg = STATUS_CFG[s.status]
                      const isExpanded = expanded === s.id

                      return (
                        <Fragment key={s.id}>
                          {/* Main Row */}
                          <tr
                            className={`border-b transition ${
                              i % 2 === 0 ? "bg-white" : "bg-gray-50"
                            } hover:bg-blue-50`}
                          >
                            {/* Month */}
                            <td className="px-4 py-3 border-r">
                              {MONTHS[s.month - 1]}, {s.year}
                            </td>

                            <td className="px-4 py-3 text-right border-r font-medium">
                              ৳ {s.totalAmount.toLocaleString("bn-BD")}
                            </td>

                            <td className="px-4 py-3 text-right border-r text-green-600">
                              ৳ {s.paidAmount.toLocaleString("bn-BD")}
                            </td>

                            <td className="px-4 py-3 text-right border-r text-red-500">
                              ৳ {s.dueAmount.toLocaleString("bn-BD")}
                            </td>

                            {/* Status */}
                            <td className="px-4 py-3 text-center border-r">
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-medium ${cfg.className}`}
                              >
                                {cfg.label}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-2">
                                {s.status !== "PAID" && (
                                  <button
                                    onClick={() => setPayModal(s)}
                                    className="px-3 py-1 text-xs rounded-md bg-blue-600 text-white hover:bg-blue-700"
                                  >
                                    Pay
                                  </button>
                                )}
                                <button
                                  onClick={() => setAdjModal(s)}
                                  className="px-3 py-1 text-xs rounded-md border hover:bg-gray-100 dark:hover:bg-zinc-700"
                                >
                                  Adjust
                                </button>
                                <button
                                  onClick={() =>
                                    setExpanded(isExpanded ? null : s.id)
                                  }
                                  className="p-1.5 border rounded-md hover:bg-gray-100 dark:hover:bg-zinc-700"
                                >
                                  {isExpanded ? (
                                    <ChevronUp size={16} />
                                  ) : (
                                    <ChevronDown size={16} />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* Expanded Row */}
                          {isExpanded && (
                            <tr className="bg-gray-50 dark:bg-zinc-800">
                              <td colSpan={6} className="px-4 py-4 border-t">
                                <div className="grid grid-cols-4 gap-4 text-sm">
                                  <div className="border rounded-lg p-3 bg-white dark:bg-zinc-900">
                                    <p className="text-xs text-gray-400">
                                      মূল বেতন
                                    </p>
                                    <p className="font-semibold">
                                      ৳ {s.baseSalary.toLocaleString("bn-BD")}
                                    </p>
                                  </div>
                                  <div className="border rounded-lg p-3 bg-white dark:bg-zinc-900">
                                    <p className="text-xs text-gray-400">মোট</p>
                                    <p className="font-semibold text-blue-600">
                                      ৳ {s.totalAmount.toLocaleString("bn-BD")}
                                    </p>
                                  </div>
                                  <div className="border rounded-lg p-3 bg-white dark:bg-zinc-900">
                                    <p className="text-xs text-gray-400">
                                      পরিশোধিত
                                    </p>
                                    <p className="font-semibold text-green-600">
                                      ৳ {s.paidAmount.toLocaleString("bn-BD")}
                                    </p>
                                  </div>
                                  <div className="border rounded-lg p-3 bg-white dark:bg-zinc-900">
                                    <p className="text-xs text-gray-400">
                                      বকেয়া
                                    </p>
                                    <p className="font-semibold text-red-500">
                                      ৳ {s.dueAmount.toLocaleString("bn-BD")}
                                    </p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Payment Modal ── */}
      <PaymentModal
        salary={payModal}
        teacher={teacher}
        onClose={() => setPayModal(null)}
        onSuccess={async () => {
          setPayModal(null)
          await refreshTeacher()
        }}
      />

      {/* ── Adjustment Modal ── */}
      <AdjustmentModal
        salary={adjModal}
        teacher={teacher}
        onClose={() => setAdjModal(null)}
        onSuccess={async () => {
          setAdjModal(null)
          await refreshTeacher()
        }}
      />
    </div>
  )
}

// ─── Payment Modal ────────────────────────────────────────────────────────────

function PaymentModal({
  salary,
  teacher,
  onClose,
  onSuccess,
}: {
  salary: SalaryDetail | null
  teacher: Teacher | null
  onClose: () => void
  onSuccess: () => void
}) {
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!salary) {
      setAmount("")
      setNote("")
      setError("")
    }
  }, [salary])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!salary) return

    const parsedAmount = parseFloat(amount)
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("সঠিক পরিমাণ লিখুন")
      return
    }
    if (parsedAmount > salary.dueAmount) {
      setError(`বকেয়ার বেশি দেওয়া যাবে না (সর্বোচ্চ ৳${salary.dueAmount})`)
      return
    }

    setLoading(true)
    setError("")
    try {
      const res = await fetch(`${BASE_URL}/teachersalary/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          salaryId: salary.id,
          amount: parsedAmount,
          // FIX: note এখন API-তে পাঠানো হচ্ছে
          ...(note.trim() && { note: note.trim() }),
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(
          (err as { message?: string })?.message || "পেমেন্ট ব্যর্থ হয়েছে",
        )
      }
      onSuccess()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "পেমেন্ট ব্যর্থ হয়েছে"
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={!!salary} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-base">Receive Payment</DialogTitle>
        </DialogHeader>

        {salary && teacher && (
          <form onSubmit={submit} className="space-y-5 pt-1">
            {/* Due amount highlight */}
            <div className="rounded-lg bg-muted/50 border px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Due</span>
              <span className="text-lg font-bold text-primary">
                ৳ {salary.dueAmount.toLocaleString("bn-BD")}
              </span>
            </div>

            {/* Teacher */}
            <div className="rounded-lg bg-muted/50 border px-4 py-3 flex items-center gap-3">
              <div>
                <p className="text-sm font-medium">{teacher.name}</p>
                <p className="text-xs text-muted-foreground">
                  {MONTHS[salary.month - 1]}, {salary.year}
                </p>
              </div>
            </div>

            <Separator />

            {/* Amount */}
            <div className="space-y-1.5">
              <Label className="text-sm">
                Amount <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  type="number"
                  min={1}
                  max={salary.dueAmount}
                  step="any"
                  placeholder="0.00"
                  className="pl-8 h-10"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              {salary.dueAmount > 0 && (
                <button
                  type="button"
                  onClick={() => setAmount(String(salary.dueAmount))}
                  className="text-xs text-primary hover:underline cursor-pointer"
                >
                  + সম্পূর্ণ বকেয়া পরিশোধ (৳{" "}
                  {salary.dueAmount.toLocaleString("bn-BD")})
                </button>
              )}
            </div>

            {/* Note */}
            <div className="space-y-1.5">
              <Label className="text-sm">Note</Label>
              <textarea
                rows={2}
                placeholder="কোনো নোট থাকলে লিখুন..."
                className="w-full rounded-md border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            {error && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                className="flex-1 cursor-pointer"
                onClick={onClose}
                disabled={loading}
              >
                Close
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-blue-500 cursor-pointer"
                disabled={loading || !amount}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {loading ? "Processing..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

// ─── Adjustment Modal ─────────────────────────────────────────────────────────

function AdjustmentModal({
  salary,
  teacher,
  onClose,
  onSuccess,
}: {
  salary: SalaryDetail | null
  teacher: Teacher | null
  onClose: () => void
  onSuccess: () => void
}) {
  const [adjType, setAdjType] = useState<AdjType>("BONUS")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!salary) {
      setAmount("")
      setNote("")
      setError("")
      setAdjType("BONUS")
    }
  }, [salary])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!salary) return

    const parsedAmount = parseFloat(amount)
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("সঠিক পরিমাণ লিখুন")
      return
    }

    setLoading(true)
    setError("")
    try {
      const res = await fetch(`${BASE_URL}/teachersalary/adjustment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          salaryId: salary.id,
          type: adjType,
          amount: parsedAmount,
          ...(note.trim() && { note: note.trim() }),
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(
          (err as { message?: string })?.message || "Adjustment ব্যর্থ হয়েছে",
        )
      }
      onSuccess()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Adjustment ব্যর্থ হয়েছে"
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const TYPE_STYLE = {
    BONUS: {
      active: "border-green-700 bg-green-500 text-white shadow-md",
      inactive: "border-gray-300 text-gray-700 hover:bg-green-100",
    },
    DEDUCTION: {
      active: "border-red-700 bg-red-500 text-white shadow-md",
      inactive: "border-gray-300 text-gray-700 hover:bg-red-100",
    },
  }

  return (
    <Dialog open={!!salary} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-base">Salary Adjustment</DialogTitle>
        </DialogHeader>

        {salary && teacher && (
          <form onSubmit={submit} className="space-y-5 pt-1">
            {/* Teacher Info Table */}
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <tbody>
                <tr className="border">
                  <td className="px-4 py-3 flex items-center gap-3">
                    <div>
                      <p className="font-medium">{teacher.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {MONTHS[salary.month - 1]}, {salary.year} · মূল বেতন ৳{" "}
                        {salary.baseSalary.toLocaleString("bn-BD")}
                      </p>
                    </div>
                  </td>
                </tr>

                {/* Type Toggle */}
                <tr>
                  <td className="px-4 py-3">
                    <Label className="text-sm mb-1 block">
                      ধরন <span className="text-red-500">*</span>
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAdjType("BONUS")}
                        className={`flex items-center justify-center gap-2 rounded-lg border p-2 text-sm font-medium transition-all cursor-pointer ${
                          adjType === "BONUS"
                            ? TYPE_STYLE.BONUS.active
                            : TYPE_STYLE.BONUS.inactive
                        }`}
                      >
                        <TrendingUp className="h-4 w-4" /> বোনাস
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdjType("DEDUCTION")}
                        className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-all cursor-pointer ${
                          adjType === "DEDUCTION"
                            ? TYPE_STYLE.DEDUCTION.active
                            : TYPE_STYLE.DEDUCTION.inactive
                        }`}
                      >
                        <TrendingDown className="h-4 w-4" /> কর্তন
                      </button>
                    </div>
                  </td>
                </tr>

                {/* Amount */}
                <tr>
                  <td className="px-4 py-3">
                    <Label className="text-sm mb-1 block">
                      Amount <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        type="number"
                        min={1}
                        step="any"
                        placeholder="0.00"
                        className="pl-8 h-10 w-full"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                      />
                    </div>
                  </td>
                </tr>

                {/* Note */}
                <tr>
                  <td className="px-4 py-3">
                    <Label className="text-sm mb-1 block">Note</Label>
                    <textarea
                      rows={2}
                      placeholder="কারণ লিখুন (ঐচ্ছিক)..."
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            {error && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                className="flex-1 cursor-pointer"
                onClick={onClose}
                disabled={loading}
              >
                Close
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-blue-500 cursor-pointer"
                disabled={loading || !amount}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {loading ? "Processing..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

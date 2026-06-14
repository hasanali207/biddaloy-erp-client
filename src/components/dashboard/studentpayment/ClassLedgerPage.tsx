"use client"

import { SolaimanLipiBase64 } from "@/fonts/solaiman"
import { useEffect, useState } from "react"
import * as XLSX from "xlsx"

const months = [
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
]

export default function ClassLedgerPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [sessionName, setSessionName] = useState("")
  const [className, setClassName] = useState("")
  const [sessionId, setSessionId] = useState("")
  const [classId, setClassId] = useState("")
  const [year, setYear] = useState("2026")
  const [loading, setLoading] = useState(false)
  const [monthRange, setMonthRange] = useState<"first" | "second">("first")

  const visibleMonths =
    monthRange === "first" ? months.slice(0, 6) : months.slice(6, 12)

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_BASE_API}/api/v1/session`)
      .then((res) => res.json())
      .then((data) => setSessions(data.data))
  }, [])

  useEffect(() => {
    if (!sessionId) return
    setClassId("")
    setClassName("")
    setStudents([])
    fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/api/v1/session/${sessionId}/classes`,
    )
      .then((res) => res.json())
      .then((data) => setClasses(data.data))
  }, [sessionId])

  useEffect(() => {
    setStudents([])
  }, [classId, year])

  const fetchReport = async () => {
    if (!classId || !sessionId) return
    setLoading(true)
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/api/v1/studentreport/class-warry?classId=${classId}&sessionId=${sessionId}&year=${year}`,
    )
    const data = await res.json()
    setStudents(data.data || [])
    setLoading(false)
  }

  // ---------------- PDF Export ----------------
  const downloadPDF = async () => {
    if (!students.length) return alert("No data to export")

    const pdfMakeModule = await import("pdfmake/build/pdfmake")
    const pdfMake = pdfMakeModule.default

    pdfMake.vfs = { "SolaimanLipi.ttf": SolaimanLipiBase64 }
    pdfMake.fonts = {
      SolaimanLipi: {
        normal: "SolaimanLipi.ttf",
        bold: "SolaimanLipi.ttf",
        italics: "SolaimanLipi.ttf",
        bolditalics: "SolaimanLipi.ttf",
      },
    }

    const toBn = (num: number) => Number(num || 0).toLocaleString("bn-BD")

    const buildTable = (halfMonths: string[], label: string) => {
      const headerRow = [
        { text: "#", style: "tableHeader", alignment: "center" },
        { text: "ছাত্র", style: "tableHeader" },
        { text: "মোবা:", style: "tableHeader", alignment: "center" },
        ...halfMonths.map((m) => ({
          text: m.slice(0, 3),
          style: "tableHeader",
          alignment: "center",
        })),
        { text: "মোট পরিশোধ", style: "tableHeader", alignment: "center" },
        { text: "মোট বাকি", style: "tableHeader", alignment: "center" },
      ]

      const bodyRows = students.map((student, index) => {
        const map: any = {}
        student.payments.forEach((p: any) => (map[p.month] = p))

        const totalPaid = student.payments.reduce(
          (sum: any, p: any) => sum + p.amount,
          0,
        )
        const totalDue = student.payments.reduce(
          (sum: any, p: any) => sum + (p.due || 0),
          0,
        )

        const monthCells = halfMonths.map((m) => {
          const pay = map[m]
          if (!pay)
            return {
              text: "—",
              alignment: "center",
              color: "#aaa",
              fontSize: 8,
            }

          if (pay.status === "PAID") {
            return {
              stack: [
                {
                  text: `✓ ${toBn(pay.amount)}`,
                  fontSize: 9,
                  bold: true,
                },
                ...(pay.paidItems || []).map((d: any) => ({
                  text: `${d.category}: ${toBn(d.amount)}`,
                  color: "#1a6e2e",
                  fontSize: 7,
                })),
              ],
            }
          }

          if (pay.status === "PARTIAL") {
            return {
              stack: [
                ...(pay.paidItems || []).map((d: any) => ({
                  text: `✓ ${d.category}: ${toBn(d.amount)}`,
                  fontSize: 7,
                })),
                { text: "————", color: "#ccc", fontSize: 6 },
                ...(pay.dueItems || []).map((d: any) => ({
                  text: `বাকি ${d.category}: ${toBn(d.due)}`,
                  color: "#c0392b",
                  fontSize: 7,
                })),
              ],
            }
          }

          return {
            stack: [
              { text: "বাকি", color: "#c0392b", fontSize: 9, bold: true },
              ...(pay.dueItems || []).map((d: any) => ({
                text: `${d.category}: ${toBn(d.due)}`,
                color: "#c0392b",
                fontSize: 7,
              })),
            ],
          }
        })

        return [
          { text: String(index + 1), alignment: "center", fontSize: 9 },
          { text: student.name, fontSize: 9, bold: true },
          { text: student.mobile, alignment: "center", fontSize: 8 },
          ...monthCells,
          {
            text: toBn(totalPaid),
            alignment: "center",
            color: "#1a6e2e",
            bold: true,
            fontSize: 9,
          },
          {
            text: totalDue > 0 ? toBn(totalDue) : "০",
            alignment: "center",
            color: totalDue > 0 ? "#c0392b" : "#aaa",
            bold: true,
            fontSize: 9,
          },
        ]
      })

      return [
        {
          text: `ইসলামী দাওয়াহ্ ইনস্টিটিউট, তুষভান্ডার।`,
          style: "title",
          alignment: "center",
          margin: [0, 0, 0, 2],
        },
        {
          text: `সেশন: ${sessionName} | শ্রেণি: ${className} | সাল: ${year} | ${label}`,
          style: "subTitle",
          alignment: "center",
          margin: [0, 0, 0, 6],
        },
        {
          table: {
            headerRows: 1,
            widths: [
              "auto",
              "*",
              "auto",
              ...Array(6).fill("*"),
              "auto",
              "auto",
            ],
            body: [headerRow, ...bodyRows],
          },
          layout: {
            hLineWidth: () => 0.5,
            vLineWidth: () => 0.5,
            hLineColor: () => "#aaa",
            vLineColor: () => "#aaa",
            paddingLeft: () => 4,
            paddingRight: () => 4,
            paddingTop: () => 4,
            paddingBottom: () => 4,
          },
        },
      ]
    }

    const doc: any = {
      pageSize: "A4",
      pageMargins: [12, 12, 12, 12],
      pageOrientation: "landscape",
      content: [
        ...buildTable(
          visibleMonths,
          monthRange === "first" ? "জানুয়ারি — জুন" : "জুলাই — ডিসেম্বর",
        ),
      ],
      defaultStyle: { font: "SolaimanLipi", fontSize: 9 },
      styles: {
        title: { fontSize: 18, bold: true },
        subTitle: { fontSize: 10 },
        tableHeader: {
          fontSize: 9,
          bold: true,
          fillColor: "#d9d9d9",
          alignment: "center",
        },
      },
    }

    pdfMake.createPdf(doc).open()
  }

  // ---------------- Excel Export ----------------
  const downloadExcel = () => {
    if (!students.length) return alert("No data to export")

    const data = students.map((student) => {
      const row: any = { Student: student.name, Code: student.code }
      const map: any = {}
      student.payments.forEach((p: any) => (map[p.month] = p))
      visibleMonths.forEach((m) => {
        row[m.slice(0, 3)] = map[m]?.amount || "-"
      })
      const totalPaid = student.payments.reduce(
        (sum: any, p: any) => sum + p.amount,
        0,
      )
      const totalDue = student.payments.reduce(
        (sum: any, p: any) => sum + (p.due || 0),
        0,
      )
      row["Total Paid"] = totalPaid
      row["Total Due"] = totalDue
      return row
    })

    const label = monthRange === "first" ? "Jan-Jun" : "Jul-Dec"
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Ledger")
    XLSX.writeFile(wb, `Class_Ledger_${className}_${year}_${label}.xlsx`)
  }

  // ---------------- Month Cell ----------------
  const renderMonthCell = (pay: any, m: string) => {
    if (!pay)
      return (
        <td key={m} className="border p-2 text-gray-300 text-center">
          —
        </td>
      )

    if (pay.status === "PAID")
      return (
        <td key={m} className="border p-1 text-center align-top">
          <span className="text-xs bg-green-100 text-green-800 px-1.5 py-0.5 rounded font-semibold">
            ✓ {pay.amount}
          </span>
          {pay.paidItems?.length > 0 && (
            <div className="text-xs text-green-600 text-left space-y-0.5 mt-1">
              {pay.paidItems.map((d: any) => (
                <div key={d.category}>
                  {d.category}: {d.amount}
                </div>
              ))}
            </div>
          )}
        </td>
      )

    if (pay.status === "PARTIAL")
      return (
        <td key={m} className="border p-1 text-center align-top">
          {pay.paidItems?.length > 0 && (
            <div className="text-xs text-green-600 text-left space-y-0.5">
              {pay.paidItems.map((d: any) => (
                <div key={d.category}>
                  ✓ {d.category}: {d.amount}
                </div>
              ))}
            </div>
          )}
          {pay.dueItems?.length > 0 && (
            <>
              <hr className="my-1 border-gray-200" />
              <div className="text-xs text-red-500 text-left space-y-0.5">
                {pay.dueItems.map((d: any) => (
                  <div key={d.category}>
                    বাকি- {d.category}: {d.due}
                  </div>
                ))}
              </div>
            </>
          )}
        </td>
      )

    return (
      <td key={m} className="border p-1 text-center align-top">
        <span className="text-xs bg-red-100 text-red-800 px-1.5 py-0.5 rounded">
          বাকি-
        </span>
        {pay.dueItems?.length > 0 && (
          <div className="text-xs text-red-500 mt-1 text-left space-y-0.5">
            {pay.dueItems.map((d: any) => (
              <div key={d.category}>
                {d.category}: {d.due}
              </div>
            ))}
          </div>
        )}
      </td>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">📊 Class Payment Ledger</h1>

      {/* Filters */}
      <div className="grid lg:grid-cols-4 grid-cols-1 gap-4 mb-6">
        <select
          className="border p-2 rounded"
          value={sessionId}
          onChange={(e) => {
            const selected = sessions.find((s) => s.id === e.target.value)
            setSessionId(e.target.value)
            setSessionName(selected ? selected.name : "")
          }}
        >
          <option value="">Select Session</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          className="border p-2 rounded"
          value={classId}
          onChange={(e) => {
            const selected = classes.find((c) => c.id === e.target.value)
            setClassId(e.target.value)
            setClassName(selected ? selected.name : "")
          }}
        >
          <option value="">Select Class</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="border p-2 rounded"
          value={year}
          onChange={(e) => setYear(e.target.value)}
        >
          {Array.from({ length: 10 }).map((_, i) => {
            const y = 2025 + i
            return (
              <option key={y} value={y}>
                {y}
              </option>
            )
          })}
        </select>

        <button
          onClick={fetchReport}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          দেখুন
        </button>
      </div>

      {/* Export Buttons */}
      <div className="flex gap-3 mb-5">
        <button
          onClick={downloadPDF}
          className="bg-red-600 text-white px-4 py-2 rounded text-sm"
        >
          Download PDF
        </button>
        <button
          onClick={downloadExcel}
          className="bg-green-600 text-white px-4 py-2 rounded text-sm"
        >
          Download Excel
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <p>Loading...</p>
      ) : students.length === 0 ? (
        <p className="text-gray-400 text-sm mt-4">
          কোনো ডেটা নেই। Session, Class ও Year সিলেক্ট করে "দেখুন" চাপুন।
        </p>
      ) : (
        <>
          {/* Month Range Toggle */}
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setMonthRange("first")}
              className={`px-4 py-1.5 rounded text-sm border ${
                monthRange === "first"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-gray-300 text-gray-600"
              }`}
            >
              জানুয়ারি — জুন
            </button>
            <button
              onClick={() => setMonthRange("second")}
              className={`px-4 py-1.5 rounded text-sm border ${
                monthRange === "second"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-gray-300 text-gray-600"
              }`}
            >
              জুলাই — ডিসেম্বর
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-2">#</th>
                  <th className="border p-2">Student</th>
                  <th className="border p-2">Code</th>
                  <th className="border p-2">Mobile</th>
                  {visibleMonths.map((m) => (
                    <th key={m} className="border p-2">
                      {m.slice(0, 3)}
                    </th>
                  ))}
                  <th className="border p-2">Total Paid</th>
                  <th className="border p-2">Total Due</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => {
                  const map: any = {}
                  student.payments.forEach((p: any) => (map[p.month] = p))
                  const totalPaid = student.payments.reduce(
                    (sum: any, p: any) => sum + p.amount,
                    0,
                  )
                  const totalDue = student.payments.reduce(
                    (sum: any, p: any) => sum + (p.due || 0),
                    0,
                  )
                  return (
                    <tr key={student.studentId} className="hover:bg-gray-50">
                      <td className="border p-2 text-center text-gray-500">
                        {index + 1}
                      </td>
                      <td className="border p-2 font-medium">{student.name}</td>
                      <td className="border p-2">{student.code}</td>
                      <td className="border p-2">{student.mobile}</td>
                      {visibleMonths.map((m) => renderMonthCell(map[m], m))}
                      <td className="border p-2 font-semibold text-center">
                        {totalPaid}
                      </td>
                      <td
                        className={`border p-2 font-semibold text-center ${totalDue > 0 ? "text-red-500" : "text-gray-400"}`}
                      >
                        {totalDue > 0 ? totalDue : "০"}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

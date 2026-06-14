"use client"

import React, { useState, useEffect } from "react"
import Sidebar from "@/components/dashboard/SideBar"
import { useSelector, useDispatch } from "react-redux"
import { selectCurrentUser } from "@/Redux/Features/Auth/authSlice"
import { logout } from "@/Redux/Features/Auth/authSlice"
import { useRouter } from "next/navigation"
import { Menu } from "lucide-react"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const dispatch = useDispatch()
  const router = useRouter()

  const currentUser = useSelector(selectCurrentUser)

  const role =
    (currentUser?.role?.toUpperCase() as "ADMIN" | "TEACHER" | "STUDENT") ||
    "STUDENT"

  const handleLogout = () => {
    dispatch(logout())
    router.push("/login")
  }

  const roleLabel: Record<string, string> = {
    ADMIN: "অ্যাডমিন",
    SUPER_ADMIN: "সুপার অ্যাডমিন",
    TEACHER: "শিক্ষক",
    STUDENT: "শিক্ষার্থী",
    ACCOUNTANT: "হিসাবরক্ষক",
    DONOR: "দাতা",
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* ✅ Desktop sidebar — শুধু md+ এ দেখাবে */}
      <div className="hidden md:block shrink-0">
        <Sidebar open={open} setOpen={setOpen} userRole={role} />
      </div>

      {/* ✅ Mobile drawer — শুধু mobile এ */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-20 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed left-0 top-0 h-full z-30 md:hidden">
            <Sidebar
              open={true}
              setOpen={() => {}}
              userRole={role}
              onClose={() => setMobileOpen(false)}
            />
          </div>
        </>
      )}

      {/* Right side */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b shadow-sm px-4 py-3 flex items-center gap-3">
          {/* Mobile: hamburger only */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>

          {/* Desktop: title */}
          <h1 className="hidden md:block text-base font-semibold text-gray-700 dark:text-gray-200 bangla">
            ড্যাশবোর্ড
          </h1>

          {/* Right: user info + logout */}
          <div className="flex items-center gap-3 ml-auto">
            <div className="text-right bangla">
              <p className=" leading-tight">
                {currentUser?.name ||
                  currentUser?.username ||
                  "অজানা ব্যবহারকারী"}
              </p>
              <p className="text-sm ">{roleLabel[role] || role}</p>
            </div>

            <button
              onClick={handleLogout}
              className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg transition bangla cursor-pointer"
            >
              লগআউট
            </button>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}

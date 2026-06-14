"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCurrentToken } from "@/Redux/Features/Auth/authSlice";
import { useSelector } from "react-redux";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import toast from "react-hot-toast";
import api from "@/lib/axios";

interface IAddress {
  division?: string;
  district?: string;
  thana?: string;
  village?: string;
  postOffice?: string;
}

interface ITeacher {
  id: string;
  code?: string;
  name: string;
  designation?: string;
  joinDate?: string;
  mobile1?: string;
  basicSalary?: number | null;
  jimmadarClass?: string;
  status: string;
  presentAddress?: IAddress;
  permanentAddress?: IAddress;
}

const AllTeachers = forwardRef((props, ref) => {
  const token = useSelector(useCurrentToken);

  const [teachers, setTeachers] = useState<ITeacher[]>([]);
  const [filtered, setFiltered] = useState<ITeacher[]>([]);
  const [loading, setLoading] = useState(false);
  console.log(teachers);
  const [searchName, setSearchName] = useState("");
  const [searchCode, setSearchCode] = useState("");
  const [searchMobile, setSearchMobile] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);

  // ✅ FETCH (token safe)
  const fetchTeachers = async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await api.get(
        `${process.env.NEXT_PUBLIC_BASE_API}/api/v1/teacher?page=${page}&limit=${limit}`,
      );

      const list = res.data?.data || [];

      setTeachers(list);
      setFiltered(list);
      setTotalPages(Math.ceil(list.length / limit));
      setPage(1);
    } catch (err) {
      toast.error("লোড হয়নি");
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({ reload: fetchTeachers }));

  useEffect(() => {
    if (token) fetchTeachers();
  }, [token]);

  // ✅ FILTER FIXED
  useEffect(() => {
    const result = teachers.filter((t) => {
      const matchName = searchName
        ? t.name?.toLowerCase().includes(searchName.toLowerCase())
        : true;

      const matchCode = searchCode
        ? t.code?.toLowerCase().includes(searchCode.toLowerCase())
        : true;

      const matchMobile = searchMobile
        ? t.mobile1?.includes(searchMobile)
        : true;

      const matchStatus =
        statusFilter !== "all" ? t.status === statusFilter : true;

      return matchName && matchCode && matchMobile && matchStatus;
    });

    setFiltered(result);
    setTotalPages(Math.ceil(result.length / limit));
    setPage(1);
  }, [searchName, searchCode, searchMobile, statusFilter, teachers]);

  const paginated = filtered.slice((page - 1) * limit, page * limit);

  const formatDate = (iso?: string) =>
    iso ? new Date(iso).toLocaleDateString("en-GB") : "-";

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 space-y-6">
      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">সকল শিক্ষক</h2>
        <p className="text-sm text-gray-400">শিক্ষকদের তালিকা</p>
      </div>

      {/* FILTER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-xl shadow border">
        <Input
          placeholder="নাম..."
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />
        <Input
          placeholder="কোড..."
          value={searchCode}
          onChange={(e) => setSearchCode(e.target.value)}
        />
        <Input
          placeholder="মোবাইল..."
          value={searchMobile}
          onChange={(e) => setSearchMobile(e.target.value)}
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue placeholder="স্ট্যাটাস" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">সব</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* TABLE */}
      <div className="bg-white border rounded-xl shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                {[
                  "কোড",
                  "নাম",
                  "পদবি",
                  "যোগদান",
                  "মোবাইল",
                  "বেতন",
                  "শ্রেণি",
                  "Status",
                ].map((h) => (
                  <th key={h} className="px-4 py-3 text-left border-b">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-gray-400">
                    ⏳ লোড হচ্ছে...
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-gray-400">
                    ❌ কোনো ডেটা পাওয়া যায়নি
                  </td>
                </tr>
              ) : (
                paginated.map((t) => (
                  <tr key={t.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{t.code || "-"}</td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{t.name}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3">{t.designation || "-"}</td>
                    <td className="px-4 py-3">{formatDate(t.joinDate)}</td>
                    <td className="px-4 py-3">{t.mobile1 || "-"}</td>
                    <td className="px-4 py-3">
                      {t.basicSalary
                        ? `৳${t.basicSalary.toLocaleString()}`
                        : "-"}
                    </td>
                    <td className="px-4 py-3">{t.jimmadarClass || "-"}</td>

                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          t.status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PAGINATION */}
      <div className="flex justify-center items-center gap-4">
        <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Prev
        </Button>
        <span className="text-sm">
          {page} / {totalPages || 1}
        </span>
        <Button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
});

AllTeachers.displayName = "AllTeachers";
export default AllTeachers;

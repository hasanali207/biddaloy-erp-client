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
import { CalendarIcon } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const API_BASE = process.env.NEXT_PUBLIC_BASE_API!;

export default function ExamNamePage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSession, setSelectedSession] = useState<any>(null);

  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    examName: "",
    sessionId: "",
    classId: "",
    examType: "",
    startDate: "",
    endDate: "",
    publishDate: "",
    status: "DRAFT",
  });

  // --------------------
  // Fetch Sessions
  // --------------------
  useEffect(() => {
    async function fetchSessions() {
      try {
        const res = await fetch(`${API_BASE}/api/v1/session`);
        const data = await res.json();

        if (data.success) {
          setSessions(data.data);
        }
      } catch (err) {
        console.error("Session fetch error:", err);
      }
    }

    fetchSessions();
  }, []);

  // --------------------
  // Fetch Classes by Session
  // --------------------
  useEffect(() => {
    if (!selectedSession?.id) return;

    async function fetchClasses() {
      try {
        const res = await fetch(
          `${API_BASE}/api/v1/session/${selectedSession.id}/classes`,
        );
        const data = await res.json();

        if (data.success) {
          setClasses(data.data);
          setForm((prev) => ({
            ...prev,
            sessionId: selectedSession.id,
            classId: "",
          }));
        } else {
          setClasses([]);
        }
      } catch (err) {
        console.error("Class fetch error:", err);
        setClasses([]);
      }
    }

    fetchClasses();
  }, [selectedSession]);

  // --------------------
  // Submit
  // --------------------
  const handleSubmit = async () => {
    if (!form.examName || !form.sessionId || !form.classId) {
      return toast.error("সব তথ্য পূরণ করুন!");
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/exam`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("পরীক্ষাটি সফলভাবে তৈরি হয়েছে!");
        setForm({
          examName: "",
          sessionId: "",
          classId: "",
          examType: "",
          startDate: "",
          endDate: "",
          publishDate: "",
          status: "DRAFT",
        });
        setClasses([]);
        setSelectedSession(null);
      } else {
        toast.error(data.message || "তৈরি ব্যর্থ হয়েছে!");
      }
    } catch (err) {
      console.error("Exam create error:", err);
      toast.error("তৈরি ব্যর্থ হয়েছে!");
    } finally {
      setLoading(false);
    }
  };

  // --------------------
  // UI
  // --------------------
  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6 text-bangla bangla">
      <h1 className="text-2xl font-semibold text-center text-green-800">
        🧾 পরীক্ষা তৈরি করুন
      </h1>

      <div className="border rounded-xl p-6 bg-slate-50 shadow-md space-y-4">
        {/* Exam Name */}
        <div>
          <label className="font-medium text-green-700">পরীক্ষার নাম</label>
          <Input
            placeholder="যেমন: ১ম সাময়িক পরীক্ষা"
            value={form.examName}
            onChange={(e) => setForm({ ...form, examName: e.target.value })}
          />
        </div>

        {/* Session */}
        <div>
          <label className="font-medium text-green-700">সেশন</label>
          <Select
            value={selectedSession?.id || ""}
            onValueChange={(id) =>
              setSelectedSession(sessions.find((s) => s.id === id) || null)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="সেশন নির্বাচন করুন" />
            </SelectTrigger>
            <SelectContent>
              {sessions.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Class */}
        <div>
          <label className="font-medium text-green-700">ক্লাস</label>
          <Select
            value={form.classId}
            onValueChange={(v) => setForm({ ...form, classId: v })}
            disabled={classes.length === 0}
          >
            <SelectTrigger>
              <SelectValue placeholder="ক্লাস নির্বাচন করুন" />
            </SelectTrigger>
            <SelectContent>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Exam Type */}
        <div>
          <label className="font-medium text-green-700">পরীক্ষার ধরন</label>
          <Select
            value={form.examType}
            onValueChange={(v) => setForm({ ...form, examType: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Exam Type নির্বাচন করুন" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NURANI">নূরানি</SelectItem>
              <SelectItem value="ABASHIK">আবাসিক</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Dates */}
        <div className="grid lg:grid-cols-3 gap-4">
          {[
            ["startDate", "শুরুর তারিখ"],
            ["endDate", "শেষ তারিখ"],
            ["publishDate", "প্রকাশের তারিখ"],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="font-medium text-green-700">{label}</label>
              <div className="relative">
                <Input
                  type="date"
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
                <CalendarIcon className="absolute right-2 top-2.5 text-gray-500" />
              </div>
            </div>
          ))}
        </div>

        {/* Status */}
        <div>
          <label className="font-medium text-green-700">স্ট্যাটাস</label>
          <Select
            value={form.status}
            onValueChange={(v) => setForm({ ...form, status: v })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DRAFT">Draft</SelectItem>
              <SelectItem value="PUBLISHED">Published</SelectItem>
              <SelectItem value="ARCHIVED">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Submit */}
        <div className="pt-4 flex justify-end">
          <Button
            className="bg-green-700 hover:bg-green-800"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Saving..." : "সংরক্ষণ করুন"}
          </Button>
        </div>
      </div>
    </div>
  );
}

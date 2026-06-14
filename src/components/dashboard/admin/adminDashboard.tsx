"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";


interface SessionType {
  id: string;
  name: string;
}

interface StudentType {
  id: string;
  name: string;
  email: string;
}

interface TeacherType {
  id: string;
  name: string;
  email: string;
}

const AdminDashboard = () => {
  const [sessions, setSessions] = useState<SessionType[]>([]);
  const [students, setStudents] = useState(0);
  const [teachers, setTeachers] = useState<TeacherType[]>([]);

  const [loading, setLoading] = useState(false);

  /* ------------------ FETCH DATA ------------------ */
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // BOOKINGS

        // SESSIONS
        const sessionRes = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_API}/api/v1/session`,
        );
        const sessionData = await sessionRes.json();
        setSessions(sessionData.data || []);

        // STUDENTS
        const studentRes = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_API}/api/v1/student`,
        );
        const studentData = await studentRes.json();
        setStudents(studentData.meta?.total || 0);

        // TEACHERS
        const teacherRes = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_API}/api/v1/teacher`,
        );
        const teacherData = await teacherRes.json();
        setTeachers(teacherData.data || []);
      } catch (error) {
        console.error("❌ Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  /* ------------------ CALCULATIONS ------------------ */

  const infoCards = [
    { label: "শিক্ষার্থী সংখ্যা", value: students, icon: "👨‍🎓" },
    { label: "শিক্ষক সংখ্যা", value: teachers.length, icon: "👩‍🏫" },
    { label: "Session সংখ্যা", value: sessions.length, icon: "📚" },
  ];

  return (
    <div className="p-6 bg-gradient-to-br from-indigo-50 to-white overflow-y-auto min-h-screen space-y-3">
      {/* INFO CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {infoCards.map((card, idx) => (
          <Card key={idx} className="shadow-md bg-white border-blue-100">
            <CardContent className="p-4 space-y-2">
              <div className="text-gray-500 text-sm">{card.label}</div>
              <div className="text-2xl font-semibold text-blue-600 flex items-center gap-2">
                {card.icon} {card.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* BOOKINGS TABLE */}
      <section className="bg-white rounded-xl shadow p-6 border border-indigo-100 mt-4">
        <h2 className="text-lg font-semibold text-indigo-700 mb-4">
          🧾 নতুন পেমেন্ট
        </h2>

        <p className="text-center text-gray-500 py-4">No Payments Found</p>
      </section>
    </div>
  );
};

export default AdminDashboard;

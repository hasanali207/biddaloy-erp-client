"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { Copy, ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
/* ================= TYPES ================= */

type AddressType = {
  division: string;
  district: string;
  thana: string;
  postOffice: string;
  village: string;
};

type TeacherFormType = {
  username: string;
  password: string;

  code: string;
  name: string;
  designation: string;
  qualification: string;
  jimmadarClass: string;

  joinDate: string;
  dateOfBirth: string;

  fatherName: string;
  motherName: string;
  NIDNO: string;

  email: string;
  mobile1: string;
  mobile2: string;
  basicSalary?: number;

  presentAddress: AddressType;
  permanentAddress: AddressType;
};

type AddressFieldProps = {
  base: keyof TeacherFormType;
  form: TeacherFormType;
  handleChange: (path: string, value: string) => void;
};

const AddressFields = ({ base, form, handleChange }: AddressFieldProps) => {
  const [divisions, setDivisions] = useState<{ id: string; bn_name: string }[]>(
    [],
  );
  const [districts, setDistricts] = useState<{ id: string; bn_name: string }[]>(
    [],
  );
  const [thanas, setThanas] = useState<{ id: string; bn_name: string }[]>([]);

  const addressObj = form[base] as any; // type casting

  /* ================= FETCH DIVISIONS ================= */
  useEffect(() => {
    fetch("/api/divisions")
      .then((res) => res.json())
      .then((res) => res.success && setDivisions(res.data))
      .catch(console.error);
  }, []);

  /* ================= FETCH DISTRICTS ================= */
  useEffect(() => {
    if (!addressObj.divisionId) return;
    fetch(`/api/geo/districts/${addressObj.divisionId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setDistricts(res.data);
        setThanas([]);
        handleChange(`${base}.districtId`, "");
        handleChange(`${base}.district`, "");
        handleChange(`${base}.thanaId`, "");
        handleChange(`${base}.thana`, "");
      })
      .catch(console.error);
  }, [addressObj.divisionId]);

  /* ================= FETCH THANAS ================= */
  useEffect(() => {
    if (!addressObj.districtId) return;
    fetch(`/api/geo/upazilas/${addressObj.districtId}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setThanas(res.data);
        handleChange(`${base}.thanaId`, "");
        handleChange(`${base}.thana`, "");
      })
      .catch(console.error);
  }, [addressObj.districtId]);

  const fieldClass = "w-full border rounded px-3 py-2 text-lg";

  return (
    <div className="mt-2 grid grid-cols-1 gap-4 bangla">
      {/* ================= DIVISION ================= */}
      <div className="flex flex-col">
        <label className="mb-1">
          বিভাগ <span className="text-red-500">*</span>
        </label>
        <Select
          value={addressObj.divisionId}
          onValueChange={(id) => {
            const name = divisions.find((d) => d.id === id)?.bn_name || "";
            handleChange(`${base}.divisionId`, id);
            handleChange(`${base}.division`, name);
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="বিভাগ নির্বাচন করুন" />
          </SelectTrigger>
          <SelectContent className="w-full">
            {divisions.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.bn_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ================= DISTRICT ================= */}
      <div className="flex flex-col bangla">
        <label className="mb-1">
          জেলা <span className="text-red-500">*</span>
        </label>
        <Select
          value={addressObj.districtId}
          onValueChange={(id) => {
            const name = districts.find((d) => d.id === id)?.bn_name || "";
            handleChange(`${base}.districtId`, id);
            handleChange(`${base}.district`, name);
          }}
          disabled={!districts.length}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="জেলা নির্বাচন করুন" />
          </SelectTrigger>
          <SelectContent className="w-full">
            {districts.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.bn_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ================= THANA ================= */}
      <div className="flex flex-col bangla">
        <label className="mb-1">
          থানা/উপজেলা <span className="text-red-500">*</span>
        </label>
        <Select
          value={addressObj.thanaId}
          onValueChange={(id) => {
            const name = thanas.find((t) => t.id === id)?.bn_name || "";
            handleChange(`${base}.thanaId`, id);
            handleChange(`${base}.thana`, name);
          }}
          disabled={!thanas.length}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="থানা/উপজেলা নির্বাচন করুন" />
          </SelectTrigger>
          <SelectContent className="w-full text-lg">
            {thanas.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.bn_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ================= POST OFFICE ================= */}
      <div className="flex flex-col bangla">
        <label className="mb-1">
          পোস্ট অফিস <span className="text-red-500">*</span>
        </label>
        <Input
          className={fieldClass}
          value={addressObj.postOffice}
          onChange={(e) => handleChange(`${base}.postOffice`, e.target.value)}
        />
      </div>

      {/* ================= VILLAGE ================= */}
      <div className="flex flex-col bangla">
        <label className="mb-1">
          গ্রাম/মহল্লা <span className="text-red-500">*</span>
        </label>
        <Input
          className={fieldClass}
          value={addressObj.village}
          onChange={(e) => handleChange(`${base}.village`, e.target.value)}
        />
      </div>
    </div>
  );
};

/* ================= MAIN COMPONENT ================= */

export default function TeacherForm() {
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("ছবি যুক্ত করুন");

  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const [form, setForm] = useState<TeacherFormType>({
    username: "",
    password: "",

    code: "",
    name: "",
    designation: "",
    qualification: "",
    jimmadarClass: "",

    joinDate: "",
    dateOfBirth: "",

    fatherName: "",
    motherName: "",
    NIDNO: "",

    email: "",
    mobile1: "",
    mobile2: "",
    basicSalary: 0 as number,
    presentAddress: {
      division: "",
      district: "",
      thana: "",
      postOffice: "",
      village: "",
    },
    permanentAddress: {
      division: "",
      district: "",
      thana: "",
      postOffice: "",
      village: "",
    },
  });

  /* ================= HELPERS ================= */

  const handleChange = (path: string, value: any) => {
    if (path.includes(".")) {
      const [parent, key] = path.split(".");
      setForm((prev) => ({
        ...prev,
        [parent]: { ...(prev as any)[parent], [key]: value },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [path]: value,
      }));
    }
  };

  const copyPresentToPermanent = () =>
    setForm((prev) => ({
      ...prev,
      permanentAddress: { ...prev.presentAddress },
    }));

  /* ================= SUBMIT ================= */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.username || !form.password || !form.name || !form.code) {
      toast.error("ইউজারনেম, পাসওয়ার্ড, নাম ও কোড আবশ্যক");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      const fileInput = document.getElementById(
        "profilePicture",
      ) as HTMLInputElement;

      if (fileInput?.files?.[0]) {
        formData.append("file", fileInput.files[0]);
      }

      formData.append(
        "data",
        JSON.stringify({
          username: form.username,
          password: form.password,
          teacher: {
            ...form,
            presentAddress: {
              ...form.presentAddress,
              type: "PRESENT",
            },
            permanentAddress: {
              ...form.permanentAddress,
              type: "PERMANENT",
            },
          },
        }),
      );

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API}/api/v1/teacher`,
        {
          method: "POST",
          body: formData,
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message || "সার্ভার ত্রুটি");
        return;
      }

      toast.success("🎉 শিক্ষক সফলভাবে যুক্ত হয়েছে");

      setForm({
        username: "",
        password: "",
        code: "",
        name: "",
        designation: "",
        qualification: "",
        jimmadarClass: "",
        joinDate: "",
        dateOfBirth: "",
        fatherName: "",
        motherName: "",
        NIDNO: "",
        email: "",
        mobile1: "",
        mobile2: "",
        basicSalary: 0,
        presentAddress: {
          division: "",
          district: "",
          thana: "",
          postOffice: "",
          village: "",
        },
        permanentAddress: {
          division: "",
          district: "",
          thana: "",
          postOffice: "",
          village: "",
        },
      });

      setFileName("ছবি যুক্ত করুন");
      setPreview(null);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6"
    >
      <Card className="max-w-7xl mx-auto">
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6 bangla">
            <div>
              <h1 className="text-3xl font-bold">শিক্ষক নিবন্ধন</h1>
              <p className="text-muted-foreground mt-1">
                নতুন শিক্ষক নিবন্ধনের জন্য নিচের তথ্যগুলো পূরণ করুন
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Personal Information */}
              <Card>
                <CardHeader>
                  <CardTitle>ব্যক্তিগত তথ্য</CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField
                      label="নাম"
                      value={form.name}
                      onChange={(v) => handleChange("name", v)}
                    />

                    <InputField
                      label="পিতার নাম"
                      value={form.fatherName}
                      onChange={(v) => handleChange("fatherName", v)}
                    />

                    <InputField
                      label="মাতার নাম"
                      value={form.motherName}
                      onChange={(v) => handleChange("motherName", v)}
                    />

                    <InputField
                      label="জন্ম তারিখ"
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(v) => handleChange("dateOfBirth", v)}
                    />

                    <InputField
                      label="NID"
                      value={form.NIDNO}
                      onChange={(v) => handleChange("NIDNO", v)}
                    />

                    <InputField
                      label="ইমেইল"
                      value={form.email}
                      onChange={(v) => handleChange("email", v)}
                    />

                    <InputField
                      label="মোবাইল ১"
                      value={form.mobile1}
                      onChange={(v) => handleChange("mobile1", v)}
                    />

                    <InputField
                      label="মোবাইল ২"
                      value={form.mobile2}
                      onChange={(v) => handleChange("mobile2", v)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Teacher Information */}
              <Card>
                <CardHeader>
                  <CardTitle>শিক্ষক সংক্রান্ত তথ্য</CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField
                      label="আইডি"
                      value={form.code}
                      onChange={(v) => handleChange("code", v)}
                    />

                    <InputField
                      label="ইউজারনেম"
                      value={form.username}
                      onChange={(v) => handleChange("username", v)}
                    />

                    <InputField
                      label="পাসওয়ার্ড"
                      type="password"
                      value={form.password}
                      onChange={(v) => handleChange("password", v)}
                    />

                    <InputField
                      label="পদবি"
                      value={form.designation}
                      onChange={(v) => handleChange("designation", v)}
                    />

                    <InputField
                      label="যোগ্যতা"
                      value={form.qualification}
                      onChange={(v) => handleChange("qualification", v)}
                    />

                    <InputField
                      label="দায়িত্বপ্রাপ্ত শ্রেণি"
                      value={form.jimmadarClass}
                      onChange={(v) => handleChange("jimmadarClass", v)}
                    />

                    <InputField
                      label="যোগদানের তারিখ"
                      type="date"
                      value={form.joinDate}
                      onChange={(v) => handleChange("joinDate", v)}
                    />

                    <NumberField
                      label="বেসিক স্যালারি"
                      value={form.basicSalary ?? 0}
                      onChange={(v) => handleChange("basicSalary", v)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
            {/* Address */}
            <Card>
              <CardHeader>
                <CardTitle>ঠিকানা</CardTitle>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold mb-4">বর্তমান ঠিকানা</h3>

                    <AddressFields
                      base="presentAddress"
                      form={form}
                      handleChange={handleChange}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">স্থায়ী ঠিকানা</h3>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={copyPresentToPermanent}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        বর্তমান ঠিকানা কপি করুন
                      </Button>
                    </div>

                    <AddressFields
                      base="permanentAddress"
                      form={form}
                      handleChange={handleChange}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upload */}
            <Card>
              <CardHeader>
                <CardTitle>প্রোফাইল ছবি</CardTitle>
              </CardHeader>

              <CardContent>
                <label
                  htmlFor="profilePicture"
                  className="border-2 border-dashed rounded-xl p-8 block cursor-pointer hover:bg-muted/50 transition"
                >
                  <div className="text-center">
                    {preview ? (
                      <img
                        src={preview}
                        alt="Preview"
                        className="w-32 h-32 rounded-full object-cover border mx-auto"
                      />
                    ) : (
                      <ImageIcon className="mx-auto mb-3 h-8 w-8" />
                    )}
                    c<p className="font-medium">ছবি নির্বাচন করুন</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      JPG, PNG
                    </p>
                    <p className="text-sm mt-3 truncate">{fileName}</p>
                  </div>

                  <input
                    id="profilePicture"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];

                      if (!file) return;

                      setFileName(file.name);
                      setPreview(URL.createObjectURL(file));
                    }}
                  />
                </label>
              </CardContent>
            </Card>

            {/* Submit */}
            <div className="sticky bottom-4 flex justify-end">
              <Button size="lg" disabled={loading} className="min-w-[220px]">
                {loading ? "সংরক্ষণ হচ্ছে..." : "শিক্ষক সংরক্ষণ করুন"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ================= SMALL INPUT ================= */

function InputField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  type?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col">
      <label className="mb-1">{label}</label>
      <Input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col">
      <label className="mb-1">{label}</label>

      <Input
        type="number"
        step="0.01"
        value={value === 0 ? "" : value}
        onChange={(e) => {
          const val = e.target.value;

          if (val === "") {
            onChange(0);
            return;
          }

          const num = Number(val);

          if (!isNaN(num)) {
            onChange(num);
          }
        }}
      />
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import SocialIcons from "./socialIcons";

const Footer = () => {
  return (
    <footer className="bg-blue-100 text-black dark:bg-gray-800 dark:text-white border-t border-blue-100 dark:border-blue-700 mx-auto bangla">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_1.4fr] gap-8 text-gray-600 dark:text-gray-400 text-lg">
        {/* Brand Info */}
        <div>
          <h3 className="text-lg font-semibold text-blue-700 dark:text-blue-300 mb-2">
            <Image
              src="https://i.ibb.co.com/BH57gGvq/dawah-logo.png"
              alt="Logo"
              width={120}
              height={120}
              className="object-cover" // full width, auto height
            />
          </h3>
          <p>
            “শিক্ষার্থীদের পরীক্ষিত শিক্ষকের সঙ্গে যুক্ত করে একাডেমিক সাফল্য
            অর্জনে সহায়তা করা।
          </p>
        </div>

        {/* Explore */}
        <div>
          <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-2 text-2xl">
            আরো দেখুন
          </h4>
          <ul className="space-y-1">
            <li>
              <Link
                href="/"
                className="hover:text-blue-600 dark:hover:text-blue-400"
              >
                হোম
              </Link>
            </li>
            <li>
              <Link
                href="/browse-tutors"
                className="hover:text-blue-600 dark:hover:text-blue-400"
              >
                সকল শিক্ষকগণ
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className="hover:text-blue-600 dark:hover:text-blue-400"
              >
                সম্পর্কে
              </Link>
            </li>
            <li>
              <Link
                href="/faq"
                className="hover:text-blue-600 dark:hover:text-blue-400"
              >
                প্রশ্ন/উত্তর
              </Link>
            </li>
          </ul>
        </div>

        {/* For Users */}
        <div>
          <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-2 text-2xl">
            ব্যবহারকারী
          </h4>
          <ul className="space-y-1">
            <li>
              <Link
                href="/login"
                className="hover:text-blue-600 dark:hover:text-blue-400"
              >
                লগইন
              </Link>
            </li>
            <li>
              <Link
                href="/register"
                className="hover:text-blue-600 dark:hover:text-blue-400"
              >
                রেজিষ্ট্রেশন
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/student"
                className="hover:text-blue-600 dark:hover:text-blue-400"
              >
                শিক্ষার্থী ড্যাশবোর্ড
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/tutor"
                className="hover:text-blue-600 dark:hover:text-blue-400"
              >
                শিক্ষক ড্যাশবোর্ড
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div className="flex space-y-2 flex-col">
          <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-2 text-2xl">
            যোগাযোগ
          </h4>
          <p>afzalhussain0778@gmail.com</p>
          <p>+880-1723-220778</p>
          <p>মাষ্টারপাড়া, তুষভান্ডার, কালীগঞ্জ, লালমনিরহাট</p>
          <SocialIcons />
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-blue-100 dark:border-blue-700 text-center text-xs py-4  dark:text-gray-300">
        © {new Date().getFullYear()} দাওয়াহ ইনস্টিটিউট. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;

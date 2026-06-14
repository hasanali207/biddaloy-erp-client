import {
  Banknote,
  BanknoteArrowDown,
  BanknoteArrowUp,
  BarChart3,
  BookOpen,
  BookText,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ChevronsLeft,
  ClipboardList,
  CreditCard,
  DollarSignIcon,
  FileBarChart,
  FileDown,
  FileIcon,
  FilePlus,
  FileText,
  GlobeIcon,
  GraduationCap,
  Home,
  IdCard,
  Image,
  KeySquareIcon,
  Library,
  List,
  ListMinus,
  ListPlus,
  LogOut,
  Megaphone,
  NotebookPen,
  NotebookPenIcon,
  PenLine,
  Settings,
  Stamp,
  UserCog,
  UserPlus,
  UserRoundSearch,
  Users,
  Wallet,
} from "lucide-react";
interface MenuItem {
  name: string; // Menu item এর নাম
  icon: any; // Icon component
  href?: string; // সাধারণ লিঙ্ক
  sub?: MenuItem[]; // Dropdown sub items
  protectedPath?: string; // Protected route এর path
}

export const menus: Record<string, MenuItem[]> = {
  admin: [
    { name: "Dashboard", icon: Home, href: "/admin" },
    {
      name: "Session",
      icon: CalendarClock,
      sub: [
        { name: "New Session", icon: CalendarDays, href: "/admin/session" },
        {
          name: "New Class",
          icon: CalendarDays,
          href: "/admin/addclass",
        },
        { name: "Subjects", icon: FileDown, href: "/admin/subjects" },
      ],
    },
    {
      name: "Students",
      icon: Users,
      sub: [
        {
          name: "New Student Entry",
          icon: UserPlus,
          href: "/admin/addstudent",
        },
        {
          name: "All Students",
          icon: UserRoundSearch,
          href: "/admin/student",
        },
        {
          name: "Class Ledger Report",
          icon: UserRoundSearch,
          href: "/admin/classledger",
        },
        {
          name: "Class Admission",
          icon: NotebookPen,
          href: "/admin/admission",
        },
        { name: "Data Download", icon: FileDown, href: "/admin/download" },
      ],
    },
    {
      name: "Exam",
      icon: BookOpen,
      sub: [
        { name: "Exam Name", href: "/admin/examname", icon: BookOpen },
        {
          name: "Exam Subjects",
          href: "/admin/examsubjects",
          icon: BookOpen,
        },
        {
          name: "Exam Student Registration",
          href: "/admin/examstudent",
          icon: BookOpen,
        },
        { name: "Admit Card", href: "/admin/admitcard", icon: BookOpen },
        {
          name: "Exam Seat Serial",
          href: "/admin/examsitserial",
          icon: BookOpen,
        },
      ],
    },
    {
      name: "Results",
      icon: BookOpen,
      sub: [
        {
          name: "Exam Marks Entry",
          href: "/admin/entryresult",
          icon: BookOpen,
        },
        { name: "Results", href: "/admin/result", icon: BookOpen },
        {
          name: "Results Report",
          href: "/admin/singleresult",
          icon: BookOpen,
        },
      ],
    },
    {
      name: "Teachers",
      icon: Users,
      sub: [
        {
          name: "New Teacher Entry",
          icon: UserPlus,
          href: "/admin/addteacher",
        },
        {
          name: "All Teachers",
          icon: UserRoundSearch,
          href: "/admin/teacher",
        },
        {
          name: "Responsibility Allocation",
          icon: UserRoundSearch,
          href: "/admin/teacher/responsibilty",
        },
        {
          name: "Daily Responsibility Entry",
          icon: UserRoundSearch,
          href: "/admin/teacher/dailytaskentry",
        },
        {
          name: "Daily Responsibility Report",
          icon: UserRoundSearch,
          href: "/admin/teacher/responsibilitydashboard",
        },
      ],
    },
    {
      name: "Website",
      icon: GlobeIcon,
      sub: [
        {
          name: "Add Banner",
          href: "/admin/website/banner",
          icon: Image,
        },
        {
          name: "Add Poster",
          href: "/admin/website/poster",
          icon: Image,
        },
        {
          name: "Add Notice",
          href: "/admin/website/notices",
          icon: Megaphone,
        },
        {
          name: "Add Study Material",
          href: "/admin/website/shits",
          icon: NotebookPenIcon,
        },
      ],
    },
    {
      name: "Documents/Formats",
      icon: FileIcon,
      sub: [
        {
          name: "শিট ফাইল কভার ",
          href: "/admin/shitfilecover",
          icon: NotebookPenIcon,
        },
      ],
    },
    { name: "All Users", icon: Settings, href: "/admin/users" },
    { name: "My Profile", icon: Settings, href: "/admin/profile" },
    {
      name: "Settings",
      icon: Settings,
      sub: [
        {
          name: "Change Password",
          icon: KeySquareIcon,
          href: "/password",
        },
      ],
    },
    { name: "Exit", icon: ChevronsLeft, href: "/" },
    { name: "Logout", icon: LogOut, href: "/logout" },
  ],

  accountant: [
    {
      name: "Students",
      icon: Users,
      sub: [
        {
          name: "New Student Admission",
          icon: UserPlus,
          href: "/accountant/addstudent",
        },
        {
          name: "Class Admission",
          icon: NotebookPen,
          href: "/accountant/studentadmission",
        },
        {
          name: "All Students",
          icon: FileDown,
          href: "/accountant/allstudents",
        },
        {
          name: "Data Download",
          icon: FileDown,
          href: "/accountant/downlaod",
        },
      ],
    },
    {
      name: "Student Payments",
      icon: DollarSignIcon,
      sub: [
        {
          name: "Fee Categories",
          href: "/accountant/payments/feecategory",
          icon: BookOpen,
        },
        {
          name: "Class-wise Fees",
          href: "/accountant/payments/classfees",
          icon: BookOpen,
        },
        {
          name: "Make Monthly Payment",
          href: "/accountant/payments/payment",
          icon: BookOpen,
        },
        {
          name: "Student-wise Fees",
          href: "/accountant/payments/studentfees",
          icon: BookOpen,
        },
        {
          name: "Added Extra Fee",
          href: "/accountant/payments/addextrafee",
          icon: FilePlus,
        },
        {
          name: "Student Fee Collect",
          icon: KeySquareIcon,
          href: "/accountant/accounts/payments/mutiplemonthcash",
        },
        {
          name: "All Invoices",
          icon: KeySquareIcon,
          href: "/accountant/accounts/transactioninvoice",
        },
        {
          name: "Payment Report",
          icon: KeySquareIcon,
          href: "/accountant/payments/paidpayments",
        },
        {
          name: "CLassWise Report",
          icon: KeySquareIcon,
          href: "/accountant/classledger",
        },
      ],
    },
    {
      name: "Accounting",
      icon: Wallet,
      sub: [
        {
          name: "Income Categories",
          href: "/accountant/accounts/income/accountcategory",
          icon: ListPlus,
        },
        {
          name: "Income Entries",
          href: "/accountant/accounts/income/accountentries",
          icon: BanknoteArrowUp,
        },
        {
          name: "Income & Expense Mapping",
          href: "/accountant/accounts/mapping",
          icon: BanknoteArrowUp,
        },
        {
          name: "Expense Categories",
          href: "/accountant/accounts/expense/accountcategory",
          icon: ListMinus,
        },
        {
          name: "Expense Entries",
          href: "/accountant/accounts/expense/accountentries",
          icon: BanknoteArrowDown,
        },
        {
          name: "Income & Expense Category Report",
          href: "/accountant/accounts/allocationreport",
          icon: Banknote,
        },
        {
          name: "Income & Expense Report",
          href: "/accountant/accounts/report",
          icon: Banknote,
        },
        {
          name: "Yearly Colsing Report",
          href: "/accountant/accounts/yearly",
          icon: Stamp,
        },
      ],
    },
    {
      name: "Donate",
      icon: Settings,
      sub: [
        {
          name: "Make Donor",
          icon: KeySquareIcon,
          href: "/accountant/donor/adddonor",
        },
        {
          name: "Add General Donation",
          icon: KeySquareIcon,
          href: "/accountant/donation",
        },
        {
          name: "General Donation Report",
          icon: KeySquareIcon,
          href: "/accountant/donation/report",
        },
        {
          name: "Monthly Donor Amount",
          icon: KeySquareIcon,
          href: "/accountant/donor/addamount",
        },
        {
          name: "Monthly Donation Collect",
          icon: KeySquareIcon,
          href: "/accountant/donor/receivedamount",
        },
      ],
    },
    {
      name: "Documents/Formats",
      icon: Settings,
      sub: [
        {
          name: "14 moth Sheet",
          icon: KeySquareIcon,
          href: "/accountant/betnsheet",
        },
        {
          name: "12 Month Sheet",
          icon: KeySquareIcon,
          href: "/accountant/nuranibetnsheet",
        },
      ],
    },
    {
      name: "Settings",
      icon: Settings,
      sub: [
        {
          name: "Change Password",
          icon: KeySquareIcon,
          href: "/password",
        },
      ],
    },
    { name: "Exit", icon: ChevronsLeft, href: "/" },
    { name: "Logout", icon: LogOut, href: "/logout" },
  ],

  teacher: [
    { name: "Dashboard", icon: Home, href: "/teacher" },
    {
      name: "Data Download",
      icon: BookOpen,
      href: "/teacher/download",
    },
    {
      name: "Class Ledger Report",
      icon: KeySquareIcon,
      href: "/teacher/classledger",
    },
    {
      name: "Settings",
      icon: Settings,
      sub: [
        {
          name: "Change Password",
          icon: KeySquareIcon,
          href: "/password",
        },
      ],
    },

    { name: "Exit", icon: ChevronsLeft, href: "/" },
    { name: "Logout", icon: LogOut, href: "/logout" },
  ],

  student: [
    { name: "Dashboard", icon: Home, href: "/studentdashboard" },
    { name: "Result", icon: BookOpen, href: "/studentdashboard/result" },
    {
      name: "Payment History",
      icon: Home,
      href: "/studentdashboard/mypayments",
    },
    { name: "My Profile", icon: Settings, href: "/studentdashboard/profile" },
    {
      name: "Settings",
      icon: Settings,
      sub: [
        {
          name: "Change Password",
          icon: KeySquareIcon,
          href: "/password",
        },
      ],
    },
    { name: "Exit", icon: ChevronsLeft, href: "/" },
    { name: "Logout", icon: LogOut, href: "/logout" },
  ],

  donor: [
    { name: "Dashboard", icon: Home, href: "/studentdashboard" },
    {
      name: "Payment History",
      icon: Home,
      href: "/donordashboard/mypayments",
    },
    { name: "My Profile", icon: Settings, href: "/donordashboard/profile" },
    {
      name: "Settings",
      icon: Settings,
      sub: [
        {
          name: "Change Password",
          icon: KeySquareIcon,
          href: "/password",
        },
      ],
    },
    { name: "Exit", icon: ChevronsLeft, href: "/" },
    { name: "Logout", icon: LogOut, href: "/logout" },
  ],

  super_admin: [
    {
      name: "Session & Class",
      icon: CalendarClock,
      sub: [
        {
          name: "New Session",
          icon: CalendarDays,
          href: "/superadmin/admin/session",
        },
        {
          name: "New Class",
          icon: CalendarDays,
          href: "/superadmin/admin/addclass",
        },
        {
          name: "Subjects",
          icon: FileDown,
          href: "/superadmin/admin/subjects",
        },
      ],
    },
    {
      name: "Students",
      icon: Users,
      sub: [
        {
          name: "New Student Entry",
          icon: UserPlus,
          href: "/superadmin/admin/addstudent",
        },
        {
          name: "All Students",
          icon: UserRoundSearch,
          href: "/superadmin/admin/student",
        },
        {
          name: "Class Admission",
          icon: NotebookPen,
          href: "/superadmin/admin/admission",
        },
        {
          name: "Data Download",
          icon: FileDown,
          href: "/superadmin/admin/download",
        },

        {
          name: "Exam Name",
          href: "/superadmin/admin/examname",
          icon: BookText,
        },
        {
          name: "Exam Subjects",
          href: "/superadmin/admin/examsubjects",
          icon: Library,
        },
        {
          name: "Exam Student Registration",
          href: "/superadmin/admin/examstudent",
          icon: ClipboardList,
        },
        {
          name: "Admit Card",
          href: "/superadmin/admin/admitcard",
          icon: IdCard,
        },

        {
          name: "Exam Mark Entry",
          href: "/superadmin/admin/entryresult",
          icon: PenLine,
        },
        {
          name: "Result Maintaince",
          href: "/superadmin/admin/result",
          icon: FileBarChart,
        },
        {
          name: "Results Report",
          href: "/superadmin/admin/classwarymarksheet",
          icon: FileText,
        },
      ],
    },
    {
      name: "Student Payments",
      icon: CreditCard,
      sub: [
        {
          name: "Fees Categories",
          href: "/superadmin/accountant/payments/feecategory",
          icon: List,
        },
        {
          name: "Class-wise Fees",
          href: "/superadmin/accountant/payments/classfees",
          icon: GraduationCap,
        },
        {
          name: "Student-wise Fees",
          href: "/superadmin/accountant/payments/studentfees",
          icon: UserCog,
        },
        {
          name: "Make Monthly Payment",
          href: "/superadmin/accountant/payments/payment",
          icon: FilePlus,
        },
        {
          name: "Added Extra Fee",
          href: "/superadmin/accountant/addextrafee",
          icon: FilePlus,
        },
        {
          name: "Student Fee Collect",
          icon: CalendarRange,
          href: "/superadmin/accountant/accounts/payments/mutiplemonthcash",
        },
        {
          name: "All Invoices",
          icon: CalendarRange,
          href: "/superadmin/accountant/transactioninvoice",
        },
        {
          name: "Payment Report",
          icon: BarChart3,
          href: "/superadmin/accountant/payments/paidpayments",
        },
        {
          name: "CLassWise Report",
          icon: BarChart3,
          href: "/superadmin/admin/classledger",
        },
      ],
    },
    {
      name: "Accounting",
      icon: Wallet,
      sub: [
        {
          name: "Income Categories",
          href: "/superadmin/accountant/accounts/income/accountcategory",
          icon: ListPlus,
        },
        {
          name: "Income Entries",
          href: "/superadmin/accountant/accounts/income/accountentries",
          icon: BanknoteArrowUp,
        },
        {
          name: "Income & Expense Mapping",
          href: "/superadmin/accountant/accounts/mapping",
          icon: BanknoteArrowUp,
        },
        {
          name: "Expense Categories",
          href: "/superadmin/accountant/accounts/expense/accountcategory",
          icon: ListMinus,
        },
        {
          name: "Expense Entries",
          href: "/superadmin/accountant/accounts/expense/accountentries",
          icon: BanknoteArrowDown,
        },
        {
          name: "Income & Expense Category Report",
          href: "/superadmin/accountant/accounts/allocationreport",
          icon: Banknote,
        },
        {
          name: "Income & Expense Report",
          href: "/superadmin/accountant/accounts/report",
          icon: Banknote,
        },
        {
          name: "Monthly Checking Report",
          href: "/superadmin/accountant/monthreport",
          icon: Banknote,
        },
        {
          name: "Yearly: Closing Report",
          href: "/superadmin/accountant/accounts/yearly",
          icon: Stamp,
        },
      ],
    },

    {
      name: "Teachers",
      icon: Users,
      sub: [
        {
          name: "New Teacher Entry",
          icon: UserPlus,
          href: "/superadmin/admin/addteacher",
        },
        {
          name: "All Teachers",
          icon: UserRoundSearch,
          href: "/superadmin/teacher/createsalary",
        },
        {
          name: "Teacher Slalary Maintaince",
          icon: UserRoundSearch,
          href: "/superadmin/teacher/salarylist",
        },
        {
          name: "Daily Responsibility",
          icon: UserRoundSearch,
          href: "/superadmin/teacher/responsibilitydashboard",
        },
      ],
    },
    {
      name: "General Donate",
      icon: Settings,
      sub: [
        {
          name: "Collect General Donate",
          icon: KeySquareIcon,
          href: "/superadmin/accountant/donation",
        },
        {
          name: "G. Donate Report",
          icon: KeySquareIcon,
          href: "/superadmin/accountant/donations/report",
        },
      ],
    },
    {
      name: "Monthly Donate",
      icon: Settings,
      sub: [
        {
          name: "Make Donation Member",
          icon: KeySquareIcon,
          href: "/superadmin/accountant/donor/adddonor",
        },
        {
          name: "All Members",
          icon: KeySquareIcon,
          href: "/superadmin/donor/donor_list",
        },
        {
          name: "Amount of Donation",
          icon: KeySquareIcon,
          href: "/superadmin/accountant/donor/donoramount",
        },
        {
          name: "Generate Donaition",
          icon: KeySquareIcon,
          href: "/superadmin/accountant/monthlydonation/generateinvoice",
        },
        {
          name: "Collect Donation",
          icon: KeySquareIcon,
          href: "/superadmin/accountant/monthlydonation",
        },
        {
          name: "Donation Report",
          icon: KeySquareIcon,
          href: "/superadmin/accountant/monthlydonation/report",
        },
      ],
    },
    {
      name: "Websites",
      icon: GlobeIcon,
      sub: [
        {
          name: "Add Banner",
          href: "/superadmin/admin/website/banner",
          icon: Image,
        },
        {
          name: "Add Poster",
          href: "/superadmin/admin/website/poster",
          icon: Image,
        },
        {
          name: "Add Notice",
          href: "/superadmin/admin/website/notices",
          icon: Megaphone,
        },
        {
          name: "Daily Study Materials",
          href: "/superadmin/admin/website/shits",
          icon: NotebookPenIcon,
        },
      ],
    },
    {
      name: "Documents / Formate",
      icon: FileIcon,
      sub: [
        {
          name: "Sheet File Cover ",
          href: "/superadmin/admin/shitfilecover",
          icon: NotebookPenIcon,
        },
        {
          name: "14 Month Betn Sheet",
          icon: KeySquareIcon,
          href: "/superadmin/accountant/betnsheet",
        },
        {
          name: "12 Month Betn Sheet",
          icon: KeySquareIcon,
          href: "/superadmin/accountant/nuranibetnsheet",
        },
      ],
    },
    {
      name: "All Users",
      icon: Settings,
      href: "/superadmin/admin/users",
    },
    {
      name: "Settings",
      icon: Settings,
      sub: [
        {
          name: "Payment Correction",
          icon: UserPlus,
          protectedPath: "/superadmin/accountant/paymentmanager",
        },
        {
          name: "Studnet Paymenst",
          icon: BarChart3,
          protectedPath:
            "/superadmin/accountant/accounts/payments/allstudentpayments",
        },
        {
          name: "Change Password",
          icon: KeySquareIcon,
          href: "/password",
        },
        {
          name: "Transacion Correction",
          icon: UserPlus,
          protectedPath: "/superadmin/accountant/transactionmanager",
        },
      ],
    },

    { name: "Exit", icon: ChevronsLeft, href: "/" },
    { name: "Logout", icon: LogOut, href: "/logout" },
  ],
};

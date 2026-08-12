import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import StudentLoginModal from "./StudentLoginModal";
import StaffLoginModal from "./StaffLoginModal";

export default function LoginButtons() {
  const [isStudentLoginOpen, setIsStudentLoginOpen] = useState(false);
  const [isStaffLoginOpen, setIsStaffLoginOpen] = useState(false);

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={() => setIsStudentLoginOpen(true)}
        className="inline-flex items-center gap-2 bg-green-700 text-[#e7e6da] px-4 py-2 md:px-5 md:py-2 rounded-full shadow hover:bg-green-800 hover:shadow-lg transition"
      >
        Student Login <ArrowRight size={18} />
      </button>
      
      <button
        onClick={() => setIsStaffLoginOpen(true)}
        className="inline-flex items-center gap-2 bg-green-600 text-[#e7e6da] px-4 py-2 md:px-5 md:py-2 rounded-full shadow hover:bg-green-700 hover:shadow-lg transition"
      >
        Staff Login <ArrowRight size={18} />
      </button>

      <StudentLoginModal
        isOpen={isStudentLoginOpen}
        onClose={() => setIsStudentLoginOpen(false)}
      />
      <StaffLoginModal
        isOpen={isStaffLoginOpen}
        onClose={() => setIsStaffLoginOpen(false)}
      />
    </div>
  );
}
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastProvider } from "./contexts/ToastContext";

import LandingPage from "./pages/LandingPage";
import RegisterPage from "./pages/RegisterPage";

// Layouts
import StudentLayout from "./layouts/StudentLayout";
import StaffLayout from "./layouts/StaffLayout";
import DirectorLayout from "./layouts/DirectorLayout";
import AdminLayout from "./layouts/AdminLayout";
import AccountingLayout from "./layouts/AccountingLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";

// 🧑‍🎓 Student Pages
import Dashboard from './pages/student/Dashboard';
import Applications from './pages/student/Applications';
import Profile from './pages/student/Profile';
import Endorsements from './pages/student/Endorsements';

// 👩‍💼 Staff Pages
import StaffDashboard from "./pages/staff/Dashboard";
import StaffApplications from "./pages/staff/Applications";
import StaffScholars from "./pages/staff/Scholars";
import StaffProfile from "./pages/staff/Profile";
import StaffEndorsements from "./pages/staff/Endorsements";
import StaffTransmittals from "./pages/staff/Transmittals";
import StaffBillings from "./pages/staff/Billings";
import StaffCertifications from "./pages/staff/Certifications";
import StaffEndorsedForms from "./pages/staff/EndorsedForms";
import StaffEndorsedFormView from "./pages/staff/EndorsedFormView";
import StaffFundUtilizations from "./pages/staff/FundUtilizations";
import StaffAdaReports from "./pages/staff/AdaReports";

// 💼 Accounting Pages
import AccountingDashboard from "./pages/accounting/Dashboard";
import AccountingFundUtilizationsReview from "./pages/accounting/FundUtilizationsReview";
import AccountingAdaReportsReview from "./pages/accounting/AdaReportsReview";

// 🎓 Director Pages
import DirectorDashboard from "./pages/director/Dashboard";
import DirectorProfile from "./pages/director/Profile";
import DirectorReview from "./pages/director/Review";
import DirectorTransmittalsReview from "./pages/director/TransmittalsReview";
import DirectorBillingsReview from "./pages/director/BillingsReview";
import DirectorCertificationsReview from "./pages/director/CertificationsReview";
import DirectorEndorsedForms from "./pages/director/EndorsedFormsReview";
import DirectorFundUtilizationsReview from "./pages/director/FundUtilizationsReview";
import DirectorAdaReportsReview from "./pages/director/AdaReportsReview";
import DirectorOutgoing from "./pages/director/Outgoing";

// 🛠️ Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminExportLogs from "./pages/admin/ExportLogs";
import ExcelEditor from "./pages/common/ExcelEditor";

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* 🏠 Public Landing Page */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />

        {/* 🧑‍🎓 Student Routes */}
  <Route path="/student" element={<ProtectedRoute><StudentLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="applications" element={<Applications />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="endorsements" element={<Endorsements />} />
        </Route>

        {/* 👩‍💼 Staff Routes */}
  <Route path="/staff" element={<ProtectedRoute><StaffLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<StaffDashboard />} />
          <Route path="applications" element={<StaffApplications />} />
          <Route path="scholars" element={<StaffScholars />} />
          <Route path="profile" element={<StaffProfile />} />
          <Route path="endorsements" element={<StaffEndorsements />} />
          <Route path="transmittals" element={<StaffTransmittals />} />
          <Route path="billings" element={<StaffBillings />} />
          <Route path="certifications" element={<StaffCertifications />} />
          <Route path="fund-utilizations" element={<StaffFundUtilizations />} />
          <Route path="ada-reports" element={<StaffAdaReports />} />
          <Route path="excel-editor" element={<ExcelEditor />} />
          <Route path="endorsed-forms" element={<StaffEndorsedForms />} />
          <Route path="endorsed-forms/:id" element={<StaffEndorsedFormView />} />
        </Route>

        {/* 💼 Accounting Routes */}
  <Route path="/accounting" element={<ProtectedRoute><AccountingLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<AccountingDashboard />} />
          <Route path="fund-utilizations" element={<AccountingFundUtilizationsReview />} />
          <Route path="ada-reports" element={<AccountingAdaReportsReview />} />
          <Route path="profile" element={<StaffProfile />} />
        </Route>

        {/* 🎓 Director Routes */}
  <Route path="/director" element={<ProtectedRoute><DirectorLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<DirectorDashboard />} />
          <Route path="review" element={<DirectorReview />} />
          <Route path="profile" element={<DirectorProfile />} />
          <Route path="transmittals" element={<DirectorTransmittalsReview />} />
          <Route path="billings" element={<DirectorBillingsReview />} />
          <Route path="certifications" element={<DirectorCertificationsReview />} />
          <Route path="fund-utilizations" element={<DirectorFundUtilizationsReview />} />
          <Route path="ada-reports" element={<DirectorAdaReportsReview />} />
          <Route path="outgoing" element={<DirectorOutgoing />} />
          <Route path="excel-editor" element={<ExcelEditor />} />
          <Route path="endorsed-forms" element={<DirectorEndorsedForms />} />
          <Route path="endorsed-forms/:id" element={<ExcelEditor />} />
        </Route>

        {/* 🛠️ Admin Routes */}
  <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="export-logs" element={<AdminExportLogs />} />
          <Route path="excel-manager" element={<ExcelEditor />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ToastProvider>
  );
}

export default App;

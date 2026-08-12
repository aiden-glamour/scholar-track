import React from 'react';
import PDFFormEditorManual from './PDFFormEditorManual';

const Annex6FundUtilizationEditor = ({ onSave, onCancel }) => {
  const pdfUrl = '/forms/Annex6-Fund_Utilization_Report.pdf';

  // Pre-configured fields for Annex6 Fund Utilization Report
  const initialFormData = {
    // ========== HEADER INFORMATION (Page 1) ==========
    fund_year: {
      id: 'fund_year',
      type: 'text',
      page: 1,
      x: 75,
      y: 8,
      width: 15,
      height: 3,
      value: '',
      label: 'Fund Year',
      fontSize: 10
    },
    school_name: {
      id: 'school_name',
      type: 'text',
      page: 1,
      x: 20,
      y: 13,
      width: 70,
      height: 3,
      value: '',
      label: 'School Name',
      fontSize: 10
    },
    school_address: {
      id: 'school_address',
      type: 'text',
      page: 1,
      x: 20,
      y: 17,
      width: 70,
      height: 3,
      value: '',
      label: 'School Address',
      fontSize: 9
    },
    report_period: {
      id: 'report_period',
      type: 'text',
      page: 1,
      x: 20,
      y: 21,
      width: 30,
      height: 3,
      value: '',
      label: 'Report Period',
      fontSize: 9
    },

    // ========== STUDENT INFORMATION (Page 1) ==========
    student_name: {
      id: 'student_name',
      type: 'text',
      page: 1,
      x: 20,
      y: 28,
      width: 40,
      height: 3,
      value: '',
      label: 'Student Name',
      fontSize: 10
    },
    student_id: {
      id: 'student_id',
      type: 'text',
      page: 1,
      x: 62,
      y: 28,
      width: 28,
      height: 3,
      value: '',
      label: 'Student ID',
      fontSize: 10
    },
    course_year: {
      id: 'course_year',
      type: 'text',
      page: 1,
      x: 20,
      y: 32,
      width: 30,
      height: 3,
      value: '',
      label: 'Course & Year',
      fontSize: 9
    },
    grant_amount: {
      id: 'grant_amount',
      type: 'text',
      page: 1,
      x: 62,
      y: 32,
      width: 28,
      height: 3,
      value: '',
      label: 'Grant Amount',
      fontSize: 9
    },

    // ========== FUND DETAILS (Page 1) ==========
    total_grant_received: {
      id: 'total_grant_received',
      type: 'text',
      page: 1,
      x: 70,
      y: 38,
      width: 20,
      height: 3,
      value: '',
      label: 'Total Grant Received',
      fontSize: 9
    },
    previous_utilization: {
      id: 'previous_utilization',
      type: 'text',
      page: 1,
      x: 70,
      y: 42,
      width: 20,
      height: 3,
      value: '',
      label: 'Previous Utilization',
      fontSize: 9
    },
    current_period_utilization: {
      id: 'current_period_utilization',
      type: 'text',
      page: 1,
      x: 70,
      y: 46,
      width: 20,
      height: 3,
      value: '',
      label: 'Current Period Utilization',
      fontSize: 9
    },
    remaining_balance: {
      id: 'remaining_balance',
      type: 'text',
      page: 1,
      x: 70,
      y: 50,
      width: 20,
      height: 3,
      value: '',
      label: 'Remaining Balance',
      fontSize: 9
    },

    // ========== EXPENSE TABLE (Page 1) ==========
    expense1_date: {
      id: 'expense1_date',
      type: 'text',
      page: 1,
      x: 10,
      y: 58,
      width: 15,
      height: 3,
      value: '',
      label: 'Expense 1 Date',
      fontSize: 8
    },
    expense1_description: {
      id: 'expense1_description',
      type: 'text',
      page: 1,
      x: 26,
      y: 58,
      width: 30,
      height: 3,
      value: '',
      label: 'Expense 1 Description',
      fontSize: 8
    },
    expense1_category: {
      id: 'expense1_category',
      type: 'text',
      page: 1,
      x: 58,
      y: 58,
      width: 18,
      height: 3,
      value: '',
      label: 'Expense 1 Category',
      fontSize: 8
    },
    expense1_amount: {
      id: 'expense1_amount',
      type: 'text',
      page: 1,
      x: 77,
      y: 58,
      width: 13,
      height: 3,
      value: '',
      label: 'Expense 1 Amount',
      fontSize: 8
    },
    expense2_date: {
      id: 'expense2_date',
      type: 'text',
      page: 1,
      x: 10,
      y: 62,
      width: 15,
      height: 3,
      value: '',
      label: 'Expense 2 Date',
      fontSize: 8
    },
    expense2_description: {
      id: 'expense2_description',
      type: 'text',
      page: 1,
      x: 26,
      y: 62,
      width: 30,
      height: 3,
      value: '',
      label: 'Expense 2 Description',
      fontSize: 8
    },
    expense2_category: {
      id: 'expense2_category',
      type: 'text',
      page: 1,
      x: 58,
      y: 62,
      width: 18,
      height: 3,
      value: '',
      label: 'Expense 2 Category',
      fontSize: 8
    },
    expense2_amount: {
      id: 'expense2_amount',
      type: 'text',
      page: 1,
      x: 77,
      y: 62,
      width: 13,
      height: 3,
      value: '',
      label: 'Expense 2 Amount',
      fontSize: 8
    },

    // ========== SUMMARY (Page 2) ==========
    total_expenses: {
      id: 'total_expenses',
      type: 'text',
      page: 2,
      x: 70,
      y: 15,
      width: 20,
      height: 3,
      value: '',
      label: 'Total Expenses',
      fontSize: 9
    },
    variance: {
      id: 'variance',
      type: 'text',
      page: 2,
      x: 70,
      y: 19,
      width: 20,
      height: 3,
      value: '',
      label: 'Variance',
      fontSize: 9
    },
    compliance_rate: {
      id: 'compliance_rate',
      type: 'text',
      page: 2,
      x: 70,
      y: 23,
      width: 20,
      height: 3,
      value: '',
      label: 'Compliance Rate (%)',
      fontSize: 9
    },

    // ========== SUPPORTING DOCUMENTS (Page 2) ==========
    receipts_count: {
      id: 'receipts_count',
      type: 'text',
      page: 2,
      x: 50,
      y: 30,
      width: 10,
      height: 3,
      value: '',
      label: 'No. of Receipts',
      fontSize: 9
    },
    invoices_count: {
      id: 'invoices_count',
      type: 'text',
      page: 2,
      x: 50,
      y: 34,
      width: 10,
      height: 3,
      value: '',
      label: 'No. of Invoices',
      fontSize: 9
    },
    other_docs: {
      id: 'other_docs',
      type: 'text',
      page: 2,
      x: 50,
      y: 38,
      width: 40,
      height: 3,
      value: '',
      label: 'Other Documents',
      fontSize: 9
    },

    // ========== APPROVALS (Page 2) ==========
    prepared_by: {
      id: 'prepared_by',
      type: 'text',
      page: 2,
      x: 15,
      y: 50,
      width: 25,
      height: 3,
      value: '',
      label: 'Prepared By (Staff)',
      fontSize: 9
    },
    prepared_date: {
      id: 'prepared_date',
      type: 'text',
      page: 2,
      x: 15,
      y: 55,
      width: 15,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 8
    },
    reviewed_by: {
      id: 'reviewed_by',
      type: 'text',
      page: 2,
      x: 45,
      y: 50,
      width: 25,
      height: 3,
      value: '',
      label: 'Reviewed By (Accounting)',
      fontSize: 9
    },
    reviewed_date: {
      id: 'reviewed_date',
      type: 'text',
      page: 2,
      x: 45,
      y: 55,
      width: 15,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 8
    },
    approved_by: {
      id: 'approved_by',
      type: 'text',
      page: 2,
      x: 75,
      y: 50,
      width: 25,
      height: 3,
      value: '',
      label: 'Approved By (Director)',
      fontSize: 9
    },
    approved_date: {
      id: 'approved_date',
      type: 'text',
      page: 2,
      x: 75,
      y: 55,
      width: 15,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 8
    },

    // ========== REMARKS (Page 2) ==========
    staff_remarks: {
      id: 'staff_remarks',
      type: 'textarea',
      page: 2,
      x: 10,
      y: 65,
      width: 80,
      height: 8,
      value: '',
      label: 'Staff Remarks',
      fontSize: 9
    },
    accounting_remarks: {
      id: 'accounting_remarks',
      type: 'textarea',
      page: 2,
      x: 10,
      y: 75,
      width: 80,
      height: 8,
      value: '',
      label: 'Accounting Remarks',
      fontSize: 9
    },
    director_remarks: {
      id: 'director_remarks',
      type: 'textarea',
      page: 2,
      x: 10,
      y: 85,
      width: 80,
      height: 8,
      value: '',
      label: 'Director Remarks',
      fontSize: 9
    }
  };

  return (
    <PDFFormEditorManual
      pdfUrl={pdfUrl}
      initialFormData={initialFormData}
      onSave={onSave}
      onCancel={onCancel}
    />
  );
};

export default Annex6FundUtilizationEditor;

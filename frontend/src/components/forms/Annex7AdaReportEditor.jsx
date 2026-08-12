import React from 'react';
import PDFFormEditorManual from './PDFFormEditorManual';

const Annex7AdaReportEditor = ({ onSave, onCancel }) => {
  const pdfUrl = '/forms/Annex7-Report_of_Advance_to_Debit_Account_Issued.pdf';

  // Pre-configured fields for Annex7 ADA Report (6 pages, landscape)
  const initialFormData = {
    // ========== HEADER INFORMATION (Page 1) ==========
    report_date: {
      id: 'report_date',
      type: 'text',
      page: 1,
      x: 10,
      y: 8,
      width: 20,
      height: 3,
      value: '',
      label: 'Report Date',
      fontSize: 9
    },
    serial_number: {
      id: 'serial_number',
      type: 'text',
      page: 1,
      x: 70,
      y: 8,
      width: 20,
      height: 3,
      value: '',
      label: 'Serial Number',
      fontSize: 9
    },
    period_covered: {
      id: 'period_covered',
      type: 'text',
      page: 1,
      x: 30,
      y: 14,
      width: 30,
      height: 3,
      value: '',
      label: 'Period Covered',
      fontSize: 9
    },
    entity_name: {
      id: 'entity_name',
      type: 'text',
      page: 1,
      x: 25,
      y: 18,
      width: 65,
      height: 3,
      value: '',
      label: 'Entity Name',
      fontSize: 9
    },
    fund_cluster: {
      id: 'fund_cluster',
      type: 'text',
      page: 1,
      x: 25,
      y: 22,
      width: 65,
      height: 3,
      value: '',
      label: 'Fund Cluster',
      fontSize: 9
    },
    bank_account: {
      id: 'bank_account',
      type: 'text',
      page: 1,
      x: 30,
      y: 26,
      width: 60,
      height: 3,
      value: '',
      label: 'Bank Name/Account No.',
      fontSize: 9
    },

    // ========== ADVANCE DETAILS TABLE (Pages 1-5) ==========
    // Row 1
    ada_1_number: {
      id: 'ada_1_number',
      type: 'text',
      page: 1,
      x: 5,
      y: 35,
      width: 12,
      height: 3,
      value: '',
      label: 'ADA 1 Number',
      fontSize: 8
    },
    ada_1_dv_payroll: {
      id: 'ada_1_dv_payroll',
      type: 'text',
      page: 1,
      x: 18,
      y: 35,
      width: 12,
      height: 3,
      value: '',
      label: 'DV/Payroll No.',
      fontSize: 8
    },
    ada_1_ors_burs: {
      id: 'ada_1_ors_burs',
      type: 'text',
      page: 1,
      x: 31,
      y: 35,
      width: 12,
      height: 3,
      value: '',
      label: 'ORS/BURS No.',
      fontSize: 8
    },
    ada_1_payee: {
      id: 'ada_1_payee',
      type: 'text',
      page: 1,
      x: 44,
      y: 35,
      width: 25,
      height: 3,
      value: '',
      label: 'Payee Name',
      fontSize: 8
    },
    ada_1_purpose: {
      id: 'ada_1_purpose',
      type: 'text',
      page: 1,
      x: 70,
      y: 35,
      width: 15,
      height: 3,
      value: '',
      label: 'Purpose',
      fontSize: 8
    },
    ada_1_amount: {
      id: 'ada_1_amount',
      type: 'text',
      page: 1,
      x: 86,
      y: 35,
      width: 10,
      height: 3,
      value: '',
      label: 'Amount',
      fontSize: 8
    },

    // Row 2
    ada_2_number: {
      id: 'ada_2_number',
      type: 'text',
      page: 1,
      x: 5,
      y: 39,
      width: 12,
      height: 3,
      value: '',
      label: 'ADA 2 Number',
      fontSize: 8
    },
    ada_2_dv_payroll: {
      id: 'ada_2_dv_payroll',
      type: 'text',
      page: 1,
      x: 18,
      y: 39,
      width: 12,
      height: 3,
      value: '',
      label: 'DV/Payroll No.',
      fontSize: 8
    },
    ada_2_ors_burs: {
      id: 'ada_2_ors_burs',
      type: 'text',
      page: 1,
      x: 31,
      y: 39,
      width: 12,
      height: 3,
      value: '',
      label: 'ORS/BURS No.',
      fontSize: 8
    },
    ada_2_payee: {
      id: 'ada_2_payee',
      type: 'text',
      page: 1,
      x: 44,
      y: 39,
      width: 25,
      height: 3,
      value: '',
      label: 'Payee Name',
      fontSize: 8
    },
    ada_2_purpose: {
      id: 'ada_2_purpose',
      type: 'text',
      page: 1,
      x: 70,
      y: 39,
      width: 15,
      height: 3,
      value: '',
      label: 'Purpose',
      fontSize: 8
    },
    ada_2_amount: {
      id: 'ada_2_amount',
      type: 'text',
      page: 1,
      x: 86,
      y: 39,
      width: 10,
      height: 3,
      value: '',
      label: 'Amount',
      fontSize: 8
    },

    // ========== SUMMARY SECTION (Page 6) ==========
    total_advance_issued: {
      id: 'total_advance_issued',
      type: 'text',
      page: 6,
      x: 70,
      y: 20,
      width: 20,
      height: 3,
      value: '',
      label: 'Total Advance Issued',
      fontSize: 9
    },
    total_liquidated: {
      id: 'total_liquidated',
      type: 'text',
      page: 6,
      x: 70,
      y: 25,
      width: 20,
      height: 3,
      value: '',
      label: 'Total Liquidated',
      fontSize: 9
    },
    outstanding_balance: {
      id: 'outstanding_balance',
      type: 'text',
      page: 6,
      x: 70,
      y: 30,
      width: 20,
      height: 3,
      value: '',
      label: 'Outstanding Balance',
      fontSize: 9
    },

    // ========== SUPPORTING DOCUMENTS (Page 6) ==========
    number_of_adas: {
      id: 'number_of_adas',
      type: 'text',
      page: 6,
      x: 50,
      y: 37,
      width: 10,
      height: 3,
      value: '',
      label: 'Number of ADAs',
      fontSize: 9
    },
    liquidation_reports_count: {
      id: 'liquidation_reports_count',
      type: 'text',
      page: 6,
      x: 50,
      y: 42,
      width: 10,
      height: 3,
      value: '',
      label: 'Liquidation Reports',
      fontSize: 9
    },

    // ========== CERTIFICATION/APPROVAL (Page 6) ==========
    prepared_by: {
      id: 'prepared_by',
      type: 'text',
      page: 6,
      x: 10,
      y: 55,
      width: 25,
      height: 3,
      value: '',
      label: 'Prepared By (Staff)',
      fontSize: 9
    },
    prepared_date: {
      id: 'prepared_date',
      type: 'text',
      page: 6,
      x: 10,
      y: 60,
      width: 15,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 8
    },
    reviewed_by: {
      id: 'reviewed_by',
      type: 'text',
      page: 6,
      x: 40,
      y: 55,
      width: 25,
      height: 3,
      value: '',
      label: 'Reviewed By (Accounting)',
      fontSize: 9
    },
    reviewed_date: {
      id: 'reviewed_date',
      type: 'text',
      page: 6,
      x: 40,
      y: 60,
      width: 15,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 8
    },
    approved_by: {
      id: 'approved_by',
      type: 'text',
      page: 6,
      x: 70,
      y: 55,
      width: 25,
      height: 3,
      value: '',
      label: 'Approved By (Director)',
      fontSize: 9
    },
    approved_date: {
      id: 'approved_date',
      type: 'text',
      page: 6,
      x: 70,
      y: 60,
      width: 15,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 8
    },

    // ========== REMARKS (Page 6) ==========
    staff_remarks: {
      id: 'staff_remarks',
      type: 'textarea',
      page: 6,
      x: 5,
      y: 70,
      width: 90,
      height: 8,
      value: '',
      label: 'Staff Remarks',
      fontSize: 9
    },
    accounting_remarks: {
      id: 'accounting_remarks',
      type: 'textarea',
      page: 6,
      x: 5,
      y: 80,
      width: 90,
      height: 8,
      value: '',
      label: 'Accounting Remarks',
      fontSize: 9
    },
    director_remarks: {
      id: 'director_remarks',
      type: 'textarea',
      page: 6,
      x: 5,
      y: 90,
      width: 90,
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

export default Annex7AdaReportEditor;

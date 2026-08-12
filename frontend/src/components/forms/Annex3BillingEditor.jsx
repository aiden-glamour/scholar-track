import React from 'react';
import PDFFormEditorManual from './PDFFormEditorManual';

/**
 * Pre-configured PDF Form Editor for Annex3 TDP Continuing Billing Form
 * This component provides suggested field positions based on the form layout
 */
const Annex3BillingEditor = ({ onSave, onCancel }) => {
  // Pre-defined field positions for Annex3 form
  // These are percentage-based positions that work with the 612x792 point PDF
  const predefinedFields = {
    // PAGE 1 - Student Information Section
    'student_id': {
      id: 'student_id',
      type: 'text',
      page: 1,
      x: 25,
      y: 15,
      width: 20,
      height: 3,
      value: '',
      label: 'Student ID/Number',
      fontSize: 10
    },
    'student_name': {
      id: 'student_name',
      type: 'text',
      page: 1,
      x: 25,
      y: 20,
      width: 40,
      height: 3,
      value: '',
      label: 'Student Name',
      fontSize: 10
    },
    'course': {
      id: 'course',
      type: 'text',
      page: 1,
      x: 25,
      y: 25,
      width: 30,
      height: 3,
      value: '',
      label: 'Course/Program',
      fontSize: 10
    },
    'year_level': {
      id: 'year_level',
      type: 'text',
      page: 1,
      x: 60,
      y: 25,
      width: 15,
      height: 3,
      value: '',
      label: 'Year Level',
      fontSize: 10
    },
    'semester': {
      id: 'semester',
      type: 'text',
      page: 1,
      x: 25,
      y: 30,
      width: 15,
      height: 3,
      value: '',
      label: 'Semester',
      fontSize: 10
    },
    'school_year': {
      id: 'school_year',
      type: 'text',
      page: 1,
      x: 45,
      y: 30,
      width: 20,
      height: 3,
      value: '',
      label: 'School Year',
      fontSize: 10
    },
    
    // Scholarship Type Checkboxes
    'is_continuing': {
      id: 'is_continuing',
      type: 'checkbox',
      page: 1,
      x: 25,
      y: 35,
      width: 3,
      height: 3,
      value: false,
      label: 'Continuing Scholar',
      fontSize: 10
    },
    'is_new': {
      id: 'is_new',
      type: 'checkbox',
      page: 1,
      x: 45,
      y: 35,
      width: 3,
      height: 3,
      value: false,
      label: 'New Scholar',
      fontSize: 10
    },
    
    // Billing Details Section
    'tuition_fee': {
      id: 'tuition_fee',
      type: 'text',
      page: 1,
      x: 60,
      y: 45,
      width: 15,
      height: 3,
      value: '',
      label: 'Tuition Fee',
      fontSize: 10
    },
    'misc_fees': {
      id: 'misc_fees',
      type: 'text',
      page: 1,
      x: 60,
      y: 50,
      width: 15,
      height: 3,
      value: '',
      label: 'Miscellaneous Fees',
      fontSize: 10
    },
    'other_fees': {
      id: 'other_fees',
      type: 'text',
      page: 1,
      x: 60,
      y: 55,
      width: 15,
      height: 3,
      value: '',
      label: 'Other Fees',
      fontSize: 10
    },
    'total_amount': {
      id: 'total_amount',
      type: 'text',
      page: 1,
      x: 60,
      y: 60,
      width: 15,
      height: 3,
      value: '',
      label: 'Total Amount',
      fontSize: 10
    },
    'amount_granted': {
      id: 'amount_granted',
      type: 'text',
      page: 1,
      x: 60,
      y: 65,
      width: 15,
      height: 3,
      value: '',
      label: 'Amount Granted',
      fontSize: 10
    },
    'balance': {
      id: 'balance',
      type: 'text',
      page: 1,
      x: 60,
      y: 70,
      width: 15,
      height: 3,
      value: '',
      label: 'Balance',
      fontSize: 10
    },
    
    // Remarks Section
    'remarks': {
      id: 'remarks',
      type: 'text',
      page: 1,
      x: 25,
      y: 75,
      width: 50,
      height: 3,
      value: '',
      label: 'Remarks/Special Instructions',
      fontSize: 9
    },
    
    // PAGE 2 - Approval Section (if applicable)
    'prepared_by': {
      id: 'prepared_by',
      type: 'text',
      page: 2,
      x: 25,
      y: 20,
      width: 30,
      height: 3,
      value: '',
      label: 'Prepared By',
      fontSize: 10
    },
    'prepared_date': {
      id: 'prepared_date',
      type: 'text',
      page: 2,
      x: 60,
      y: 20,
      width: 15,
      height: 3,
      value: '',
      label: 'Date Prepared',
      fontSize: 10
    },
    'reviewed_by': {
      id: 'reviewed_by',
      type: 'text',
      page: 2,
      x: 25,
      y: 30,
      width: 30,
      height: 3,
      value: '',
      label: 'Reviewed By',
      fontSize: 10
    },
    'reviewed_date': {
      id: 'reviewed_date',
      type: 'text',
      page: 2,
      x: 60,
      y: 30,
      width: 15,
      height: 3,
      value: '',
      label: 'Date Reviewed',
      fontSize: 10
    },
    'approved_by': {
      id: 'approved_by',
      type: 'text',
      page: 2,
      x: 25,
      y: 40,
      width: 30,
      height: 3,
      value: '',
      label: 'Approved By',
      fontSize: 10
    },
    'approved_date': {
      id: 'approved_date',
      type: 'text',
      page: 2,
      x: 60,
      y: 40,
      width: 15,
      height: 3,
      value: '',
      label: 'Date Approved',
      fontSize: 10
    }
  };

  return (
    <PDFFormEditorManual
      pdfUrl="/forms/Annex3-TDP_Continuing_Billing_Form1.pdf"
      title="TDP Continuing Billing Form (Annex 3)"
      initialFormData={predefinedFields}
      onSave={onSave}
      onCancel={onCancel}
    />
  );
};

export default Annex3BillingEditor;

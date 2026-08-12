import React from 'react';
import PDFFormEditorManual from './PDFFormEditorManual';

/**
 * Pre-configured PDF Form Editor for Annex4 TDP New Billing Form
 * This component provides suggested field positions based on the form layout
 */
const Annex4BillingEditor = ({ onSave, onCancel }) => {
  // Pre-defined field positions for Annex4 form (1 page)
  // These are percentage-based positions that work with the 612x792 point PDF
  const predefinedFields = {
    // Student Information Section
    'student_id': {
      id: 'student_id',
      type: 'text',
      page: 1,
      x: 25,
      y: 18,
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
      y: 23,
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
      y: 28,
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
      y: 28,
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
      y: 33,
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
      y: 33,
      width: 20,
      height: 3,
      value: '',
      label: 'School Year',
      fontSize: 10
    },
    
    // Scholarship Type Checkboxes
    'is_new': {
      id: 'is_new',
      type: 'checkbox',
      page: 1,
      x: 25,
      y: 38,
      width: 3,
      height: 3,
      value: true,
      label: 'New Scholar',
      fontSize: 10
    },
    'is_continuing': {
      id: 'is_continuing',
      type: 'checkbox',
      page: 1,
      x: 45,
      y: 38,
      width: 3,
      height: 3,
      value: false,
      label: 'Continuing Scholar',
      fontSize: 10
    },
    
    // Billing Details Section
    'tuition_fee': {
      id: 'tuition_fee',
      type: 'text',
      page: 1,
      x: 60,
      y: 48,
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
      y: 53,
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
      y: 58,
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
      y: 63,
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
      y: 68,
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
      y: 73,
      width: 15,
      height: 3,
      value: '',
      label: 'Balance',
      fontSize: 10
    },
    
    // Grant Information
    'grant_period': {
      id: 'grant_period',
      type: 'text',
      page: 1,
      x: 25,
      y: 43,
      width: 30,
      height: 3,
      value: '',
      label: 'Grant Period',
      fontSize: 10
    },
    
    // Remarks Section
    'remarks': {
      id: 'remarks',
      type: 'text',
      page: 1,
      x: 25,
      y: 78,
      width: 50,
      height: 3,
      value: '',
      label: 'Remarks/Special Instructions',
      fontSize: 9
    },
    
    // Approval Section (Bottom of page)
    'prepared_by': {
      id: 'prepared_by',
      type: 'text',
      page: 1,
      x: 15,
      y: 88,
      width: 20,
      height: 3,
      value: '',
      label: 'Prepared By',
      fontSize: 9
    },
    'prepared_date': {
      id: 'prepared_date',
      type: 'text',
      page: 1,
      x: 15,
      y: 92,
      width: 15,
      height: 3,
      value: '',
      label: 'Date Prepared',
      fontSize: 9
    },
    'reviewed_by': {
      id: 'reviewed_by',
      type: 'text',
      page: 1,
      x: 42,
      y: 88,
      width: 20,
      height: 3,
      value: '',
      label: 'Reviewed By',
      fontSize: 9
    },
    'reviewed_date': {
      id: 'reviewed_date',
      type: 'text',
      page: 1,
      x: 42,
      y: 92,
      width: 15,
      height: 3,
      value: '',
      label: 'Date Reviewed',
      fontSize: 9
    },
    'approved_by': {
      id: 'approved_by',
      type: 'text',
      page: 1,
      x: 70,
      y: 88,
      width: 20,
      height: 3,
      value: '',
      label: 'Approved By',
      fontSize: 9
    },
    'approved_date': {
      id: 'approved_date',
      type: 'text',
      page: 1,
      x: 70,
      y: 92,
      width: 15,
      height: 3,
      value: '',
      label: 'Date Approved',
      fontSize: 9
    }
  };

  return (
    <PDFFormEditorManual
      pdfUrl="/forms/Annex4-TDP_New_Billing_Form.pdf"
      title="TDP New Billing Form (Annex 4)"
      initialFormData={predefinedFields}
      onSave={onSave}
      onCancel={onCancel}
    />
  );
};

export default Annex4BillingEditor;

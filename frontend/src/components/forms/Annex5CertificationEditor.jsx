import React from 'react';
import PDFFormEditorManual from './PDFFormEditorManual';

const Annex5CertificationEditor = ({ onSave, onCancel }) => {
  const pdfUrl = '/forms/Annex5-Certification_of_Qualified_TDP_Grantees.pdf';

  // Pre-configured fields for Annex5 Certification form
  const initialFormData = {
    // School Information
    school_name: {
      id: 'school_name',
      type: 'text',
      page: 1,
      x: 20,
      y: 15,
      width: 60,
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
      y: 19,
      width: 60,
      height: 3,
      value: '',
      label: 'School Address',
      fontSize: 10
    },
    
    // Certification Details
    certification_date: {
      id: 'certification_date',
      type: 'text',
      page: 1,
      x: 70,
      y: 10,
      width: 20,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 10
    },
    school_year: {
      id: 'school_year',
      type: 'text',
      page: 1,
      x: 35,
      y: 25,
      width: 20,
      height: 3,
      value: '',
      label: 'School Year',
      fontSize: 10
    },
    semester: {
      id: 'semester',
      type: 'text',
      page: 1,
      x: 60,
      y: 25,
      width: 15,
      height: 3,
      value: '',
      label: 'Semester',
      fontSize: 10
    },

    // Student 1
    student1_name: {
      id: 'student1_name',
      type: 'text',
      page: 1,
      x: 10,
      y: 35,
      width: 30,
      height: 3,
      value: '',
      label: 'Student 1 Name',
      fontSize: 9
    },
    student1_id: {
      id: 'student1_id',
      type: 'text',
      page: 1,
      x: 42,
      y: 35,
      width: 15,
      height: 3,
      value: '',
      label: 'Student 1 ID',
      fontSize: 9
    },
    student1_course: {
      id: 'student1_course',
      type: 'text',
      page: 1,
      x: 59,
      y: 35,
      width: 20,
      height: 3,
      value: '',
      label: 'Student 1 Course',
      fontSize: 9
    },
    student1_year: {
      id: 'student1_year',
      type: 'text',
      page: 1,
      x: 81,
      y: 35,
      width: 8,
      height: 3,
      value: '',
      label: 'Year',
      fontSize: 9
    },

    // Student 2
    student2_name: {
      id: 'student2_name',
      type: 'text',
      page: 1,
      x: 10,
      y: 40,
      width: 30,
      height: 3,
      value: '',
      label: 'Student 2 Name',
      fontSize: 9
    },
    student2_id: {
      id: 'student2_id',
      type: 'text',
      page: 1,
      x: 42,
      y: 40,
      width: 15,
      height: 3,
      value: '',
      label: 'Student 2 ID',
      fontSize: 9
    },
    student2_course: {
      id: 'student2_course',
      type: 'text',
      page: 1,
      x: 59,
      y: 40,
      width: 20,
      height: 3,
      value: '',
      label: 'Student 2 Course',
      fontSize: 9
    },
    student2_year: {
      id: 'student2_year',
      type: 'text',
      page: 1,
      x: 81,
      y: 40,
      width: 8,
      height: 3,
      value: '',
      label: 'Year',
      fontSize: 9
    },

    // Student 3
    student3_name: {
      id: 'student3_name',
      type: 'text',
      page: 1,
      x: 10,
      y: 45,
      width: 30,
      height: 3,
      value: '',
      label: 'Student 3 Name',
      fontSize: 9
    },
    student3_id: {
      id: 'student3_id',
      type: 'text',
      page: 1,
      x: 42,
      y: 45,
      width: 15,
      height: 3,
      value: '',
      label: 'Student 3 ID',
      fontSize: 9
    },
    student3_course: {
      id: 'student3_course',
      type: 'text',
      page: 1,
      x: 59,
      y: 45,
      width: 20,
      height: 3,
      value: '',
      label: 'Student 3 Course',
      fontSize: 9
    },
    student3_year: {
      id: 'student3_year',
      type: 'text',
      page: 1,
      x: 81,
      y: 45,
      width: 8,
      height: 3,
      value: '',
      label: 'Year',
      fontSize: 9
    },

    // Remarks
    remarks: {
      id: 'remarks',
      type: 'text',
      page: 1,
      x: 10,
      y: 60,
      width: 80,
      height: 8,
      value: '',
      label: 'Remarks/Notes',
      fontSize: 9
    },

    // Prepared by Section
    prepared_by: {
      id: 'prepared_by',
      type: 'text',
      page: 1,
      x: 10,
      y: 75,
      width: 25,
      height: 3,
      value: '',
      label: 'Prepared By',
      fontSize: 9
    },
    prepared_date: {
      id: 'prepared_date',
      type: 'text',
      page: 1,
      x: 10,
      y: 80,
      width: 15,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 9
    },

    // Reviewed by Section
    reviewed_by: {
      id: 'reviewed_by',
      type: 'text',
      page: 1,
      x: 42,
      y: 75,
      width: 25,
      height: 3,
      value: '',
      label: 'Reviewed By',
      fontSize: 9
    },
    reviewed_date: {
      id: 'reviewed_date',
      type: 'text',
      page: 1,
      x: 42,
      y: 80,
      width: 15,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 9
    },

    // Approved by Section
    approved_by: {
      id: 'approved_by',
      type: 'text',
      page: 1,
      x: 70,
      y: 75,
      width: 25,
      height: 3,
      value: '',
      label: 'Approved By',
      fontSize: 9
    },
    approved_date: {
      id: 'approved_date',
      type: 'text',
      page: 1,
      x: 70,
      y: 80,
      width: 15,
      height: 3,
      value: '',
      label: 'Date',
      fontSize: 9
    }
  };

  return (
    <PDFFormEditorManual
      pdfUrl={pdfUrl}
      title="Annex 5 - Certification of Qualified TDP Grantees"
      onSave={onSave}
      onCancel={onCancel}
      initialFormData={initialFormData}
    />
  );
};

export default Annex5CertificationEditor;

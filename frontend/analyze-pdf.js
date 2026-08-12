import fs from 'fs';
import { PDFDocument } from 'pdf-lib';

async function analyzePDF() {
  try {
    const pdfPath = './public/forms/Annex4-TDP_New_Billing_Form.pdf';
    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    
    console.log('=== PDF ANALYSIS ===\n');
    console.log(`File: Annex4-TDP_New_Billing_Form.pdf`);
    console.log(`Number of pages: ${pdfDoc.getPageCount()}`);
    
    // Check for form fields
    const form = pdfDoc.getForm();
    const fields = form.getFields();
    
    console.log(`\nNumber of form fields: ${fields.length}`);
    
    if (fields.length > 0) {
      console.log('\n=== EMBEDDED FORM FIELDS ===\n');
      fields.forEach((field, index) => {
        const fieldName = field.getName();
        const fieldType = field.constructor.name;
        console.log(`${index + 1}. ${fieldName}`);
        console.log(`   Type: ${fieldType}`);
        
        try {
          if (fieldType === 'PDFTextField') {
            console.log(`   Current value: "${field.getText() || '(empty)'}"`);
          } else if (fieldType === 'PDFCheckBox') {
            console.log(`   Checked: ${field.isChecked()}`);
          } else if (fieldType === 'PDFRadioGroup') {
            console.log(`   Selected: ${field.getSelected() || '(none)'}`);
            console.log(`   Options: ${field.getOptions().join(', ')}`);
          } else if (fieldType === 'PDFDropdown') {
            console.log(`   Selected: ${field.getSelected()[0] || '(none)'}`);
            console.log(`   Options: ${field.getOptions().join(', ')}`);
          }
        } catch (err) {
          console.log(`   (Could not read value: ${err.message})`);
        }
        console.log('');
      });
    } else {
      console.log('\n⚠️  NO EMBEDDED FORM FIELDS FOUND');
      console.log('This PDF will require manual field overlay system.\n');
    }
    
    // Analyze page sizes
    console.log('=== PAGE INFORMATION ===\n');
    for (let i = 0; i < pdfDoc.getPageCount(); i++) {
      const page = pdfDoc.getPage(i);
      const { width, height } = page.getSize();
      console.log(`Page ${i + 1}: ${width} x ${height} points`);
    }
    
    console.log('\n=== RECOMMENDED FIELDS FOR MANUAL OVERLAY ===\n');
    console.log('Based on "TDP Continuing Billing" form, these fields typically need editing:\n');
    console.log('1. Student Information:');
    console.log('   - Student ID/Number');
    console.log('   - Student Name');
    console.log('   - Course/Program');
    console.log('   - Year Level');
    console.log('   - Semester');
    console.log('   - School Year\n');
    
    console.log('2. Billing Details:');
    console.log('   - Tuition Fee');
    console.log('   - Miscellaneous Fees');
    console.log('   - Other Fees');
    console.log('   - Total Amount');
    console.log('   - Amount Granted');
    console.log('   - Balance\n');
    
    console.log('3. Scholarship Information:');
    console.log('   - Scholarship Type (Checkbox: Continuing/New)');
    console.log('   - Scholarship Status');
    console.log('   - Grant Period\n');
    
    console.log('4. Remarks/Notes:');
    console.log('   - Special Instructions');
    console.log('   - Comments\n');
    
    console.log('5. Approval Section:');
    console.log('   - Prepared By (Name & Signature)');
    console.log('   - Reviewed By (Name & Signature)');
    console.log('   - Approved By (Name & Signature)');
    console.log('   - Date fields\n');
    
  } catch (error) {
    console.error('Error analyzing PDF:', error.message);
  }
}

analyzePDF();

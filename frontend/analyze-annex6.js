import fs from 'fs';
import { PDFDocument } from 'pdf-lib';

async function analyzePDF() {
  try {
    const pdfPath = './public/forms/Annex6-Fund_Utilization_Report.pdf';
    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    
    console.log('=== PDF ANALYSIS ===\n');
    console.log(`File: Annex6-Fund_Utilization_Report.pdf`);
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
    
    console.log('\n=== RECOMMENDED FIELDS FOR FUND UTILIZATION REPORT ===\n');
    console.log('Based on typical Fund Utilization Report form:\n');
    
    console.log('1. Header Information:');
    console.log('   - Report Title');
    console.log('   - Reporting Period (From/To)');
    console.log('   - Date Prepared');
    console.log('   - Fund Type/Source\n');
    
    console.log('2. Student/Grantee Information:');
    console.log('   - Student Name');
    console.log('   - Student ID');
    console.log('   - Course/Program');
    console.log('   - School/Institution\n');
    
    console.log('3. Fund Details:');
    console.log('   - Total Fund Allocated');
    console.log('   - Total Fund Utilized');
    console.log('   - Remaining Balance');
    console.log('   - Utilization Rate (%)\n');
    
    console.log('4. Itemized Expenses/Utilization:');
    console.log('   - Date of Transaction');
    console.log('   - Description/Purpose');
    console.log('   - Category (Tuition, Books, Allowance, etc.)');
    console.log('   - Amount');
    console.log('   - Receipt Number');
    console.log('   - Running Balance\n');
    
    console.log('5. Summary Section:');
    console.log('   - Total Expenses by Category');
    console.log('   - Percentage per Category');
    console.log('   - Variance (if any)\n');
    
    console.log('6. Supporting Documents:');
    console.log('   - List of Attachments');
    console.log('   - Receipt Numbers');
    console.log('   - Document Dates\n');
    
    console.log('7. Approval/Certification:');
    console.log('   - Prepared By (Name, Signature, Date)');
    console.log('   - Reviewed By (Name, Signature, Date)');
    console.log('   - Approved By (Name, Signature, Date)');
    console.log('   - Accounting Officer (Name, Signature, Date)');
    console.log('   - Director (Name, Signature, Date)\n');
    
    console.log('8. Remarks/Notes:');
    console.log('   - Special Instructions');
    console.log('   - Comments');
    console.log('   - Recommendations\n');
    
  } catch (error) {
    console.error('Error analyzing PDF:', error.message);
  }
}

analyzePDF();

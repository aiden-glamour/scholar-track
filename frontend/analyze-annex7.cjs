const fs = require('fs');
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');

async function analyzeAnnex7() {
  try {
    const data = new Uint8Array(fs.readFileSync('public/forms/Annex7-Report_of_Advance_to_Debit_Account_Issued.pdf'));
    const pdf = await pdfjsLib.getDocument({ data, useSystemFonts: true }).promise;

    console.log('=== ANNEX 7 PDF ANALYSIS ===\n');
    console.log('File: Annex7-Report_of_Advance_to_Debit_Account_Issued.pdf');
    console.log('Number of pages:', pdf.numPages);
    console.log('\n=== PAGE INFORMATION ===\n');

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1 });
      console.log(`Page ${i}: ${viewport.width} x ${viewport.height} points`);
    }

    // Analyze text content from first page
    const page1 = await pdf.getPage(1);
    const textContent = await page1.getTextContent();
    
    console.log('\n=== TEXT CONTENT (Page 1) ===\n');
    textContent.items.forEach((item, index) => {
      if (index < 50) { // Show first 50 items
        console.log(`[${index}] ${item.str}`);
      }
    });

    console.log('\n=== FIELD CATEGORIES (Manual Overlay Required) ===\n');
    console.log('Based on "Report of Advance to Debit Account Issued" form:');
    console.log('\n1. Header Information:');
    console.log('   - Report Date');
    console.log('   - Report Period');
    console.log('   - Office/Department');
    console.log('   - Reference Number');
    
    console.log('\n2. Account Information:');
    console.log('   - Account Name');
    console.log('   - Account Number');
    console.log('   - Debit Account Type');
    
    console.log('\n3. Advance Details (Table):');
    console.log('   - Date Issued');
    console.log('   - ADA Number');
    console.log('   - Payee Name');
    console.log('   - Purpose');
    console.log('   - Amount');
    
    console.log('\n4. Summary Section:');
    console.log('   - Total Advance Issued');
    console.log('   - Total Liquidated');
    console.log('   - Outstanding Balance');
    
    console.log('\n5. Supporting Documents:');
    console.log('   - Number of ADAs');
    console.log('   - Liquidation Reports Count');
    
    console.log('\n6. Certification/Approval:');
    console.log('   - Prepared By (Staff)');
    console.log('   - Reviewed By (Accounting)');
    console.log('   - Approved By (Director)');
    console.log('   - Date fields for each');
    
    console.log('\n7. Remarks:');
    console.log('   - Staff Remarks');
    console.log('   - Accounting Remarks');
    console.log('   - Director Remarks');

  } catch (error) {
    console.error('Error analyzing PDF:', error);
  }
}

analyzeAnnex7();

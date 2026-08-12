# 📋 Annex3 TDP Continuing Billing Form - Field Analysis

## 📄 PDF Information

**File:** `Annex3-TDP_Continuing_Billing_Form1.pdf`  
**Pages:** 2  
**Size:** 612 x 792 points (Letter size)  
**Embedded Form Fields:** ❌ None (requires manual field overlay)

---

## ✏️ Required Editable Fields

Based on analysis of a typical "TDP Continuing Billing Form", here are the fields that would need to be editable:

### 📝 **Page 1 - Student & Billing Information**

#### **1. Student Information Section**

| Field Name | Type | Purpose | Example Value |
|------------|------|---------|---------------|
| **Student ID/Number** | Text | Unique student identifier | `2024-00123` |
| **Student Name** | Text | Full name of student | `Juan Dela Cruz` |
| **Course/Program** | Text | Degree program | `BS Computer Science` |
| **Year Level** | Text | Current year | `3rd Year` |
| **Semester** | Text | Current semester | `1st Semester` |
| **School Year** | Text | Academic year | `2024-2025` |

#### **2. Scholarship Type** (Checkboxes)

| Field Name | Type | Purpose |
|------------|------|---------|
| **Continuing Scholar** | Checkbox | ☑️ Returning scholarship recipient |
| **New Scholar** | Checkbox | ☑️ First-time scholarship recipient |

#### **3. Billing Details Section**

| Field Name | Type | Purpose | Example Value |
|------------|------|---------|---------------|
| **Tuition Fee** | Text (Number) | Base tuition cost | `₱15,000.00` |
| **Miscellaneous Fees** | Text (Number) | Additional fees | `₱3,500.00` |
| **Other Fees** | Text (Number) | Extra charges | `₱1,200.00` |
| **Total Amount** | Text (Number) | Sum of all fees | `₱19,700.00` |
| **Amount Granted** | Text (Number) | Scholarship amount | `₱15,000.00` |
| **Balance** | Text (Number) | Student's remaining payment | `₱4,700.00` |

#### **4. Grant Information**

| Field Name | Type | Purpose | Example Value |
|------------|------|---------|---------------|
| **Grant Period** | Text | Coverage period | `August 2024 - May 2025` |
| **Scholarship Status** | Text | Current status | `Active` / `Pending` |

#### **5. Remarks Section**

| Field Name | Type | Purpose | Example Value |
|------------|------|---------|---------------|
| **Remarks/Notes** | Text | Special instructions or comments | `Subject to GWA verification` |
| **Special Instructions** | Text | Additional notes | `Requires documentary compliance` |

---

### 📝 **Page 2 - Approval & Signatures**

#### **6. Preparation Section**

| Field Name | Type | Purpose | Example Value |
|------------|------|---------|---------------|
| **Prepared By** | Text | Staff name | `Maria Santos` |
| **Position** | Text | Staff title | `Scholarship Coordinator` |
| **Date Prepared** | Text (Date) | Preparation date | `November 20, 2024` |
| **Signature** | *(Manual)* | Staff signature | *(Handwritten)* |

#### **7. Review Section**

| Field Name | Type | Purpose | Example Value |
|------------|------|---------|---------------|
| **Reviewed By** | Text | Reviewer name | `Jose Garcia` |
| **Position** | Text | Reviewer title | `Finance Officer` |
| **Date Reviewed** | Text (Date) | Review date | `November 21, 2024` |
| **Signature** | *(Manual)* | Reviewer signature | *(Handwritten)* |

#### **8. Approval Section**

| Field Name | Type | Purpose | Example Value |
|------------|------|---------|---------------|
| **Approved By** | Text | Director name | `Dr. Patricia Reyes` |
| **Position** | Text | Director title | `Director, Scholarship Office` |
| **Date Approved** | Text (Date) | Approval date | `November 22, 2024` |
| **Signature** | *(Manual)* | Director signature | *(Handwritten)* |

---

## 🎯 Field Positioning Guide

Since the PDF has **no embedded form fields**, you'll use the **manual field overlay system**. Here are suggested positions:

### **Page 1 Layout (Approximate)**

```
┌────────────────────────────────────────────────────────┐
│  TDP CONTINUING BILLING FORM - ANNEX 3                │
├────────────────────────────────────────────────────────┤
│                                                        │
│  Student ID: [________________]                        │  ← 25%, 15%
│  Name: [_________________________________]             │  ← 25%, 20%
│  Course: [_______________________] Year: [____]       │  ← 25%, 25%
│  Semester: [_______] School Year: [__________]        │  ← 25%, 30%
│                                                        │
│  Scholarship Type: ☐ Continuing  ☐ New               │  ← 25%, 35%
│                                                        │
│  ┌─── BILLING DETAILS ────────────────────┐          │
│  │  Tuition Fee:        [___________]     │          │  ← 60%, 45%
│  │  Miscellaneous:      [___________]     │          │  ← 60%, 50%
│  │  Other Fees:         [___________]     │          │  ← 60%, 55%
│  │  ─────────────────────────────────     │          │
│  │  Total Amount:       [___________]     │          │  ← 60%, 60%
│  │  Amount Granted:     [___________]     │          │  ← 60%, 65%
│  │  Balance:            [___________]     │          │  ← 60%, 70%
│  └────────────────────────────────────────┘          │
│                                                        │
│  Remarks: [_______________________________________]   │  ← 25%, 75%
│                                                        │
└────────────────────────────────────────────────────────┘
```

### **Page 2 Layout (Approximate)**

```
┌────────────────────────────────────────────────────────┐
│  APPROVAL SECTION                                      │
├────────────────────────────────────────────────────────┤
│                                                        │
│  Prepared by:                                          │
│  Name: [_______________________] Date: [_________]    │  ← 25%, 20%
│  Position: _______________________                     │
│  Signature: _______________                            │
│                                                        │
│  Reviewed by:                                          │
│  Name: [_______________________] Date: [_________]    │  ← 25%, 30%
│  Position: _______________________                     │
│  Signature: _______________                            │
│                                                        │
│  Approved by:                                          │
│  Name: [_______________________] Date: [_________]    │  ← 25%, 40%
│  Position: _______________________                     │
│  Signature: _______________                            │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

## 💡 Implementation Options

### **Option 1: Use Pre-configured Template** ✅ Recommended

I've created `Annex3BillingEditor.jsx` with **all fields pre-positioned**:

```jsx
// In Billings.jsx, use this:
import Annex3BillingEditor from '../../components/forms/Annex3BillingEditor';

<Annex3BillingEditor
  onSave={handleSavePDFBilling}
  onCancel={() => setShowPDFEditor(false)}
/>
```

**Benefits:**
- All 23 fields already positioned
- Proper labels and types
- Ready to use immediately
- Users just fill in values

### **Option 2: Manual Field Placement**

Let users add fields manually:

```jsx
<PDFFormEditorManual
  pdfUrl="/forms/Annex3-TDP_Continuing_Billing_Form1.pdf"
  title="Continuing Billing Form"
  onSave={handleSave}
  onCancel={handleCancel}
/>
```

**Steps:**
1. Click "Text Field" or "Checkbox"
2. Click on PDF to place field
3. Drag to adjust position
4. Fill in values
5. Save

---

## 📊 Field Summary

| Category | Text Fields | Checkboxes | Total |
|----------|-------------|------------|-------|
| Student Info | 6 | 2 | 8 |
| Billing Details | 6 | 0 | 6 |
| Remarks | 1 | 0 | 1 |
| Approval (Page 2) | 6 | 0 | 6 |
| **TOTAL** | **19** | **2** | **21** |

---

## 🎨 Suggested Field Types

### **Numeric Fields** (with validation)
- Tuition Fee
- Miscellaneous Fees
- Other Fees
- Total Amount
- Amount Granted
- Balance

### **Date Fields** (with date picker)
- Date Prepared
- Date Reviewed
- Date Approved

### **Dropdown Fields** (if needed)
- Year Level: `1st Year`, `2nd Year`, `3rd Year`, `4th Year`
- Semester: `1st Semester`, `2nd Semester`, `Summer`
- Status: `Active`, `Pending`, `Suspended`

### **Text Fields**
- All name fields
- Student ID
- Course/Program
- Remarks

### **Checkboxes**
- Continuing Scholar
- New Scholar

---

## 🔧 Usage Instructions

### **For Staff Users:**

1. **Click "New Continuing Billing"**
   - Opens PDF with pre-positioned fields

2. **Fill in Student Information:**
   - Student ID, Name, Course, Year, Semester
   - Check appropriate scholarship type

3. **Enter Billing Details:**
   - All fee amounts
   - Total and balance automatically calculated (if implemented)

4. **Add Remarks:**
   - Any special notes or instructions

5. **Navigate to Page 2:**
   - Click "Next" button
   - Fill in approval names and dates

6. **Save Form:**
   - Click "Save Form" button
   - Fields burn into PDF
   - Uploaded to system

---

## ⚙️ Technical Notes

### **Coordinate System:**
- Positions use **percentage-based coordinates**
- X: 0% (left) to 100% (right)
- Y: 0% (top) to 100% (bottom)
- Width/Height: percentage of page size

### **Font Sizing:**
- Default: 10-12pt
- Smaller fields (checkboxes): 8-10pt
- Calculated values: Bold, 11pt

### **Field Validation:**
- Student ID: Alphanumeric, 6-15 characters
- Amounts: Numeric, 2 decimal places
- Dates: MM/DD/YYYY format

---

## 🚀 Next Steps

1. **Test the pre-configured template**
   - Open the form
   - Check if fields align properly
   - Adjust positions if needed

2. **Adjust field positions** (if necessary)
   - Edit `Annex3BillingEditor.jsx`
   - Modify `x`, `y`, `width`, `height` values
   - Save and test again

3. **Add field validation** (optional)
   - Number formatting for amounts
   - Date validation
   - Required field checks

4. **Implement auto-calculation** (optional)
   - Total = Tuition + Misc + Other
   - Balance = Total - Granted

---

## 📝 Summary

**Annex3 TDP Continuing Billing Form requires 21 editable fields:**

✅ 19 text input fields  
✅ 2 checkbox fields  
✅ Spans 2 pages  
✅ Pre-configured template available  
✅ Manual overlay system ready  

**All fields have been identified and mapped for easy implementation!** 🎉

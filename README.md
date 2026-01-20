<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Assignment Cover PDF</title>
    <link rel="stylesheet" href="style.css">

    <!-- jsPDF CDN -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
</head>
<body>

<div class="container">
    <h2>Assignment Cover Page</h2>

    <label>Assignment On</label>
    <input type="text" id="assignmentOn">

    <label>Course Title</label>
    <select id="courseTitle">
        <option>Select</option>
        <option>Computer Architecture</option>
        <option>Data Structures</option>
        <option>Operating Systems</option>
    </select>

    <label>Course Code</label>
    <select id="courseCode">
        <option>Select</option>
        <option>CSE-201</option>
        <option>CSE-203</option>
        <option>CSE-205</option>
    </select>

    <label>Submitted To</label>
    <select id="submittedTo">
        <option>Select</option>
        <option>Dr. A. Rahman</option>
        <option>Prof. S. Ahmed</option>
    </select>

    <label>Submitted By</label>
    <input type="text" id="submittedBy">

    <label>Batch</label>
    <input type="text" id="batch">

    <label>Section</label>
    <input type="text" id="section">

    <label>ID</label>
    <input type="text" id="studentId">

    <label>Department</label>
    <select id="department">
        <option>Select</option>
        <option>CSE</option>
        <option>EEE</option>
        <option>BBA</option>
    </select>

    <label>Submission Date</label>
    <input type="date" id="submissionDate">

    <button onclick="generatePDF()">Generate PDF</button>
</div>

<script src="script.js"></script>
</body>
</html>





css 
body {
    font-family: Arial, sans-serif;
    background: #f4f7fb;
}

.container {
    max-width: 400px;
    margin: 20px auto;
    background: white;
    padding: 20px;
    border-radius: 8px;
    border-top: 5px solid #e53935;
}

h2 {
    text-align: center;
    color: #1e88e5;
}

label {
    display: block;
    margin-top: 10px;
    font-weight: bold;
}

input, select {
    width: 100%;
    padding: 8px;
    margin-top: 5px;
}

button {
    margin-top: 15px;
    width: 100%;
    padding: 10px;
    background: #1e88e5;
    color: white;
    border: none;
    font-size: 16px;
    cursor: pointer;
}

button:hover {
    background: #1565c0;
}





js 
function generatePDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Get values
    const assignmentOn = document.getElementById("assignmentOn").value;
    const courseTitle = document.getElementById("courseTitle").value;
    const courseCode = document.getElementById("courseCode").value;
    const submittedTo = document.getElementById("submittedTo").value;
    const submittedBy = document.getElementById("submittedBy").value;
    const batch = document.getElementById("batch").value;
    const section = document.getElementById("section").value;
    const studentId = document.getElementById("studentId").value;
    const department = document.getElementById("department").value;
    const submissionDate = document.getElementById("submissionDate").value;

    // Title
    doc.setFontSize(18);
    doc.text("ASSIGNMENT", 105, 20, { align: "center" });

    doc.setFontSize(14);
    doc.text("Assignment On:", 20, 40);
    doc.text(assignmentOn, 80, 40);

    doc.text("Course Title:", 20, 55);
    doc.text(courseTitle, 80, 55);

    doc.text("Course Code:", 20, 65);
    doc.text(courseCode, 80, 65);

    doc.text("Submitted To:", 20, 75);
    doc.text(submittedTo, 80, 75);

    doc.line(20, 85, 190, 85);

    doc.text("Submitted By:", 20, 100);
    doc.text(submittedBy, 80, 100);

    doc.text("ID:", 20, 110);
    doc.text(studentId, 80, 110);

    doc.text("Batch:", 20, 120);
    doc.text(batch, 80, 120);

    doc.text("Section:", 20, 130);
    doc.text(section, 80, 130);

    doc.text("Department:", 20, 140);
    doc.text(department, 80, 140);

    doc.text("Submission Date:", 20, 150);
    doc.text(submissionDate, 80, 150);

    // Save PDF
    doc.save("Assignment_Cover.pdf");
}

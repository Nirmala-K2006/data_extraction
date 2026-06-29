document.getElementById('extractBtn').addEventListener('click', async () => {
    const files = document.getElementById('fileInput').files;
    const textDisplay = document.getElementById('textDisplay');
    let allText = '';

    if (!files.length) {
        textDisplay.textContent = 'Please select at least one file.';
        return;
    }

    textDisplay.textContent = 'Extracting text...';

    for (const file of files) {
        const ext = file.name.split('.').pop().toLowerCase();

        if (ext === 'pdf') {
            try {
                const pdfText = await extractPDFText(file);
                const cleanedText = cleanText(pdfText); // Apply cleaning to PDF text
                allText += `\n--- ${file.name} ---\n${cleanedText}\n`;
            } catch (error) {
                allText += `\n--- ${file.name} ---\nError extracting PDF text: ${error.message}\n`;
            }
        } else if (ext === 'txt') {
            try {
                const text = await file.text();
                const cleanedText = cleanText(text); // Apply cleaning to TXT text
                allText += `\n--- ${file.name} ---\n${cleanedText}\n`;
            } catch (error) {
                allText += `\n--- ${file.name} ---\nError reading text file: ${error.message}\n`;
            }
        } else if (['jpg', 'jpeg', 'png'].includes(ext)) {
            const objectURL = URL.createObjectURL(file);
            try {
                const imageResult = await Tesseract.recognize(objectURL, 'eng');
                const cleanedText = cleanOCRText(imageResult.data.text);
                allText += `\n--- ${file.name} (Image) ---\n${cleanedText}\n`;
            } catch (error) {
                allText += `\n--- ${file.name} (Image) ---\nError extracting image text: ${error.message}\n`;
            } finally {
                URL.revokeObjectURL(objectURL);
            }
        } else {
            allText += `\n--- ${file.name} ---\nUnsupported file type.\n`;
        }
    }

    textDisplay.textContent = allText.trim();
    document.getElementById('downloadBtn').style.display = 'block';
});

function cleanOCRText(text) {
    return text
        .replace(/\r?\n|\r/g, ' ') // remove line breaks
        .replace(/\s{2,}/g, ' ')   // collapse multiple spaces
        .replace(/(Name|Email|Date of Birth|Phone Number|Address):/gi, '\n$1:') // enforce line breaks before labels
        .replace(/Person\s*\d+/gi, '\nPerson:') // normalize person markers
        .trim();
}

function cleanText(text) {
    return text
        .replace(/\r?\n|\r/g, ' ') // remove line breaks
        .replace(/\s{2,}/g, ' ')   // collapse multiple spaces
        .replace(/(Name|Email|Date of Birth|Phone Number|Address):/gi, '\n$1:') // enforce line breaks before labels
        .replace(/Person\s*\d+/gi, '\nPerson:') // normalize person markers
        .trim();
}

async function extractPDFText(file) {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
        reader.onload = async () => {
            try {
                const pdf = await pdfjsLib.getDocument({ data: reader.result }).promise;
                let text = '';
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();
                    const pageText = content.items.map(item => item.str).join(' ');
                    text += pageText + '\n';
                }
                resolve(text);
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsArrayBuffer(file);
    });
}

document.getElementById('downloadBtn').addEventListener('click', () => {
    const rawText = document.getElementById('textDisplay').textContent;

    // Robust splitting for OCR and malformed Person markers
    const people = rawText.split(/(?:\n|^)Person[:\s]*\d*/i).filter(p => p.trim());

    const rows = [['Name', 'Email', 'DOB', 'Phone', 'Address']];

    people.forEach(entry => {
        const name = (entry.match(/Name:\s*(.+?)(?=\s*(Email:|Date of Birth:|Phone Number:|Address:|$))/i) || [])[1]?.trim() || '';
        const email = (entry.match(/Email:\s*(.+?)(?=\s*(Date of Birth:|Phone Number:|Address:|$))/i) || [])[1]?.trim() || '';
        const dob = (entry.match(/Date of Birth:\s*(.+?)(?=\s*(Phone Number:|Address:|$))/i) || [])[1]?.trim() || '';
        const phone = (entry.match(/Phone Number:\s*(.+?)(?=\s*(Address:|$))/i) || [])[1]?.trim() || '';
        const address = (entry.match(/Address:\s*(.+)/i) || [])[1]?.trim() || '';

        rows.push([name, email, dob, phone, address]);
    });

    // Sort by name
    rows.splice(1, rows.length - 1, ...rows.slice(1).sort((a, b) => a[0].localeCompare(b[0])));

    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'People');
    XLSX.writeFile(workbook, 'Extracted_People_Details.xlsx');
});

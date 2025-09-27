const express = require('express');
const router = express.Router();
const Account = require('../models/Account'); // Import your Account model
const PDFDocument = require('pdfkit'); 
// Middleware to ensure user is authenticated
function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) return next();
    res.redirect('/login');
}

// GET: Render Accounts Page
const mongoose = require('mongoose');

router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    let userAccount = await Account.findOne({ userId });

    if (!userAccount) {
      // Automatically create a new empty account
      userAccount = new Account({
        userId,
        userName: req.user.username,
        userEmail: req.user.email,
        balance: 0,
        transactions: []
      });
      await userAccount.save();
    }

    const currentTransactions = req.session.currentTransactions || [];
req.session.currentTransactions = []; // Clear after use
res.render('accounts', { userAccount, currentTransactions });

  } catch (err) {
    console.error("Error fetching or creating account:", err);
    res.status(500).send("Server error");
  }
});

// POST: Save Account Data
router.post('/save-account', ensureAuthenticated, async (req, res) => {
  try {
    let balance = Number(req.body.balance);
    let transactions = req.body.transactions;

    // If transactions is a single object (not array), wrap it
    if (transactions && !Array.isArray(transactions)) {
      transactions = [transactions];
    }

    // Sanitize and validate transactions
    const cleanedTransactions = Array.isArray(transactions)
    ? transactions.map(t => ({
        description: t.description?.trim(),
        amount: Number(t.amount),
        date: t.date ? new Date(t.date) : new Date(), // convert string or set current date
        id: t.id || new mongoose.Types.ObjectId().toString()
      })).filter(t => t.description && !isNaN(t.amount) && t.amount > 0)
    : [];
  

    let account = await Account.findOne({ userId: req.user._id });

    if (!account) {
      // Create new account
      account = new Account({
        userId: req.user._id,
        userName: req.user.username,
        userEmail: req.user.email,
        balance,
        transactions: cleanedTransactions
      });
    } else {
      // Update existing account
      account.balance = balance;
      account.transactions.push(...cleanedTransactions);
      req.session.currentTransactions = cleanedTransactions;

    }

    await account.save();
    res.status(200).json({ message: "Account data saved!" });
  } catch (err) {
    console.error("Error saving account data:", err);
    res.status(500).json({ message: "Error saving account data." });
  }
});

// Show all saved transactions for the user
// router.get('/transactions', ensureAuthenticated, async (req, res) => {
//   try {
//     const account = await Account.findOne({ userId: req.user._id });
//     const transactions = (account?.transactions || []).sort((a, b) => new Date(b.date) - new Date(a.date));
//     res.render('transactions', { transactions, userName: account.userName });
//   } catch (err) {
//     console.error("Error loading transactions:", err);
//     res.status(500).send("Error loading transactions.");
//   }
// });
router.get('/transactions', ensureAuthenticated, async (req, res) => {
  try {
    const account = await Account.findOne({ userId: req.user._id });
    const transactions = (account?.transactions || []).sort((a, b) => {
      if (!a.date && !b.date) return 0;  // both missing dates
      if (!a.date) return 1;             // a goes after b
      if (!b.date) return -1;            // b goes after a
      return new Date(b.date) - new Date(a.date); // newest date-time first
    });
    res.render('transactions', { transactions, userName: account.userName });
  } catch (err) {
    console.error("Error loading transactions:", err);
    res.status(500).send("Error loading transactions.");
  }
});




const fs = require('fs');

const path = require('path');

// router.get('/transactions/export-pdf', ensureAuthenticated, async (req, res) => {
//   try {
//     const account = await Account.findOne({ userId: req.user._id });
//     const transactions = (account?.transactions || []).sort((a, b) => {
//       if (!a.date && !b.date) return 0;
//       if (!a.date) return 1;
//       if (!b.date) return -1;
//       return new Date(b.date) - new Date(a.date);
//     });

//     const user = req.user;

//     const doc = new PDFDocument({ margin: 50, bufferPages: true });
//     res.setHeader('Content-disposition', 'attachment; filename="transactions.pdf"');
//     res.setHeader('Content-type', 'application/pdf');
//     doc.pipe(res);
//     const fs = require('fs');
//     const path = require('path');
//     const headerImagePath = path.join(__dirname, 'public/images', 'logobg.jpeg'); // Place your header image inside 'assets' folder
//     if (fs.existsSync(headerImagePath)) {
//       doc.image(headerImagePath, 220, 10, { width: 150 });
//       doc.moveDown(2.5); // Adjust spacing after image
//     }

//     // Insert watermark background
//     const watermarkImagePath = path.join(__dirname, 'public/images', 'logobg.jpeg'); // Place your watermark image inside 'assets' folder
//     if (fs.existsSync(watermarkImagePath)) {
//       const pages = doc.bufferedPageRange(); // => { start: 0, count: 1 }
//       for (let i = pages.start; i < pages.start + pages.count; i++) {
//         doc.switchToPage(i);
//         doc.image(watermarkImagePath, 100, 200, { width: 400, opacity: 0.1 }); // Light opacity
//       }
//     }

//     // ===== Heading =====
//     doc.fontSize(26).fillColor('#0a0a23').text('ExpanseEase', { align: 'center', underline: true });
//     doc.moveDown(1.5);

//     // ===== Statement Generation Date =====
//     const generatedOn = new Date().toLocaleString('en-GB', {
//       day: '2-digit',
//       month: 'short',
//       year: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit',
//       hour12: true
//     });
//     doc.fontSize(10).fillColor('gray').text(`Statement Generated On: ${generatedOn}`, { align: 'right' });
//     doc.moveDown(1.5);

//     // ===== User Details =====
//     doc.fontSize(12).fillColor('black').font('Helvetica-Bold').text('Account Holder Details', { underline: true });
//     doc.moveDown(0.5);

//     doc.font('Helvetica').fontSize(11);
//     doc.text(`Username: ${user.username || 'N/A'}`);
//     doc.text(`Email: ${user.email || 'N/A'}`);
//     doc.text(`Phone Number: ${user.phoneNo || 'N/A'}`);
//     doc.moveDown(2);

//     // ===== Table Layout =====
//     const tableTop = doc.y;
//     const noX = 50;
//     const descX = 90;
//     const amountX = 360;
//     const dateX = 460;
//     const rowHeight = 25;

//     // Table Headers
//     doc.font('Helvetica-Bold').fontSize(12).fillColor('black');
//     doc.rect(40, tableTop - 5, 520, 25).fillAndStroke('#e6e6e6', '#000');

//     doc.fillColor('black').text('No.', noX, tableTop, { width: 30, align: 'left' });
//     doc.text('Description', descX, tableTop, { width: 250, align: 'left' });
//     doc.text('Amount (₹)', amountX, tableTop, { width: 80, align: 'right' });
//     doc.text('Date', dateX, tableTop, { width: 100, align: 'left' });

//     doc.font('Helvetica').fontSize(10);

//     // Utility to truncate long text
//     function truncateText(text, maxLength) {
//       return text.length > maxLength ? text.substring(0, maxLength - 3) + '...' : text;
//     }

//     // Table Rows
//     let positionY = tableTop + 30;
//     let index = 1;

//     transactions.forEach(t => {
//       if (positionY > 700) {
//         doc.addPage();
//         positionY = 50;
//       }

//       // Zebra striping
//       if (index % 2 === 0) {
//         doc.rect(40, positionY - 5, 520, rowHeight).fill('#f2f2f2').stroke();
//       } else {
//         doc.rect(40, positionY - 5, 520, rowHeight).stroke();
//       }

//       const truncatedDesc = truncateText(t.description || 'No Description', 40);

//       doc.fillColor('black');
//       doc.text(index, noX, positionY, { width: 30, align: 'left' });
//       doc.text(truncatedDesc, descX, positionY, { width: 250, align: 'left' });
//       doc.text((t.amount?.toFixed(2) || '0.00'), amountX, positionY, { width: 80, align: 'right' });

//       if (t.date) {
//         doc.text(new Date(t.date).toLocaleString('en-GB', {
//           day: '2-digit',
//           month: 'short',
//           year: 'numeric',
//           hour: '2-digit',
//           minute: '2-digit',
//           hour12: true
//         }), dateX, positionY, { width: 100, align: 'left' });
//       } else {
//         doc.text('No Date', dateX, positionY, { width: 100, align: 'left' });
//       }

//       positionY += rowHeight;
//       index++;
//     });

//     // ===== Footer Text Below the Table =====
//     doc.moveDown(2); // Add some spacing before the footer text
//     const footerText = 'www.expanseEase.com | All rights reserved';
//     const footerWidth = doc.widthOfString(footerText); // Calculate the width of the footer text
//     const centerX = (doc.page.width - footerWidth) / 2; // Calculate the X position to center the text
//     doc.fontSize(10).fillColor('gray').text(footerText, centerX, doc.y);


//     doc.end();
//   } catch (err) {
//     console.error("Error exporting transactions to PDF:", err);
//     res.status(500).send("Error exporting to PDF.");
//   }
// });









//   module.exports = router;
router.get('/transactions/export-pdf', ensureAuthenticated, async (req, res) => {
  try {
    const account = await Account.findOne({ userId: req.user._id });
    const transactions = (account?.transactions || []).sort((a, b) => {
      if (!a.date && !b.date) return 0;
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(b.date) - new Date(a.date);
    });

    const user = req.user;

    const PDFDocument = require('pdfkit'); // ⭐ Ensure imported
    const fs = require('fs');
    const path = require('path');

    const doc = new PDFDocument({ margin: 50, bufferPages: true });

    res.setHeader('Content-disposition', 'attachment; filename="transactions.pdf"');
    res.setHeader('Content-type', 'application/pdf');

    // ⭐ Load images BEFORE piping
    const headerImagePath = path.join(__dirname, '../public/images/logobg.jpg');
    const watermarkImagePath = path.join(__dirname, '../public/images/watermark.jpg');
    const headerImageExists = fs.existsSync(headerImagePath);
    const watermarkImageExists = fs.existsSync(watermarkImagePath);

    doc.pipe(res); // ⭐ Now pipe AFTER loading images

    // ===== Insert watermark only =====
    function addWatermark(docInstance) {
      // if (watermarkImageExists) {
      //   docInstance.image(watermarkImagePath, 150, 250, { width: 300, opacity : 0.005});
      // }
      if (watermarkImageExists) {
        docInstance.save();           // Save settings
        docInstance.opacity(0.1);     // Low opacity
        docInstance.image(watermarkImagePath, 150, 250, { width: 300 });
        docInstance.restore();         // Restore settings
      }
    }

    // ===== Insert header image only on first page =====
    if (headerImageExists) {
      doc.image(headerImagePath, 220, 50, { width: 200 }); // ⭐ Header logo first page only
      doc.moveDown(5); // Space after logo
    }

    addWatermark(doc); // ⭐ Always watermark

    // ===== Heading =====
    // doc.fontSize(26).fillColor('#0a0a23').text('ExpanseEase', { align: 'center', underline: true });
    // doc.moveDown(1.5);

    // ===== Statement Generation Date =====
    const generatedOn = new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    doc.fontSize(10).fillColor('gray').text(`Statement Generated On: ${generatedOn}`, { align: 'right' });
    doc.moveDown(1.5);

    // ===== User Details =====
    doc.fontSize(12).fillColor('black').font('Helvetica-Bold').text('Account Holder Details', { underline: true });
    doc.moveDown(0.5);

    doc.font('Helvetica').fontSize(11);
    doc.text(`Username: ${user.username || 'N/A'}`);
    doc.text(`Email: ${user.email || 'N/A'}`);
    doc.text(`Phone Number: ${user.phoneNo || 'N/A'}`);
    doc.moveDown(2);

    // ===== Table Layout =====
    const tableTop = doc.y;
    const noX = 50;
    const descX = 90;
    const amountX = 360;
    const dateX = 460;
    const rowHeight = 25;

    // Table Headers
    doc.font('Helvetica-Bold').fontSize(12).fillColor('black');
    doc.rect(40, tableTop - 5, 520, 25).fillAndStroke('#e6e6e6', '#000');

    doc.fillColor('black').text('No.', noX, tableTop, { width: 30, align: 'left' });
    doc.text('Description', descX, tableTop, { width: 250, align: 'left' });
    doc.text('Amount (INR)', amountX, tableTop, { width: 80, align: 'right' });
    doc.text('Date', dateX, tableTop, { width: 100, align: 'left' });

    doc.font('Helvetica').fontSize(10);

    function truncateText(text, maxLength) {
      return text.length > maxLength ? text.substring(0, maxLength - 3) + '...' : text;
    }

    // Table Rows
    let positionY = tableTop + 30;
    let index = 1;

    transactions.forEach(t => {
      if (positionY > 700) {
        doc.addPage();
        addWatermark(doc); // ⭐ Only watermark on new pages (no header)
        positionY = 50; // ⭐ Start higher (no logo)
      }

      doc.strokeColor('grey').rect(40, positionY - 5, 520, rowHeight).stroke();

      //doc.rect(40, positionY - 5, 520, rowHeight).stroke();
      const truncatedDesc = truncateText(t.description || 'No Description', 40);

      doc.fillColor('black');
      doc.text(index, noX, positionY, { width: 30, align: 'left' });
      doc.text(truncatedDesc, descX, positionY, { width: 250, align: 'left' });
      doc.text((t.amount?.toFixed(2) || '0.00'), amountX, positionY, { width: 80, align: 'right' });

      if (t.date) {
        doc.text(new Date(t.date).toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }), dateX, positionY, { width: 100, align: 'left' });
      } else {
        doc.text('No Date', dateX, positionY, { width: 100, align: 'left' });
      }

      positionY += rowHeight;
      index++;
    });

    // ===== Footer =====
    doc.moveDown(2);
    const footerText = 'www.expanseEase.com | All rights reserved';
    const footerWidth = doc.widthOfString(footerText);
    const centerX = (doc.page.width - footerWidth) / 2;
    doc.fontSize(10).fillColor('black').text(footerText, centerX, doc.y);

    doc.end();
  } catch (err) {
    console.error("Error exporting transactions to PDF:", err);
    res.status(500).send("Error exporting to PDF.");
  }
});

module.exports = router;

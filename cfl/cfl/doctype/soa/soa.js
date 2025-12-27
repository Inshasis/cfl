// Copyright (c) 2025, Hidayat and contributors
// For license information, please see license.txt

// frappe.ui.form.on('SOA', {
// 	// refresh: function(frm) {

// 	// }
// });

// frappe.ui.form.on('SOA', {
//     refresh(frm) {
//         frm.add_custom_button(__('Fetch Invoices'), function() {
//             if (!frm.doc.customer) {
//                 frappe.msgprint(__('Please select a customer first.'));
//                 return;
//             }
//             fetch_customer_invoices(frm);
//         });
//     }
// });

// function fetch_customer_invoices(frm) {
//     frappe.call({
//         method: 'frappe.client.get_list',
//         args: {
//             doctype: 'Sales Invoice',
//             filters: {
//                 customer: frm.doc.customer,
//                 docstatus: 1,
//                 outstanding_amount: ['>', 0]
//             },
//             fields: ['name', 'posting_date', 'outstanding_amount', 'due_date', 'po_no']
//         },
//         callback: function(r) {
//             if (r.message) {
//                 frm.clear_table('invoice');

//                 r.message.forEach(invoice => {
//                     let row = frm.add_child('invoice');
//                     row.invoice_no = invoice.name;
//                     row.date = invoice.posting_date;
//                     row.invoice_value = invoice.outstanding_amount;
//                     row.due_on = invoice.due_date;
//                     row.po_no = invoice.po_no;

//                     // accCalculate overdue days
//                     let dueDate = new Date(invoice.due_date);
//                     let today = new Date();
//                     let timeDiff = dueDate.getTime() - today.getTime();
//                     let overdueDays = Math.ceil(timeDiff / (1000 * 3600 * 24));

//                     row.overdue_days = (overdueDays < 0 ? Math.abs(overdueDays) : 0) + " Days";
//                 });

//                 frm.refresh_field('invoice');
//                 frm.save();
//             }
//         }
//     });
// }

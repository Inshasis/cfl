frappe.ui.form.on('Landed Cost Voucher', {
    custom_sales_per: function (frm) {
        frm.doc.items.forEach(function (row) {
            frappe.model.set_value(row.doctype, row.name, 'custom_selling_price', frm.doc.custom_sales_per);
        });
    },
    validate: function (frm) {
        frm.doc.items.forEach(function (row) {
            // Calculate base rate per unit (item rate + charges per unit)
            let base_rate = row.rate + (row.applicable_charges / row.qty);
            
            // Calculate the selling price based on percentage
            // If custom_selling_price is a percentage (like 15 for 15%)
            let selling_price = (base_rate * row.custom_selling_price / 100);
            
            let total = base_rate + selling_price
            // If you actually want to subtract the percentage:
            // let selling_price = base_rate * (1 - (row.custom_selling_price / 100));
            
            frappe.model.set_value(row.doctype, row.name, 'custom_total_price', total);
        });
    }
});


// frappe.ui.form.on('Landed Cost Voucher', {
//     custom_sales_per: function (frm) {
//         frm.doc.items.forEach(function (row) {
//             frappe.model.set_value(row.doctype, row.name, 'custom_selling_price', frm.doc.custom_sales_per);
//         });
//     },
//     validate: function (frm) {
//         frm.doc.items.forEach(function (row) {
//             let total = (row.rate) + (row.applicable_charges / row.qty) * (1 + row.custom_selling_price / 100);
//             frappe.model.set_value(row.doctype, row.name, 'custom_total_price', total);
//         });
//     }
// });

// Add this code to your Purchase Receipt custom script

frappe.ui.form.on('Purchase Receipt', {
    validate: function(frm) {
        // Validate all items when the form is saved/submitted
        if (frm.doc.items) {
            frm.doc.items.forEach(item => {
                update_customer_from_po_in_validate(frm, item);
            });
        }
    }
});

frappe.ui.form.on('Purchase Receipt Item', {
    purchase_order: function(frm, cdt, cdn) {
        update_customer_from_po(frm, cdt, cdn);
    },
    
    item_code: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        if (row.purchase_order) {
            update_customer_from_po(frm, cdt, cdn);
        }
    }
});

// Common function to update customer from PO (for real-time updates)
function update_customer_from_po(frm, cdt, cdn) {
    let row = locals[cdt][cdn];
    if (row.purchase_order && row.item_code) {
        frappe.call({
            method: 'cfl.api.get_customer_details_from_po',
            args: {
                purchase_order: row.purchase_order,
                item_code: row.item_code
            },
            callback: function(r) {
                if (!r.message) return;
                
                let updates = {};
                if (r.message.custom_so_customer !== row.custom_customer) {
                    updates.custom_customer = r.message.custom_so_customer;
                }
                if (r.message.custom_so_customer_name !== row.custom_customer_name) {
                    updates.custom_customer_name = r.message.custom_so_customer_name;
                }
                
                if (Object.keys(updates).length > 0) {
                    frappe.model.set_value(cdt, cdn, updates).then(() => {
                        frm.refresh_field('items');
                    });
                }
            }
        });
    }
}

// Function specifically for validate trigger (no UI updates)
function update_customer_from_po_in_validate(frm, item) {
    if (item.purchase_order && item.item_code) {
        // Use synchronous call for validate
        var customer_details = frappe.call({
            method: 'cfl.api.get_customer_details_from_po',
            args: {
                purchase_order: item.purchase_order,
                item_code: item.item_code
            },
            async: false
        }).responseJSON.message;
        
        if (customer_details) {
            if (customer_details.custom_so_customer !== item.custom_customer) {
                item.custom_customer = customer_details.custom_so_customer;
            }
            if (customer_details.custom_so_customer_name !== item.custom_customer_name) {
                item.custom_customer_name = customer_details.custom_so_customer_name;
            }
        }
    }
}

// frappe.ui.form.on('Purchase Receipt Item', {  
//     purchase_order(frm, cdt, cdn) {     
//         let row = locals[cdt][cdn];
//         console.log(row.purchase_order);
//         if (row.purchase_order) {
//             frappe.db.get_value('Purchase Order Item', {
//                 parent: row.purchase_order,  
//                 item_code: row.item_code
//             }, 'so_customer_name', null, { enqueue: true })
//             .then(r => {
//                 if (r.message && r.message.so_customer_name) {
//                     frappe.model.set_value(cdt, cdn, 'custom_customer', r.message.so_customer_name);
//                 }
//             });
//         }
//     }
// });
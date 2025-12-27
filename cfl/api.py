import frappe

@frappe.whitelist()
def get_customer_details_from_po(purchase_order, item_code):
    if not frappe.has_permission("Purchase Order", "read", purchase_order):
        frappe.throw("No permission for Purchase Order", frappe.PermissionError)
    
    customer_details = frappe.db.get_value(
        "Purchase Order Item",
        {
            "parent": purchase_order,
            "item_code": item_code
        },
        ["custom_so_customer", "custom_so_customer_name"],
        as_dict=True
    )
    
    return customer_details
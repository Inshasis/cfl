import frappe

def validate(self):
    for item in self.items:
        if item.purchase_order and item.item_code:
            po_item = frappe.db.get_value("Purchase Order Item", 
                {
                    "parent": item.purchase_order,
                    "item_code": item.item_code
                },
                ["custom_so_customer", "custom_so_customer_name"],
                as_dict=True
            )
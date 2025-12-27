// Copyright (c) 2025, Hidayatali and contributors
// For license information, please see license.txt

frappe.query_reports["Stock Audit"] = {
    "filters": [
        {
            fieldname: "item_code",
            label: "Item Code",
            fieldtype: "Link",
            options: "Item",
            reqd: 0
        },
        {
            fieldname: "warehouse",
            label: "Warehouse",
            fieldtype: "Link",
            options: "Warehouse",
            reqd: 0
        }
    ]
};


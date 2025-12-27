# Copyright (c) 2025, Hidayatali and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from datetime import datetime

def execute(filters=None):
    columns = get_columns()
    data = get_data(filters)
    return columns, data

def get_columns():
    columns = [
        {
            "label": _("Item Code"),
            "fieldname": "item_code",
            "fieldtype": "Link",
            "options": "Item",
            "width": 150
        },
        {
            "label": _("Item Name"),
            "fieldname": "item_name",
            "fieldtype": "Data",
            "width": 300
        },
        {
            "label": _("Brand"),
            "fieldname": "brand",
            "fieldtype": "Link",
            "options": "Brand",
            "width": 150
        },
        {
            "label": _("Item Group"),
            "fieldname": "item_group",
            "fieldtype": "Link",
            "options": "Item Group",
            "width": 150
        },
        {
            "label": _("Available Stock"),
            "fieldname": "available_stock",
            "fieldtype": "Float",
            "width": 150
        },
        {
            "label": _("Total Units Sold"),
            "fieldname": "total_units_sold",
            "fieldtype": "Float",
            "width": 135
        },
        {
            "label": _("Number of Days"),
            "fieldname": "no_of_days",
            "fieldtype": "Int",
            "width": 135
        },
        {
            "label": _("Fast Moving Items"),
            "fieldname": "fast_moving_items",
            "fieldtype": "Float",
            "width": 170,
            "precision": 2
        }
    ]
    return columns

def get_data(filters):
    # Calculate number of days between from_date and to_date
    from_date = datetime.strptime(filters.from_date, "%Y-%m-%d")
    to_date = datetime.strptime(filters.to_date, "%Y-%m-%d")
    no_of_days = (to_date - from_date).days + 1  # +1 to include both start and end dates
    
    conditions = "AND dn.posting_date BETWEEN %(from_date)s AND %(to_date)s"
    
    if filters.get("item_group"):
        conditions += " AND dni.item_group = %(item_group)s"
    if filters.get("brand"):
        conditions += " AND dni.brand = %(brand)s"
    
    # Get total units sold for each item in the date range
    data = frappe.db.sql(f"""
        SELECT 
            dni.item_code,
            dni.item_name,
            dni.brand,
            dni.item_group,
            SUM(dni.qty) as total_units_sold
        FROM 
            `tabDelivery Note Item` dni
        JOIN 
            `tabDelivery Note` dn ON dni.parent = dn.name
        WHERE 
            dn.docstatus = 1
            {conditions}
        GROUP BY 
            dni.item_code, dni.item_name, dni.brand, dni.item_group
        ORDER BY 
            total_units_sold DESC
    """, filters, as_dict=1)
    
    # Get available stock for each item
    for item in data:
        # Calculate fast moving items
        item["no_of_days"] = no_of_days
        item["fast_moving_items"] = item["total_units_sold"] / no_of_days if no_of_days > 0 else 0
        
        # Get available stock
        stock_filters = {"item_code": item["item_code"]}
        if filters.get("warehouse"):
            stock_filters["warehouse"] = filters["warehouse"]
        
        available_stock = frappe.db.sql("""
            SELECT SUM(actual_qty) 
            FROM `tabBin` 
            WHERE item_code = %(item_code)s
            {warehouse_condition}
        """.format(
            warehouse_condition="AND warehouse = %(warehouse)s" if filters.get("warehouse") else ""
        ), stock_filters)
        
        item["available_stock"] = available_stock[0][0] if available_stock and available_stock[0][0] else 0
    
    return data
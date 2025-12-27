# Copyright (c) 2025, Hidayatali and contributors
# For license information, please see license.txt

import frappe

def execute(filters=None):
	filters = filters or {}

	columns = [
		{"label": "Item Code", "fieldname": "item_code", "fieldtype": "Link", "options": "Item", "width": 150},
		{"label": "Item Name", "fieldname": "item_name", "fieldtype": "Data", "width": 300},
		{"label": "Item Group", "fieldname": "item_group", "fieldtype": "Link", "options": "Item Group", "width": 140},
		{"label": "Warehouse", "fieldname": "warehouse", "fieldtype": "Link", "options": "Warehouse", "width": 200},
		{"label": "Actual Qty", "fieldname": "actual_qty", "fieldtype": "Float", "width": 130},
		{"label": "Valuation Rate", "fieldname": "valuation_rate", "fieldtype": "Currency", "width": 135},
		{"label": "Stock Value", "fieldname": "stock_value", "fieldtype": "Currency", "width": 150},
	]

	conditions = ""
	values = {}

	if filters.get("item_code"):
		conditions += " AND bin.item_code = %(item_code)s"
		values["item_code"] = filters.get("item_code")

	if filters.get("warehouse"):
		conditions += " AND bin.warehouse = %(warehouse)s"
		values["warehouse"] = filters.get("warehouse")

	data = frappe.db.sql(
		f"""
		SELECT
			bin.item_code,
			i.item_name,
			i.item_group,
			bin.warehouse,
			bin.actual_qty,
			bin.valuation_rate,
			(bin.actual_qty * bin.valuation_rate) AS stock_value
		FROM `tabBin` bin
		LEFT JOIN `tabItem` i ON i.name = bin.item_code
		WHERE 1=1 {conditions}
		ORDER BY bin.item_code, bin.warehouse
		""",
		values,
		as_dict=True,
	)

	last_item = None
	for row in data:
		# keep original item code (hidden field)
		row["base_item_code"] = row.get("item_code")

		if row.get("item_code") == last_item:
			row["item_code"] = ""
			row["item_name"] = ""
			row["item_group"] = ""
		else:
			last_item = row.get("item_code")


	return columns, data


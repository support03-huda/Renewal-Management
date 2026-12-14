# Last edited: 2026-12-14
# Copyright (c) 2026, huda and contributors
# For license information, please see license.txt

"""2026-12-14: seed the daily summary's greeting and closing line on existing sites (only if empty)."""

import frappe


def execute():
	for field, value in (("summary_greeting", "Good morning,"), ("summary_closing", "Have a nice day!")):
		if not frappe.db.get_single_value("Renewal Settings", field):
			frappe.db.set_single_value("Renewal Settings", field, value)

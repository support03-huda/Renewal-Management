# Last edited: 2026-12-14
# Copyright (c) 2026, huda and contributors
# For license information, please see license.txt

"""2026-12-14: seed the daily summary settings on existing sites.

- Daily Summary Time = 06:00 (was fixed at 09:00 in hooks.py), only if empty.
- Last Daily Run = today, so the deploy day does not get a second summary.
- Greeting = "Good morning, have a nice day!" (rule: every daily report starts with it); the old
  default greeting/closing pair is replaced only if nobody changed it.
"""

import frappe
from frappe.utils import today


def execute():
	# 2026-12-14: seed values for Renewal Settings (editable afterwards from the screen)
	if not frappe.db.get_single_value("Renewal Settings", "daily_run_time"):
		frappe.db.set_single_value("Renewal Settings", "daily_run_time", "06:00:00")
	frappe.db.set_single_value("Renewal Settings", "last_daily_run", today())  # 2026-12-14: no repeat today

	# 2026-12-14: old seeded pair -> new single greeting line
	greeting = frappe.db.get_single_value("Renewal Settings", "summary_greeting")
	closing = frappe.db.get_single_value("Renewal Settings", "summary_closing")
	if greeting in (None, "", "Good morning,"):
		frappe.db.set_single_value("Renewal Settings", "summary_greeting", "Good morning, have a nice day!")
	if closing == "Have a nice day!":
		frappe.db.set_single_value("Renewal Settings", "summary_closing", "")

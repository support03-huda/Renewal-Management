// Last edited: 2026-11-21
// Copyright (c) 2026, huda and contributors
// For license information, please see license.txt

frappe.listview_settings["Renewal"] = {
	add_fields: ["status", "days_left"],
	get_indicator(doc) {
		const colour = { Active: "blue", Due: "orange", Expired: "red", Lost: "grey" }[doc.status];
		return [__(doc.status), colour, "status,=," + doc.status];
	},
	formatters: {
		// 2026-11-21: Stock / Sell shown as coloured pills (blue Stock, purple Sell), blank when not ticked
		is_stock(value) {
			return cint(value) ? `<span class="indicator-pill no-indicator-dot whitespace-nowrap blue">${__("Stock")}</span>` : "";
		},
		is_sell(value) {
			return cint(value) ? `<span class="indicator-pill no-indicator-dot whitespace-nowrap purple">${__("Sell")}</span>` : "";
		},
		days_left(value, df, doc) {
			// Same pill as the status indicator: red expired / today, orange <= 7, yellow <= 30, green later.
			if (doc.status === "Lost" || value === null || value === undefined || value === "") return "";
			const days = cint(value);
			const colour = days <= 0 ? "red" : days <= 7 ? "orange" : days <= 30 ? "yellow" : "green";
			const text = days < 0 ? __("{0} days ago", [-days]) : days === 0 ? __("Today") : __("{0} days", [days]);
			return `<span class="indicator-pill no-indicator-dot whitespace-nowrap ${colour}">${text}</span>`;
		},
	},
};

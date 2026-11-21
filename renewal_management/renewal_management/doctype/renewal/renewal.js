// Last edited: 2026-11-21
// Copyright (c) 2026, huda and contributors
// For license information, please see license.txt

frappe.ui.form.on("Renewal", {
	// 2026-11-21: Stock and Sell - only one can be ticked; ticking one unticks the other
	is_stock(frm) {
		if (frm.doc.is_stock && frm.doc.is_sell) frm.set_value("is_sell", 0);
	},
	is_sell(frm) {
		if (frm.doc.is_sell && frm.doc.is_stock) frm.set_value("is_stock", 0);
	},

	// 2026-11-21: bigger Stock / Sell tick boxes (runs on every form load, new forms too)
	onload_post_render() {
		big_stock_sell_ticks();
	},

	refresh(frm) {
		big_stock_sell_ticks();
		if (frm.is_new()) {
			if (!frm.doc.expiry_date) set_expiry(frm);
			return;
		}
		const open = frm.doc.status !== "Lost";

		if (open) {
			frm.add_custom_button(__("Renewed"), () => mark_renewed(frm), __("Mark As"));
			frm.add_custom_button(__("Lost"), () => mark_lost(frm), __("Mark As"));
			frm.add_custom_button(__("Send Reminder Now"), () =>
				frm.call("send_reminder_now").then((r) => {
					frappe.show_alert({ message: __("Reminder sent to {0}", [(r.message || []).join(", ")]), indicator: "green" });
					frm.reload_doc();
				})
			);
		}

		const colour = { Active: "blue", Due: "orange", Expired: "red", Lost: "grey" }[frm.doc.status];
		if (open) {
			const left = frm.doc.days_left;
			frm.dashboard.set_headline(left < 0
				? __("Expired {0} days ago", [-left])
				: __("{0} days left until expiry", [left]), colour);
		}
	},

	product_type(frm) {
		// Product name is normally the same as the type; keep a name the user typed.
		if (!frm.doc.product_name || frm.doc.product_name === frm._last_product_type) {
			frm.set_value("product_name", frm.doc.product_type);
		}
		frm._last_product_type = frm.doc.product_type;
	},

	start_date(frm) {
		set_expiry(frm);
	},

	billing_cycle(frm) {
		set_expiry(frm);
	},

	customer(frm) {
		// fetch_if_empty keeps old values; a new customer should replace them.
		if (!frm.doc.customer) return;
		frappe.db.get_value("Renewal Customer", frm.doc.customer, ["email", "mobile"]).then(({ message: c }) => {
			frm.set_value({ customer_email: c.email, mobile: c.mobile });
		});
	},
});

const CYCLE_MONTHS = { Monthly: 1, Quarterly: 3, "Half-Yearly": 6, Annually: 12 };

function set_expiry(frm) {
	// Renewal Date + billing cycle, e.g. 29-10-2026 Annually -> 29-10-2027. Custom: user enters it.
	const months = CYCLE_MONTHS[frm.doc.billing_cycle];
	if (frm.doc.start_date && months) {
		frm.set_value("expiry_date", frappe.datetime.add_months(frm.doc.start_date, months));
	}
}

function mark_renewed(frm) {
	// Renews this same record: expiry moves ahead, Renewed On is saved, history gets a line.
	const months = CYCLE_MONTHS[frm.doc.billing_cycle];
	frappe.prompt(
		[
			{ fieldname: "renewed_on", fieldtype: "Date", label: __("Renewed On"), default: frappe.datetime.get_today(), reqd: 1 },
			{
				fieldname: "new_expiry_date", fieldtype: "Date", label: __("New Expiry Date"), reqd: 1,
				default: months ? frappe.datetime.add_months(frm.doc.expiry_date, months) : null,
				description: __("Current expiry: {0}", [frappe.datetime.str_to_user(frm.doc.expiry_date)]),
			},
		],
		(values) =>
			frm.call("mark_renewed", values).then((r) => {
				frappe.show_alert({ message: __("Renewed. New expiry: {0}", [frappe.datetime.str_to_user(r.message)]), indicator: "green" });
				frm.reload_doc();
			}),
		__("Mark Renewed"), __("Renew")
	);
}

function mark_lost(frm) {
	frappe.prompt(
		[{ fieldname: "reason", fieldtype: "Small Text", label: __("Lost Reason") }],
		(values) => frm.call("mark_lost", { reason: values.reason }).then(() => frm.reload_doc()),
		__("Mark Lost"), __("Mark Lost")
	);
}

// 2026-11-21: Stock / Sell tick boxes and labels drawn larger than Frappe's default checkboxes
function big_stock_sell_ticks() {
	if (document.getElementById("renewal-stock-sell-style")) return;
	const f = '.frappe-control[data-fieldname="is_stock"], .frappe-control[data-fieldname="is_sell"]';
	$(`<style id="renewal-stock-sell-style">
		:is(${f}) input[type="checkbox"] {
			width: 22px !important;
			height: 22px !important;
			margin-right: 10px !important;
			cursor: pointer;
		}
		:is(${f}) .checkbox label { display: flex; align-items: center; }
		:is(${f}) .label-area { font-size: 16px !important; font-weight: 600; }

		/* 2026-11-21: each tick box in its own coloured box; the ticked one lights up
		   (blue Stock, purple Sell - same colours as the list pills) */
		:is(${f}) .checkbox {
			margin: 0;
			padding: 12px 16px;
			border-radius: 10px;
			border: 2px solid #D1D5DB;
			transition: background .15s, border-color .15s, box-shadow .15s;
		}
		.frappe-control[data-fieldname="is_stock"] .checkbox { border-color: #93C5FD; background: #EFF6FF; }
		.frappe-control[data-fieldname="is_sell"] .checkbox { border-color: #C4B5FD; background: #F5F3FF; }
		.frappe-control[data-fieldname="is_stock"] .checkbox:has(input:checked) {
			background: #DBEAFE; border-color: #2563EB; box-shadow: 0 0 0 3px #BFDBFE;
		}
		.frappe-control[data-fieldname="is_sell"] .checkbox:has(input:checked) {
			background: #EDE9FE; border-color: #7C3AED; box-shadow: 0 0 0 3px #DDD6FE;
		}
		.frappe-control[data-fieldname="is_stock"] input[type="checkbox"] { accent-color: #2563EB; }
		.frappe-control[data-fieldname="is_sell"] input[type="checkbox"] { accent-color: #7C3AED; }
		.frappe-control[data-fieldname="is_stock"] .checkbox:has(input:checked) .label-area { color: #1D4ED8; }
		.frappe-control[data-fieldname="is_sell"] .checkbox:has(input:checked) .label-area { color: #6D28D9; }
	</style>`).appendTo("head");
}

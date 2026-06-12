/*
	API helper module for dashboard, alerts, and consumer analysis pages.
	It attempts backend calls first and falls back to dummy data when the API is unavailable.
*/
(function () {
	const BASE_URL = "http://localhost:8000";

	const fallback = {
		summary: {
			total_consumers: 12540,
			normal_consumers: 11510,
			suspicious_consumers: 730,
			high_risk_consumers: 300,
			estimated_revenue_loss: 3875000
		},
		charts: {
			risk_distribution: [
				{ label: "Low", value: 11510 },
				{ label: "Medium", value: 730 },
				{ label: "High", value: 300 }
			],
			monthly_theft_trend: [
				{ month: "Jan", value: 42 },
				{ month: "Feb", value: 55 },
				{ month: "Mar", value: 49 },
				{ month: "Apr", value: 68 },
				{ month: "May", value: 73 },
				{ month: "Jun", value: 88 }
			],
			area_wise_cases: [
				{ area: "North Zone", value: 110 },
				{ area: "East Zone", value: 84 },
				{ area: "Central Zone", value: 77 },
				{ area: "South Zone", value: 61 },
				{ area: "West Zone", value: 49 }
			]
		},
		alerts: [
			{
				meter_id: "MTR-9982",
				consumer_id: "C-1002",
				area: "North Zone",
				risk_score: 82,
				status: "High Risk",
				estimated_loss: 22150,
				recommended_action: "Immediate on-site inspection"
			},
			{
				meter_id: "MTR-1021",
				consumer_id: "C-2107",
				area: "East Zone",
				risk_score: 64,
				status: "Medium Risk",
				estimated_loss: 13790,
				recommended_action: "Remote meter diagnostics"
			},
			{
				meter_id: "MTR-1455",
				consumer_id: "C-3288",
				area: "Central Zone",
				risk_score: 31,
				status: "Low Risk",
				estimated_loss: 4900,
				recommended_action: "Monitor next billing cycle"
			}
		],
		consumer: {
			consumer_id: "C-1002",
			meter_id: "MTR-9982",
			name: "Arun Kumar",
			area: "North Zone",
			tariff: "Domestic LT",
			risk_score: 82,
			risk_level: "High",
			consumption_history: [320, 315, 301, 182, 170, 168],
			theft_reasons: [
				"Abrupt night-time load drop",
				"Repeated meter tamper event",
				"Billing to consumption mismatch"
			],
			recommendation: "Schedule field inspection within 24 hours and verify meter seal integrity."
		}
	};

	async function request(path, options) {
		const response = await fetch(BASE_URL + path, options || {});
		if (!response.ok) {
			throw new Error("Request failed: " + response.status + " " + response.statusText);
		}
		return response.json();
	}

	function getRiskClass(riskText) {
		const text = String(riskText || "").toLowerCase();
		if (text.indexOf("high") > -1 || text.indexOf("red") > -1) {
			return "high";
		}
		if (text.indexOf("medium") > -1 || text.indexOf("yellow") > -1) {
			return "medium";
		}
		return "low";
	}

	function asCurrency(value) {
		const amount = Number(value || 0);
		return "Rs " + amount.toLocaleString("en-IN");
	}

	const API = {
		baseUrl: BASE_URL,
		fallback: fallback,
		getRiskClass: getRiskClass,
		asCurrency: asCurrency,
		async getDashboardSummary() {
			return request("/dashboard/summary");
		},
		async getDashboardCharts() {
			return request("/dashboard/charts");
		},
		async getAlerts() {
			return request("/alerts");
		},
		async getConsumer(consumerId) {
			return request("/consumer/" + encodeURIComponent(consumerId));
		},
		async predict(payload) {
			return request("/predict", {
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify(payload)
			});
		}
	};

	window.PowerAPI = API;
})();

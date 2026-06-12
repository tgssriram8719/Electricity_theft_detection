/*
	Alerts script:
	- Fetches suspicious consumer alerts
	- Renders a risk-aware table with badges and score bars
	- Falls back to local dummy data when backend is unavailable
*/
(function () {
	const tbody = document.getElementById("alerts-tbody");
	const sourceChip = document.getElementById("alerts-source");

	function buildRow(item) {
		const score = Number(item.risk_score || 0);
		const clamped = Math.max(0, Math.min(100, score));
		const riskClass = window.PowerAPI.getRiskClass(item.status);

		return ""
			+ "<tr>"
			+ "<td>" + (item.meter_id || "-") + "</td>"
			+ "<td>" + (item.consumer_id || "-") + "</td>"
			+ "<td>" + (item.area || "-") + "</td>"
			+ "<td>"
			+ "  <div class=\"risk-track\">"
			+ "    <div class=\"risk-fill " + riskClass + "\" style=\"width: " + clamped + "%;\"></div>"
			+ "  </div>"
			+ "  <small>" + clamped + "/100</small>"
			+ "</td>"
			+ "<td><span class=\"badge " + riskClass + "\">" + (item.status || "Low Risk") + "</span></td>"
			+ "<td>" + window.PowerAPI.asCurrency(item.estimated_loss || 0) + "</td>"
			+ "<td>" + (item.recommended_action || "Monitor") + "</td>"
			+ "</tr>";
	}

	function renderRows(rows) {
		if (!rows || rows.length === 0) {
			tbody.innerHTML = "<tr><td colspan='7' class='muted-text'>No alerts available.</td></tr>";
			return;
		}
		tbody.innerHTML = rows.map(buildRow).join("");
	}

	async function init() {
		try {
			const data = await window.PowerAPI.getAlerts();
			renderRows(Array.isArray(data) ? data : []);
			sourceChip.textContent = "Live API";
		} catch (error) {
			renderRows(window.PowerAPI.fallback.alerts || []);
			sourceChip.textContent = "Fallback Data";
		}
	}

	init();
})();

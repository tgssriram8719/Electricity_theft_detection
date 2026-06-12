/*
	Dashboard script:
	1) loads KPI summary from backend,
	2) loads chart data,
	3) draws basic charts using Canvas,
	4) falls back to dummy data if backend is offline.
*/
(function () {
	const kpiEls = {
		total: document.getElementById("kpi-total"),
		normal: document.getElementById("kpi-normal"),
		suspicious: document.getElementById("kpi-suspicious"),
		highRisk: document.getElementById("kpi-high-risk"),
		loss: document.getElementById("kpi-loss")
	};

	const lastUpdatedEl = document.getElementById("last-updated");

	function setKpi(summary) {
		kpiEls.total.textContent = Number(summary.total_consumers || 0).toLocaleString("en-IN");
		kpiEls.normal.textContent = Number(summary.normal_consumers || 0).toLocaleString("en-IN");
		kpiEls.suspicious.textContent = Number(summary.suspicious_consumers || 0).toLocaleString("en-IN");
		kpiEls.highRisk.textContent = Number(summary.high_risk_consumers || 0).toLocaleString("en-IN");
		kpiEls.loss.textContent = window.PowerAPI.asCurrency(summary.estimated_revenue_loss || 0);
	}

	function clearCanvas(canvas) {
		const ctx = canvas.getContext("2d");
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		return ctx;
	}

	function fitCanvas(canvas) {
		const ratio = window.devicePixelRatio || 1;
		const rect = canvas.getBoundingClientRect();
		canvas.width = Math.max(320, rect.width) * ratio;
		canvas.height = Math.max(220, rect.height) * ratio;
		const ctx = canvas.getContext("2d");
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		return ctx;
	}

	function drawRiskDistribution(data) {
		const canvas = document.getElementById("risk-distribution-chart");
		fitCanvas(canvas);
		const ctx = clearCanvas(canvas);
		const values = data.map(function (d) { return Number(d.value || 0); });
		const total = values.reduce(function (a, b) { return a + b; }, 0) || 1;
		const colors = ["#21d08c", "#f7c948", "#ff5f6d"];
		const labels = data.map(function (d) { return d.label; });

		let start = -Math.PI / 2;
		const cx = canvas.clientWidth / 2;
		const cy = canvas.clientHeight / 2;
		const radius = Math.min(canvas.clientWidth, canvas.clientHeight) * 0.3;

		values.forEach(function (value, idx) {
			const angle = (value / total) * Math.PI * 2;
			ctx.beginPath();
			ctx.moveTo(cx, cy);
			ctx.arc(cx, cy, radius, start, start + angle);
			ctx.closePath();
			ctx.fillStyle = colors[idx % colors.length];
			ctx.fill();
			start += angle;
		});

		labels.forEach(function (label, idx) {
			const y = 18 + idx * 20;
			ctx.fillStyle = colors[idx % colors.length];
			ctx.fillRect(12, y - 8, 12, 12);
			ctx.fillStyle = "#d9ebfb";
			ctx.font = "12px Segoe UI";
			ctx.fillText(label + " (" + values[idx] + ")", 32, y + 2);
		});
	}

	function drawLineChart(canvasId, items, xKey, yKey, color) {
		const canvas = document.getElementById(canvasId);
		fitCanvas(canvas);
		const ctx = clearCanvas(canvas);

		const width = canvas.clientWidth;
		const height = canvas.clientHeight;
		const padding = 30;

		const values = items.map(function (d) { return Number(d[yKey] || 0); });
		const maxValue = Math.max.apply(null, values.concat([1]));

		ctx.strokeStyle = "rgba(166, 197, 224, 0.22)";
		for (let i = 0; i < 4; i += 1) {
			const y = padding + ((height - padding * 2) / 3) * i;
			ctx.beginPath();
			ctx.moveTo(padding, y);
			ctx.lineTo(width - padding, y);
			ctx.stroke();
		}

		ctx.strokeStyle = color;
		ctx.lineWidth = 2;
		ctx.beginPath();
		items.forEach(function (point, index) {
			const x = padding + (index * (width - padding * 2)) / Math.max(1, items.length - 1);
			const y = height - padding - (Number(point[yKey] || 0) / maxValue) * (height - padding * 2);
			if (index === 0) {
				ctx.moveTo(x, y);
			} else {
				ctx.lineTo(x, y);
			}
		});
		ctx.stroke();

		ctx.fillStyle = "#d4e8fa";
		ctx.font = "12px Segoe UI";
		items.forEach(function (point, index) {
			const x = padding + (index * (width - padding * 2)) / Math.max(1, items.length - 1);
			ctx.fillText(String(point[xKey]), x - 10, height - 10);
		});
	}

	function drawBarChart(canvasId, items, labelKey, valueKey, color) {
		const canvas = document.getElementById(canvasId);
		fitCanvas(canvas);
		const ctx = clearCanvas(canvas);

		const width = canvas.clientWidth;
		const height = canvas.clientHeight;
		const padding = 35;
		const gap = 14;
		const maxValue = Math.max.apply(
			null,
			items.map(function (d) { return Number(d[valueKey] || 0); }).concat([1])
		);
		const barWidth = (width - padding * 2 - gap * (items.length - 1)) / Math.max(1, items.length);

		items.forEach(function (item, index) {
			const value = Number(item[valueKey] || 0);
			const barHeight = (value / maxValue) * (height - padding * 2);
			const x = padding + index * (barWidth + gap);
			const y = height - padding - barHeight;

			ctx.fillStyle = color;
			ctx.fillRect(x, y, barWidth, barHeight);

			ctx.fillStyle = "#d4e8fa";
			ctx.font = "11px Segoe UI";
			ctx.fillText(String(item[labelKey]), x, height - 12);
			ctx.fillText(String(value), x, y - 6);
		});
	}

	function setLastUpdated(sourceLabel) {
		const now = new Date();
		lastUpdatedEl.textContent =
			sourceLabel + " | " + now.toLocaleDateString() + " " + now.toLocaleTimeString();
	}

	async function init() {
		let source = "Live API";
		let summary;
		let charts;

		try {
			summary = await window.PowerAPI.getDashboardSummary();
			charts = await window.PowerAPI.getDashboardCharts();
		} catch (error) {
			source = "Fallback Data";
			summary = window.PowerAPI.fallback.summary;
			charts = window.PowerAPI.fallback.charts;
		}

		setKpi(summary);
		drawRiskDistribution(charts.risk_distribution || []);
		drawLineChart("monthly-theft-chart", charts.monthly_theft_trend || [], "month", "value", "#23b7ff");
		drawBarChart("area-theft-chart", charts.area_wise_cases || [], "area", "value", "#12d0ff");
		setLastUpdated(source);
	}

	window.addEventListener("resize", init);
	init();
})();

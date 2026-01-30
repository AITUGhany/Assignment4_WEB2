let chart = null;
const API_BASE = 'http://localhost:5000/api/measurements';

document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        body.classList.replace('dark-theme', 'light-theme');
        updateThemeButton('light');
    }
    
    themeToggle.addEventListener('click', function() {
        if (body.classList.contains('dark-theme')) {
            body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('theme', 'light');
            updateThemeButton('light');
            updateChartTheme('light');
        } else {
            body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('theme', 'dark');
            updateThemeButton('dark');
            updateChartTheme('dark');
        }
    });
});

function updateThemeButton(theme) {
    const themeToggle = document.getElementById('themeToggle');
    const icon = themeToggle.querySelector('i');
    const text = themeToggle.querySelector('span');
    
    if (theme === 'light') {
        icon.className = 'fas fa-sun';
        text.textContent = 'Light Mode';
    } else {
        icon.className = 'fas fa-moon';
        text.textContent = 'Dark Mode';
    }
}

function updateChartTheme(theme) {
    if (!chart) return;
    
    if (theme === 'light') {
        chart.options.scales.x.grid.color = 'rgba(226, 232, 240, 0.8)';
        chart.options.scales.y.grid.color = 'rgba(226, 232, 240, 0.8)';
        chart.options.scales.x.ticks.color = '#4a5568';
        chart.options.scales.y.ticks.color = '#4a5568';
        chart.options.plugins.legend.labels.color = '#4a5568';
    } else {
        chart.options.scales.x.grid.color = 'rgba(51, 51, 51, 0.8)';
        chart.options.scales.y.grid.color = 'rgba(51, 51, 51, 0.8)';
        chart.options.scales.x.ticks.color = '#ffffff';
        chart.options.scales.y.ticks.color = '#ffffff';
        chart.options.plugins.legend.labels.color = '#ffffff';
    }
    
    chart.update();
}

async function loadData() {
    const field = document.getElementById('fieldSelect').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    try {
        const params = new URLSearchParams({
            field: field,
            start_date: startDate,
            end_date: endDate
        });
        
        const response = await fetch(`${API_BASE}?${params}`);
        const data = await response.json();
        
        updateChart(data);
        displayDataPreview(data);
    } catch (error) {
        console.error('Error loading data:', error);
        alert('Failed to load data');
    }
}

async function loadMetrics() {
    const field = document.getElementById('fieldSelect').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    try {
        const params = new URLSearchParams({
            field: field,
            start_date: startDate,
            end_date: endDate
        });
        
        const response = await fetch(`${API_BASE}/metrics?${params}`);
        const metrics = await response.json();
        
        displayMetrics(metrics);
    } catch (error) {
        console.error('Error loading metrics:', error);
        alert('Failed to load metrics');
    }
}

async function importSampleData() {
    try {
        const response = await fetch(`${API_BASE}/import-sample`, {
            method: 'POST'
        });
        const result = await response.json();
        
        alert(result.message);
        console.log('Sample data:', result.sample);
    } catch (error) {
        console.error('Error importing sample data:', error);
        alert('Failed to import sample data');
    }
}

function updateChart(data) {
    const ctx = document.getElementById('chartCanvas').getContext('2d');
    const isDarkTheme = document.body.classList.contains('dark-theme');
    
    if (chart) {
        chart.destroy();
    }
    
    const labels = data.map(item => {
        const date = new Date(item.timestamp);
        return date.toLocaleDateString();
    });
    
    const values = data.map(item => item.value);
    
    const fieldName = document.getElementById('fieldSelect').selectedOptions[0].text;
    
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: fieldName,
                data: values,
                borderColor: isDarkTheme ? 'rgb(220, 20, 60)' : 'rgb(59, 130, 246)',
                backgroundColor: isDarkTheme ? 'rgba(220, 20, 60, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: isDarkTheme ? 'rgb(220, 20, 60)' : 'rgb(59, 130, 246)',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: isDarkTheme ? '#ffffff' : '#1a202c',
                        font: {
                            size: 14,
                            weight: '600'
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: isDarkTheme ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                    titleColor: isDarkTheme ? '#ffffff' : '#1a202c',
                    bodyColor: isDarkTheme ? '#ffffff' : '#1a202c',
                    borderColor: isDarkTheme ? '#dc143c' : '#3b82f6',
                    borderWidth: 1
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Date',
                        color: isDarkTheme ? '#ffffff' : '#1a202c',
                        font: {
                            size: 14,
                            weight: '600'
                        }
                    },
                    grid: {
                        color: isDarkTheme ? 'rgba(51, 51, 51, 0.8)' : 'rgba(226, 232, 240, 0.8)'
                    },
                    ticks: {
                        color: isDarkTheme ? '#ffffff' : '#4a5568'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Value',
                        color: isDarkTheme ? '#ffffff' : '#1a202c',
                        font: {
                            size: 14,
                            weight: '600'
                        }
                    },
                    grid: {
                        color: isDarkTheme ? 'rgba(51, 51, 51, 0.8)' : 'rgba(226, 232, 240, 0.8)'
                    },
                    ticks: {
                        color: isDarkTheme ? '#ffffff' : '#4a5568'
                    },
                    beginAtZero: false
                }
            }
        }
    });
}

function displayMetrics(metrics) {
    const container = document.getElementById('metricsDisplay');
    const isDarkTheme = document.body.classList.contains('dark-theme');
    
    const metricIcons = {
        'Average': 'fas fa-calculator',
        'Minimum': 'fas fa-arrow-down',
        'Maximum': 'fas fa-arrow-up',
        'Standard Deviation': 'fas fa-chart-bar',
        'Data Points': 'fas fa-database'
    };
    
    const metricItems = [
        { label: 'Average', value: metrics.avg, color: isDarkTheme ? '#dc143c' : '#3b82f6' },
        { label: 'Minimum', value: metrics.min, color: isDarkTheme ? '#00cc88' : '#10b981' },
        { label: 'Maximum', value: metrics.max, color: isDarkTheme ? '#ff4444' : '#ef4444' },
        { label: 'Standard Deviation', value: metrics.stdDev, color: isDarkTheme ? '#ffaa00' : '#f59e0b' },
        { label: 'Data Points', value: metrics.count, color: isDarkTheme ? '#44aaff' : '#3b82f6' }
    ];
    
    container.innerHTML = metricItems.map(item => `
        <div class="metric-item">
            <span class="metric-label">
                <i class="${metricIcons[item.label]}" style="color: ${item.color}"></i>
                ${item.label}:
            </span>
            <span class="metric-value" style="color: ${item.color}">${item.value}</span>
        </div>
    `).join('');
}

function displayDataPreview(data) {
    const container = document.getElementById('dataPreview');
    const isDarkTheme = document.body.classList.contains('dark-theme');
    
    if (data.length === 0) {
        container.innerHTML = `
            <p style="text-align: center; color: ${isDarkTheme ? '#888' : '#718096'}">
                <i class="fas fa-exclamation-circle"></i> No data available for selected criteria
            </p>
        `;
        return;
    }
    
    const previewData = data.slice(0, 10);
    
    let html = `
        <div class="data-row header">
            <div class="data-cell">Timestamp</div>
            <div class="data-cell">Value</div>
            <div class="data-cell">Formatted Date</div>
        </div>
    `;
    
    previewData.forEach(item => {
        const date = new Date(item.timestamp);
        html += `
            <div class="data-row">
                <div class="data-cell">${item.timestamp.split('T')[0]}</div>
                <div class="data-cell">
                    <span style="color: ${isDarkTheme ? '#dc143c' : '#3b82f6'}; font-weight: 600;">
                        ${item.value}
                    </span>
                </div>
                <div class="data-cell">${date.toLocaleDateString()} ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
            </div>
        `;
    });
    
    if (data.length > 10) {
        html += `
            <p style="padding: 10px; text-align: center; color: ${isDarkTheme ? '#888' : '#718096'}">
                <i class="fas fa-info-circle"></i> Showing 10 of ${data.length} records
            </p>
        `;
    }
    
    container.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        importSampleData();
    }, 1000);
});
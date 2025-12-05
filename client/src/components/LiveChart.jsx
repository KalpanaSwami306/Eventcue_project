import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function LiveChart({ labels = [], data = [] }) {
  const dataset = {
    labels,
    datasets: [{
      label: 'Votes',
      data: labels.map((_, i) => (data && data[i]) ? data[i] : 0),
      backgroundColor: 'rgba(54, 162, 235, 0.7)'
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, precision: 0 }
    }
  };

  return (
    <div style={{height: 300}}>
      <Bar data={dataset} options={options} />
    </div>
  );
}
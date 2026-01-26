import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export default function TempChart({ forecast }) {
  const labels = forecast.map((d) =>
    new Date(d.day).toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" })
  );

  const data = {
    labels,
    datasets: [
      {
        label: "最高気温 (℃)",
        data: forecast.map((d) => d.max),
        borderWidth: 2,
        tension: 0.3,
      },
      {
        label: "最低気温 (℃)",
        data: forecast.map((d) => d.min),
        borderWidth: 2,
        tension: 0.3,
      },
    ],
  };

  return <Line data={data} />;
}

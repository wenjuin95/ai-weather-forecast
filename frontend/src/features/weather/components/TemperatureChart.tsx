import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { WeatherData } from "../../../types/weather";

interface TemperatureChartProps {
  weather: WeatherData;
}

function TemperatureChart({ weather }: TemperatureChartProps) {
  const chartData = weather.hourly.map((hour) => ({
    time: new Date(hour.time).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: weather.timezone,
    }),
    temperature: Math.round(hour.temperatureC * 10) / 10,
  }));

  return (
    <section className="mt-6 rounded-xl border border-slate bg-marine p-5 sm:p-6">
      <div>
        <h3 className="text-lg font-semibold text-white">
          Temperature Trend
        </h3>

        <p className="mt-1 text-sm text-gray-muted">
          Temperature changes over the next 24 hours
        </p>
      </div>

      <div className="mt-5 h-[260px] w-full sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
          >
            <CartesianGrid
              stroke="#263445"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              tick={{ fill: "#AAB4C3", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#263445" }}
              interval="preserveStartEnd"
            />

            <YAxis
              tick={{ fill: "#AAB4C3", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              domain={["dataMin - 2", "dataMax + 2"]}
              tickFormatter={(value: number) => `${value}°`}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "1px solid #263445",
                borderRadius: "8px",
                color: "#FFFFFF",
              }}
              labelStyle={{ color: "#AAB4C3" }}
              formatter={(value) => [
                `${value}°C`,
                "Temperature",
              ]}
            />

            <Line
              type="monotone"
              dataKey="temperature"
              name="Temperature"
              stroke="#60A5FA"
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 5,
                fill: "#60A5FA",
                stroke: "#FFFFFF",
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default TemperatureChart;

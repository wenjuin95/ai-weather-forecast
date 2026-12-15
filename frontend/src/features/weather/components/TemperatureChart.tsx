import {
  Area,
  AreaChart,
  CartesianGrid,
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
    <section className="rounded-2xl border border-border-subtle bg-surface/80 p-5 shadow-xl shadow-black/30 backdrop-blur-md sm:p-6">
      <div>
        <h3 className="text-lg font-semibold text-text-primary">
          Temperature Trend
        </h3>

        <p className="mt-0.5 text-sm text-gray-muted">
          24-hour thermal curve (°C)
        </p>
      </div>

      <div className="mt-5 h-[260px] w-full sm:h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -18, bottom: 5 }}
          >
            <defs>
              <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="rgba(148, 163, 184, 0.1)"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              tick={{
                fill: "#64748B",
                fontSize: 11,
                fontFamily: "JetBrains Mono, monospace",
              }}
              tickLine={false}
              axisLine={{ stroke: "rgba(148, 163, 184, 0.12)" }}
              interval="preserveStartEnd"
            />

            <YAxis
              tick={{
                fill: "#64748B",
                fontSize: 11,
                fontFamily: "JetBrains Mono, monospace",
              }}
              tickLine={false}
              axisLine={false}
              domain={["dataMin - 2", "dataMax + 2"]}
              tickFormatter={(value: number) => `${value}°`}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#0D131F",
                border: "1px solid rgba(148, 163, 184, 0.24)",
                borderRadius: "12px",
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
                color: "#F8FAFC",
                fontFamily: "JetBrains Mono, monospace",
                fontSize: "12px",
              }}
              labelStyle={{ color: "#94A3B8", marginBottom: "4px" }}
              formatter={(value) => [`${value}°C`, "Temp"]}
            />

            <Area
              type="monotone"
              dataKey="temperature"
              name="Temperature"
              stroke="#38BDF8"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#tempGradient)"
              activeDot={{
                r: 5,
                fill: "#38BDF8",
                stroke: "#06090F",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default TemperatureChart;

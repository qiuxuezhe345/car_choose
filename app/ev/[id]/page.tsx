"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, Battery, Gauge, Rocket, Shield, Zap } from "lucide-react";
import Link from "next/link";

function bodyTypeLabel(type: string) {
  if (!type) return "";
  const map: Record<string, string> = {
    sedan: "轿车",
    suv: "SUV",
    mpv: "MPV",
    hatchback: "两厢车",
    coupe: "轿跑",
    truck: "皮卡",
  };
  return map[type.toLowerCase()] || type;
}

function powerTypeLabel(type: string) {
  if (!type) return "";
  const map: Record<string, string> = {
    pure_ev: "纯电动",
    phev: "插电混动",
    hibrid: "混动",
    he: "增程",
  };
  return map[type.toLowerCase()] || type;
}

function EvDetailContent() {
  const params = useParams();
  const id = params.id as string;
  const [model, setModel] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/ev-models/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("未找到该车型");
        return res.json();
      })
      .then((data) => {
        setModel(data);
        setLoading(false);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-400 border-t-transparent" />
      </div>
    );
  }

  if (error || !model) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-4">
        <p className="text-red-400 text-lg">{error || "未找到该车型"}</p>
        <Link href="/" className="text-green-400 hover:underline">
          返回首页
        </Link>
      </div>
    );
  }

  const info: Record<string, unknown> = model;

  return (
    <div className="min-h-screen bg-black text-white relative">
      <div className="absolute inset-0 bg-gradient-to-br from-green-900/10 via-black to-blue-900/10" />

      <div className="relative z-10 container mx-auto px-4 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-green-400 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          返回列表
        </Link>

        <div className="grid lg:grid-cols-2 gap-10">
          <div>
            {info.image ? (
              <img
                src={info.image as string}
                alt={`${info.brand} ${info.model}`}
                className="w-full rounded-2xl border border-white/10 aspect-video object-cover"
              />
            ) : (
              <div className="w-full rounded-2xl border border-white/10 bg-zinc-900 aspect-video flex items-center justify-center text-gray-600 text-6xl font-bold">
                {(info.brand as string)?.[0]}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-green-400 text-sm font-medium mb-1">{String(info.brand)}</p>
              <h1 className="text-4xl font-bold mb-2">
                {String(info.model)}
                {info.variant ? ` ${info.variant}` : ""}
              </h1>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="rounded-full bg-green-600/20 text-green-400 px-3 py-1 text-sm border border-green-500/30">
                  {bodyTypeLabel(info.bodyType as string)}
                </span>
                <span className="rounded-full bg-blue-600/20 text-blue-400 px-3 py-1 text-sm border border-blue-500/30">
                  {powerTypeLabel(info.powerType as string)}
                </span>
                {info.releaseDate != null && (
                  <span className="rounded-full bg-yellow-600/20 text-yellow-400 px-3 py-1 text-sm border border-yellow-500/30">
                    {`${new Date(info.releaseDate as string).getFullYear()}`}
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-zinc-950 border border-white/10 p-5">
              <p className="text-gray-400 text-sm mb-1">官方指导价</p>
              <p className="text-3xl font-bold">
                {info.priceMin && info.priceMax
                  ? `${Number(info.priceMin).toFixed(1)} - ${Number(info.priceMax).toFixed(1)} 万`
                  : "价格待定"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {info.rangeKm != null && (
                <div className="rounded-xl bg-zinc-950 border border-white/10 p-4 flex items-center gap-3">
                  <Gauge className="w-6 h-6 text-green-400 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">续航里程</p>
                    <p className="text-lg font-semibold">{`${info.rangeKm} km`}</p>
                  </div>
                </div>
              )}
              {info.batteryCapacityKwh != null && (
                <div className="rounded-xl bg-zinc-950 border border-white/10 p-4 flex items-center gap-3">
                  <Battery className="w-6 h-6 text-green-400 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">电池容量</p>
                    <p className="text-lg font-semibold">{`${info.batteryCapacityKwh} kWh`}</p>
                  </div>
                </div>
              )}
              {info.autonomousLevel != null && (
                <div className="rounded-xl bg-zinc-950 border border-white/10 p-4 flex items-center gap-3">
                  <Shield className="w-6 h-6 text-green-400 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">智驾级别</p>
                    <p className="text-lg font-semibold">{String(info.autonomousLevel)}</p>
                  </div>
                </div>
              )}
              {info.marketPosition != null && (
                <div className="rounded-xl bg-zinc-950 border border-white/10 p-4 flex items-center gap-3">
                  <Rocket className="w-6 h-6 text-green-400 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">市场定位</p>
                    <p className="text-lg font-semibold">{String(info.marketPosition)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-white/10 bg-zinc-950 p-6 md:p-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Zap className="w-5 h-5 text-green-400" />
            详细参数
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
            {(
              [
                ["品牌", info.brand],
                ["车型", info.model],
                ["版本", info.variant],
                ["车身类型", bodyTypeLabel(info.bodyType as string)],
                ["动力类型", powerTypeLabel(info.powerType as string)],
                ["上市时间", info.releaseDate ? new Date(info.releaseDate as string).toLocaleDateString("zh-CN") : null],
                ["价格区间", info.priceMin && info.priceMax ? `${Number(info.priceMin).toFixed(1)} - ${Number(info.priceMax).toFixed(1)} 万` : null],
                ["续航里程", info.rangeKm ? `${info.rangeKm} km` : null],
                ["电池容量", info.batteryCapacityKwh ? `${info.batteryCapacityKwh} kWh` : null],
                ["智驾级别", info.autonomousLevel],
                ["市场定位", info.marketPosition],
                ["数据来源", info.source],
                ["驾驶辅助", info.driverAssistFeatures ? JSON.stringify(info.driverAssistFeatures) : null],
              ] as [string, unknown][]
            )
              .filter(([, v]) => v != null && String(v).trim() !== "")
              .map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1 border-b border-white/5 pb-3">
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className="text-white font-medium">{String(value)}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EvDetailPage() {
  return <EvDetailContent />;
}

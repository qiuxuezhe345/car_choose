"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface EvModel {
  id: string;
  brand: string;
  model: string;
  variant: string | null;
  bodyType: string;
  releaseDate: string | null;
  priceMin: string | null;
  priceMax: string | null;
  marketPosition: string | null;
  powerType: string;
  rangeKm: number | null;
  batteryCapacityKwh: string | null;
  autonomousLevel: string | null;
  driverAssistFeatures: unknown | null;
  source: string | null;
  image: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

interface PageResponse {
  data: EvModel[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const PAGE_SIZE = 30;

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

function formatPrice(price: string | null): string {
  if (!price) return "";
  const wan = Number(price) / 10000;
  return wan.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function EvList() {
  const [pageRes, setPageRes] = useState<PageResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPage = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/ev-models?page=${page}&pageSize=${PAGE_SIZE}`);
      if (!res.ok) throw new Error("请求失败");
      const json: PageResponse = await res.json();
      setPageRes(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "未知错误");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  if (loading && !pageRes) {
    return (
      <div className="flex items-center justify-center py-40">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-400 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-red-400 text-lg">{error}</p>
      </div>
    );
  }

  if (!pageRes || pageRes.data.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-gray-400 text-lg">暂无数据</p>
      </div>
    );
  }

  const { data: models, page, totalPages } = pageRes;

  return (
    <section className="bg-black text-white" id="list">
      <div className="container mx-auto px-4 pt-16 pb-8">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-3">
          热门车型
        </h2>
        <p className="text-gray-400 text-center text-lg mb-12 max-w-2xl mx-auto">
          浏览全网热门新能源车型，找到属于你的理想座驾
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {models.map((item) => (
            <a
              key={item.id}
              href={`/ev/${item.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group block bg-zinc-950 rounded-xl border border-white/10 overflow-hidden transition-all duration-300 hover:border-green-500/40 hover:shadow-lg hover:shadow-green-500/10 hover:-translate-y-1"
            >
              <div className="relative aspect-video bg-zinc-900 overflow-hidden">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={`${item.brand} ${item.model}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "";
                      (e.target as HTMLImageElement).alt = `${item.brand} ${item.model}`;
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-600">
                    <span className="text-3xl font-bold">{item.brand[0]}</span>
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  <span className="inline-block rounded-full bg-green-600/80 px-2 py-0.5 text-xs text-white">
                    {bodyTypeLabel(item.bodyType)}
                  </span>
                </div>
              </div>

              <div className="p-3 space-y-1.5">
                <p className="text-xs text-gray-500">{item.brand}</p>
                <h3 className="font-semibold text-white truncate">
                  {item.model}
                  {item.variant ? ` ${item.variant}` : ""}
                </h3>
                <p className="text-sm text-gray-400">
                  {item.priceMin && item.priceMax
                    ? `${formatPrice(item.priceMin)}-${formatPrice(item.priceMax)}万`
                    : "价格待定"}
                </p>
                <p className="text-xs text-gray-500">{powerTypeLabel(item.powerType)}</p>
              </div>
            </a>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-12 pb-16">
            <button
              disabled={page <= 1}
              onClick={() => {
                document.getElementById("list")?.scrollIntoView({ behavior: "smooth" });
                fetchPage(page - 1);
              }}
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-900 px-4 py-2 text-sm text-white transition hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              上一页
            </button>

            <div className="flex items-center gap-1">
              {(() => {
                const pages: number[] = [];
                const range = 2;
                const start = Math.max(1, page - range);
                const end = Math.min(totalPages, page + range);
                if (start > 1) {
                  pages.push(1);
                  if (start > 2) pages.push(-1);
                }
                for (let i = start; i <= end; i++) pages.push(i);
                if (end < totalPages) {
                  if (end < totalPages - 1) pages.push(-2);
                  pages.push(totalPages);
                }
                return pages.map((p, idx) =>
                  p < 0 ? (
                    <span key={`ell-${idx}`} className="px-2 text-gray-500">
                      ···
                    </span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => {
                        document.getElementById("list")?.scrollIntoView({ behavior: "smooth" });
                        fetchPage(p);
                      }}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm transition ${
                        p === page
                          ? "bg-green-600 text-white"
                          : "text-gray-300 hover:bg-zinc-800"
                      }`}
                    >
                      {p}
                    </button>
                  )
                );
              })()}
            </div>

            <button
              disabled={page >= totalPages}
              onClick={() => {
                document.getElementById("list")?.scrollIntoView({ behavior: "smooth" });
                fetchPage(page + 1);
              }}
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-900 px-4 py-2 text-sm text-white transition hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              下一页
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

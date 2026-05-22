"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Filter, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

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
  brands: string[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface PriceRange {
  value: string;
  label: string;
  min?: number;
  max?: number;
}

const PAGE_SIZE = 20;
const ALL_BRANDS_VALUE = "__all_brands__";
const ALL_PRICES_VALUE = "__all_prices__";
const PRICE_RANGES: PriceRange[] = [
  { value: "under-10", label: "10 万以下", max: 10 },
  { value: "10-20", label: "10-20 万", min: 10, max: 20 },
  { value: "20-30", label: "20-30 万", min: 20, max: 30 },
  { value: "30-50", label: "30-50 万", min: 30, max: 50 },
  { value: "over-50", label: "50 万以上", min: 50 },
];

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
    hybrid: "混动",
    he: "增程",
  };
  return map[type.toLowerCase()] || type;
}

function formatPrice(price: string | null) {
  if (!price) return "";
  const wan = Number(price) / 10000;
  return wan.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getPriceText(item: EvModel) {
  if (!item.priceMin || !item.priceMax) return "价格待定";
  return `${formatPrice(item.priceMin)}-${formatPrice(item.priceMax)} 万`;
}

export default function EvList() {
  const [pageRes, setPageRes] = useState<PageResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState(ALL_BRANDS_VALUE);
  const [selectedPriceRange, setSelectedPriceRange] = useState(ALL_PRICES_VALUE);

  const fetchPage = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(PAGE_SIZE),
      });
      const priceRange = PRICE_RANGES.find((item) => item.value === selectedPriceRange);

      if (selectedBrand !== ALL_BRANDS_VALUE) {
        params.set("brand", selectedBrand);
      }

      if (priceRange?.min !== undefined) {
        params.set("minPrice", String(priceRange.min));
      }

      if (priceRange?.max !== undefined) {
        params.set("maxPrice", String(priceRange.max));
      }

      const res = await fetch(`/api/ev-models?${params.toString()}`);
      if (!res.ok) throw new Error("车型数据请求失败");

      const json: PageResponse = await res.json();
      setPageRes(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "未知错误");
    } finally {
      setLoading(false);
    }
  }, [selectedBrand, selectedPriceRange]);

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
        <p className="text-lg text-red-400">{error}</p>
      </div>
    );
  }

  if (!pageRes) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-lg text-zinc-300">暂无数据</p>
      </div>
    );
  }

  const { data: models, brands, page, totalPages, total } = pageRes;
  const hasFilters = selectedBrand !== ALL_BRANDS_VALUE || selectedPriceRange !== ALL_PRICES_VALUE;

  return (
    <section className="bg-black text-white" id="list">
      <div className="container mx-auto px-4 pt-16 pb-8">
        <h2 className="mb-3 text-center text-3xl font-bold text-white drop-shadow-[0_0_18px_rgba(34,197,94,0.28)] md:text-4xl">
          热门车型
        </h2>
        <p className="mx-auto mb-10 max-w-2xl text-center text-lg text-zinc-200">
          浏览全网热门新能源车型，找到属于你的理想座驾
        </p>

        <div className="mb-8 rounded-3xl border-2 border-green-400/50 bg-[#10151f] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_18px_50px_rgba(0,0,0,0.55)]">
          <div className="mb-4 flex items-center gap-2 text-green-200">
            <Filter className="h-4 w-4" />
            <span className="text-sm font-black tracking-wider">车型筛选</span>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div className="space-y-2">
              <label className="text-sm font-black tracking-wide text-white drop-shadow-[0_1px_8px_rgba(34,197,94,0.45)]">
                品牌
              </label>
              <select
                value={selectedBrand}
                onChange={(event) => setSelectedBrand(event.target.value)}
                className="h-12 w-full rounded-xl border-2 border-zinc-400 bg-[#05080f] px-4 text-base font-black text-white outline-none transition-colors hover:border-green-300 focus:border-green-300 focus:ring-2 focus:ring-green-400/40"
              >
                <option className="bg-[#05080f] font-bold text-white" value={ALL_BRANDS_VALUE}>
                  全部品牌
                </option>
                {brands.map((brand) => (
                  <option className="bg-[#05080f] font-bold text-white" key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-black tracking-wide text-white drop-shadow-[0_1px_8px_rgba(34,197,94,0.45)]">
                价位
              </label>
              <select
                value={selectedPriceRange}
                onChange={(event) => setSelectedPriceRange(event.target.value)}
                className="h-12 w-full rounded-xl border-2 border-zinc-400 bg-[#05080f] px-4 text-base font-black text-white outline-none transition-colors hover:border-green-300 focus:border-green-300 focus:ring-2 focus:ring-green-400/40"
              >
                <option className="bg-[#05080f] font-bold text-white" value={ALL_PRICES_VALUE}>
                  全部价位
                </option>
                {PRICE_RANGES.map((range) => (
                  <option className="bg-[#05080f] font-bold text-white" key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="button"
              variant="outline"
              className="h-12 rounded-xl border-2 border-zinc-500 bg-[#05080f] px-6 font-black text-white shadow-none hover:border-green-300 hover:bg-green-500/15 disabled:border-zinc-600 disabled:bg-[#05080f] disabled:text-zinc-300 disabled:opacity-100"
              onClick={() => {
                setSelectedBrand(ALL_BRANDS_VALUE);
                setSelectedPriceRange(ALL_PRICES_VALUE);
              }}
              disabled={!hasFilters}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              重置筛选
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-bold">
            <span className="text-green-200">共找到 {total} 款车型</span>
            {selectedBrand !== ALL_BRANDS_VALUE && (
              <span className="rounded-full border border-green-400/40 bg-green-400/10 px-3 py-1 text-green-100">
                品牌：{selectedBrand}
              </span>
            )}
            {selectedPriceRange !== ALL_PRICES_VALUE && (
              <span className="rounded-full border border-blue-400/40 bg-blue-400/10 px-3 py-1 text-blue-100">
                价位：{PRICE_RANGES.find((item) => item.value === selectedPriceRange)?.label}
              </span>
            )}
          </div>
        </div>

        {models.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-zinc-950 py-20 text-center">
            <p className="text-lg text-zinc-300">暂无符合条件的车型</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {models.map((item) => (
              <a
                key={item.id}
                href={`/ev/${item.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-xl border border-white/15 bg-zinc-900/95 transition-all duration-300 hover:-translate-y-1 hover:border-green-500/50 hover:shadow-lg hover:shadow-green-500/10"
              >
                <div className="relative aspect-video overflow-hidden bg-zinc-900">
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
                    <div className="flex h-full items-center justify-center text-zinc-300">
                      <span className="text-3xl font-bold">{item.brand[0]}</span>
                    </div>
                  )}
                  <div className="absolute top-2 left-2">
                    <span className="inline-block rounded-full bg-green-500 px-2 py-0.5 text-xs font-semibold text-black shadow-sm shadow-green-500/30">
                      {bodyTypeLabel(item.bodyType)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-300">{item.brand}</p>
                  <h3 className="truncate font-bold text-zinc-50">
                    {item.model}
                    {item.variant ? ` ${item.variant}` : ""}
                  </h3>
                  <p className="text-sm font-semibold text-zinc-200">{getPriceText(item)}</p>
                  <p className="text-xs font-medium text-blue-200">{powerTypeLabel(item.powerType)}</p>
                </div>
              </a>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-3 pb-16">
            <button
              disabled={page <= 1}
              onClick={() => {
                document.getElementById("list")?.scrollIntoView({ behavior: "smooth" });
                fetchPage(page - 1);
              }}
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-900 px-4 py-2 text-sm text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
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
                    <span key={`ell-${idx}`} className="px-2 text-zinc-500">
                      ...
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
                          : "text-zinc-300 hover:bg-zinc-800"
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
              className="flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-900 px-4 py-2 text-sm text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-30"
            >
              下一页
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

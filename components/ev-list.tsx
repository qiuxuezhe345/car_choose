"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

const PAGE_SIZE = 20;
const ALL_BRANDS_VALUE = "__all_brands__";
const ALL_PRICES_VALUE = "__all_prices__";
const PRICE_RANGES = [
  { label: "10 万以下", min: "", max: "10" },
  { label: "10-20 万", min: "10", max: "20" },
  { label: "20-30 万", min: "20", max: "30" },
  { label: "30-50 万", min: "30", max: "50" },
  { label: "50 万以上", min: "50", max: "" },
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
      const priceRange = PRICE_RANGES.find((item) => item.label === selectedPriceRange);

      if (selectedBrand !== ALL_BRANDS_VALUE) {
        params.set("brand", selectedBrand);
      }

      if (priceRange?.min) {
        params.set("minPrice", priceRange.min);
      }

      if (priceRange?.max) {
        params.set("maxPrice", priceRange.max);
      }

      const res = await fetch(`/api/ev-models?${params.toString()}`);
      if (!res.ok) throw new Error("请求失败");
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
        <p className="text-red-400 text-lg">{error}</p>
      </div>
    );
  }

  if (!pageRes) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-gray-400 text-lg">暂无数据</p>
      </div>
    );
  }

  const { data: models, brands, page, totalPages, total } = pageRes;

  return (
    <section className="bg-black text-white" id="list">
      <div className="container mx-auto px-4 pt-16 pb-8">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-3">
          热门车型
        </h2>
        <p className="text-gray-400 text-center text-lg mb-12 max-w-2xl mx-auto">
          浏览全网热门新能源车型，找到属于你的理想座驾
        </p>

        <div className="mb-8 rounded-2xl border border-white/10 bg-zinc-950/80 p-4 shadow-lg shadow-green-500/5">
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div className="space-y-2">
              <label className="text-sm text-gray-400">品牌</label>
              <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                <SelectTrigger className="border-white/10 bg-black text-white focus:ring-green-500/30">
                  <SelectValue placeholder="选择品牌" />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-zinc-950 text-white">
                  <SelectItem value={ALL_BRANDS_VALUE}>全部品牌</SelectItem>
                  {brands.map((brand) => (
                    <SelectItem key={brand} value={brand}>
                      {brand}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-gray-400">价位</label>
              <Select value={selectedPriceRange} onValueChange={setSelectedPriceRange}>
                <SelectTrigger className="border-white/10 bg-black text-white focus:ring-green-500/30">
                  <SelectValue placeholder="选择价位" />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-zinc-950 text-white">
                  <SelectItem value={ALL_PRICES_VALUE}>全部价位</SelectItem>
                  {PRICE_RANGES.map((range) => (
                    <SelectItem key={range.label} value={range.label}>
                      {range.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="button"
              variant="outline"
              className="border-white/10 bg-transparent text-white hover:bg-white/10"
              onClick={() => {
                setSelectedBrand(ALL_BRANDS_VALUE);
                setSelectedPriceRange(ALL_PRICES_VALUE);
              }}
              disabled={selectedBrand === ALL_BRANDS_VALUE && selectedPriceRange === ALL_PRICES_VALUE}
            >
              重置筛选
            </Button>
          </div>
          <p className="mt-3 text-sm text-gray-500">共找到 {total} 款车型</p>
        </div>

        {models.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-zinc-950 py-20 text-center">
            <p className="text-gray-400 text-lg">暂无符合条件的车型</p>
          </div>
        ) : (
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
        )}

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

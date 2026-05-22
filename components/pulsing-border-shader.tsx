export default function PulsingBorderShader() {
  return (
    <div className="relative h-[511px] w-[535px] max-w-[90vw] overflow-hidden rounded-[48px]">
      <div className="absolute inset-[11%] rounded-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.42),rgba(6,182,212,0.22)_35%,rgba(59,130,246,0.12)_56%,transparent_72%)] blur-2xl" />
      <div className="absolute inset-[18%] rounded-full border border-cyan-300/25 bg-black/40 shadow-[0_0_80px_rgba(16,185,129,0.28)]" />
      <div className="absolute inset-[9%] animate-pulse rounded-full border border-green-300/30 shadow-[0_0_38px_rgba(16,185,129,0.35),inset_0_0_35px_rgba(6,182,212,0.16)]" />
      <div className="absolute left-[18%] top-[22%] h-20 w-20 animate-bounce rounded-full bg-green-400/45 blur-xl" />
      <div className="absolute right-[20%] top-[30%] h-24 w-24 animate-pulse rounded-full bg-blue-400/35 blur-xl" />
      <div className="absolute bottom-[18%] left-[32%] h-28 w-28 animate-pulse rounded-full bg-cyan-300/30 blur-2xl" />
      <div className="absolute inset-[27%] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.2),rgba(16,185,129,0.16)_35%,transparent_70%)]" />
      <div className="absolute inset-x-[20%] bottom-[19%] h-px bg-gradient-to-r from-transparent via-green-300/80 to-transparent" />
    </div>
  )
}

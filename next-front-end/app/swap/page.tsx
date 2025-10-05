import Swap from "@/components/Swap";

export default function SwapPage() {
  return (
    <div className="min-h-screen bg-gray-950 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center space-x-3">
            <div className="h-px w-8 bg-gradient-to-r from-transparent to-indigo-200/50"></div>
            <span className="bg-gradient-to-r from-indigo-500 to-indigo-200 bg-clip-text text-transparent">
              Intercambio Descentralizado
            </span>
            <div className="h-px w-8 bg-gradient-to-l from-transparent to-indigo-200/50"></div>
          </div>
          <h1 className="animate-[gradient_6s_linear_infinite] bg-[linear-gradient(to_right,theme(colors.gray.200),theme(colors.indigo.200),theme(colors.gray.50),theme(colors.indigo.300),theme(colors.gray.200))] bg-[length:200%_auto] bg-clip-text pb-4 text-4xl font-bold text-transparent md:text-5xl">
            Swap ETH → Polygon
          </h1>
          <p className="text-lg text-indigo-200/65">
            Intercambia ETH por MATIC de forma segura y descentralizada
          </p>
        </div>
        <Swap />
      </div>
    </div>
  );
}

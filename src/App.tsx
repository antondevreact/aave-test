import { DepositSection } from "./components/DepositSection";
import { Header } from "./components/Header";
import { TokenProvider } from "./contexts/TokenContex";
import { WithdrawSection } from "./components/WithdrawSection";
import { Toaster } from "./components/ui/sonner";

function App() {
  return (
    <TokenProvider>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="flex gap-6 px-6 py-4">
          <DepositSection />
          <WithdrawSection />
        </main>
      </div>
      <Toaster
        position="top-right"
        expand={false}
        richColors
        closeButton
        toastOptions={{
          duration: 5000,
          style: {
            background: "white",
            color: "black",
          },
        }}
      />
    </TokenProvider>
  );
}

export default App;

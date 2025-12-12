import { useAccount, useConnect, useDisconnect } from "wagmi";
import { Button } from "../ui/button";
import { truncateAddress } from "@/utils/truncateAddress";

export const Header = () => {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const handleConnect = () => {
    const connector = connectors[0];
    
    if (connector) {
      connect({ connector });
    }
  };

  const handleDisconnect = () => {
    disconnect();
  };

  return (
    <header className="border-b border-gray-200 w-full">
      <div className="px-6 py-2">
        <div className="flex items-center justify-between p-2">
          <h1>Aave Lite (Testnet)</h1>

          <div className="flex items-center gap-3">
            {isConnected && address && <span>{truncateAddress(address)}</span>}

            <Button
              className={
                isConnected
                  ? "border border-gray-300 text-gray-700 bg-white"
                  : "bg-[#2f6fed] text-white"
              }
              variant={isConnected ? "outline" : "default"}
              onClick={isConnected ? handleDisconnect : handleConnect}
            >
              {isConnected ? "Disconnect" : "Connect Wallet"}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

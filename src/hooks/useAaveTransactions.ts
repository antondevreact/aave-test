import { useCallback } from "react";
import { useAccount, useWriteContract } from "wagmi";
import { Hex, parseUnits } from "viem";
import { AaveV3Sepolia } from "@bgd-labs/aave-address-book";
import { toast } from "sonner";
import { ERC20_ABI, POOL_ABI, TOKENS, WITHDRAW_ABI } from "./constants";

export const useAaveTransactions = () => {
  const { isConnected, address } = useAccount();
  const { writeContractAsync } = useWriteContract();

  const approveToken = useCallback(
    async (tokenSymbol: string, amount: number) => {
      if (!isConnected) {
        toast.error("Wallet not connected");

        throw new Error("Wallet not connected");
      }

      const token = TOKENS.find((t) => t.symbol === tokenSymbol);
      if (!token) throw new Error("Token not found");

      try {
        const txHash = await writeContractAsync({
          address: token.address,
          abi: ERC20_ABI,
          functionName: "approve",
          args: [
            AaveV3Sepolia.POOL as Hex,
            parseUnits(amount.toString(), token.decimals),
          ],
        });

        toast.success("Successfully approved");

        return txHash;
      } catch (error) {
        toast.error("Approval failed!");
        console.error("Approve error:", error);
        throw error;
      }
    },
    [isConnected, writeContractAsync]
  );

  const depositToken = useCallback(
    async (tokenSymbol: string, amount: number) => {
      if (!isConnected || !address) {
        throw new Error("Wallet not connected");
      }

      const token = TOKENS.find((t) => t.symbol === tokenSymbol);
      if (!token) throw new Error("Token not found");

      try {
        const amountWei = parseUnits(amount.toString(), token.decimals);
        const poolAddress = AaveV3Sepolia.POOL as Hex;

        const depositTxHash = await writeContractAsync({
          address: poolAddress,
          abi: POOL_ABI,
          functionName: "deposit",
          args: [token.address, amountWei, address, 0],
        });

        toast.success("Deposit successful!");

        return depositTxHash;
      } catch (error) {
        toast.error("Deposit failed!");
        console.error("Deposit error:", error);
        throw error;
      }
    },
    [isConnected, address, writeContractAsync]
  );

  const withdrawToken = useCallback(
    async (tokenSymbol: string, amount: number) => {
      if (!isConnected || !address) {
        throw new Error("Wallet not connected");
      }

      const token = TOKENS.find((t) => t.symbol === tokenSymbol);
      if (!token) throw new Error("Token not found");

      try {
        const amountWei = parseUnits(amount.toString(), token.decimals);
        const poolAddress = AaveV3Sepolia.POOL as Hex;

        const withdrawTxHash = await writeContractAsync({
          address: poolAddress,
          abi: WITHDRAW_ABI,
          functionName: "withdraw",
          args: [token.address, amountWei, address],
        });

        toast.success("Withdrawal successful!");
        
        return withdrawTxHash;
      } catch (error) {
        toast.error("Withdrawal failed!");
        console.error("Withdraw error:", error);
        throw error;
      }
    },
    [isConnected, address, writeContractAsync]
  );

  return {
    approveToken,
    depositToken,
    withdrawToken,
  };
};

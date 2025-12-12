import { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAccount } from "wagmi";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useToken } from "@/contexts/TokenContex";
import { FormSchema, tokenFormSchema } from "@/lib/schemas/tokenForm";
import { Loader2 } from "lucide-react";
import { useAaveBalances } from "@/hooks/useAaveBalances";
import { useAaveTransactions } from "@/hooks/useAaveTransactions";
import { TOKENS } from "@/hooks/constants";

interface ITokenFormProps {
  title: string;
  description: string;
  disabled?: boolean;
  selectedTokenFromTable?: string | null;
  onTokenSelect?: (token: string) => void;
  isWithdraw?: boolean;
}

export const TokenForm = ({
  title,
  description,
  disabled = false,
  selectedTokenFromTable,
  onTokenSelect,
  isWithdraw = false,
}: ITokenFormProps) => {
  const { register, handleSubmit, watch, setValue, resetField } =
    useForm<FormSchema>({
      resolver: zodResolver(tokenFormSchema),
      defaultValues: { token: "", amount: "" },
    });

  const [step, setStep] = useState<"approve" | "action">("approve");
  const [isLoading, setIsLoading] = useState(false);

  const { isConnected } = useAccount();
  const { balances, positions, loadBalances } = useAaveBalances();
  const { approveToken, depositToken, withdrawToken } = useAaveTransactions();
  const { selectedToken: selectedTokenFromContext, setSelectedToken } =
    useToken();

  const selectedToken = watch("token");
  const amount = watch("amount");

  const maxBalance = useMemo(() => {
    const source = isWithdraw ? positions : balances;

    return selectedToken ? source[selectedToken] ?? 0 : 0;
  }, [selectedToken, positions, balances, isWithdraw]);

  const insufficient = selectedToken && Number(amount) > maxBalance;
  const isDisabled =
    !selectedToken || !amount || insufficient || isLoading || !isConnected;

  const internalSubmit = async () => {
    const shouldReturn = !selectedToken || !amount || insufficient;
    if (shouldReturn) return;

    setIsLoading(true);

    try {
      const stepHandlers = {
        approve: () =>
          isWithdraw
            ? setStep("action")
            : approveToken(selectedToken, Number(amount)).then(() =>
                setStep("action")
              ),
        action: async () => {
          const actionHandler = isWithdraw ? withdrawToken : depositToken;
          await actionHandler(selectedToken, Number(amount));

          resetField("amount");
          setStep("approve");
          await loadBalances();
        },
      };

      await stepHandlers[step]?.();
    } catch (e) {
      console.error("Transaction error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMax = () => {
    if (!selectedToken) return;

    setValue("amount", maxBalance.toString(), { shouldValidate: true });
  };

  useEffect(() => {
    if (
      selectedTokenFromContext &&
      selectedTokenFromContext !== selectedToken
    ) {
      setValue("token", selectedTokenFromContext);
      resetField("amount");
      setStep("approve");
    }
  }, [selectedTokenFromContext]);

  useEffect(() => {
    if (
      isWithdraw &&
      selectedTokenFromTable &&
      selectedTokenFromTable !== selectedToken
    ) {
      setValue("token", selectedTokenFromTable);
      resetField("amount");
      setStep("approve");

      if (onTokenSelect) {
        onTokenSelect(selectedTokenFromTable);
      }
    }
  }, [selectedTokenFromTable, isWithdraw]);

  const availableTokens = useMemo(() => {
    if (isWithdraw) {
      return TOKENS.filter((token) => positions[token.symbol] > 0);
    }

    return TOKENS;
  }, [isWithdraw, positions]);

  return (
    <div
      className={cn(
        "bg-white rounded-2xl border p-5",
        disabled && "opacity-50 pointer-events-none"
      )}
    >
      <form
        onSubmit={handleSubmit(internalSubmit)}
        className="flex items-start flex-col gap-3 w-full"
      >
        <div className="flex flex-col w-full">
          <h2 className="font-bold text-xl">{title}</h2>
          <span className="text-gray-600">{description}</span>
        </div>
        <div className="flex flex-col w-full">
          <h2 className="font-bold">Token</h2>
          <Select
            value={selectedToken}
            disabled={disabled || (isWithdraw && !availableTokens.length)}
            onValueChange={(value) => {
              setValue("token", value);
              resetField("amount");
              setStep("approve");
              setSelectedToken(value);

              if (onTokenSelect) {
                onTokenSelect(value);
              }
            }}
          >
            <SelectTrigger className="w-full" disabled={disabled}>
              <SelectValue
                placeholder={
                  isWithdraw && !availableTokens.length
                    ? "No tokens available"
                    : "Select token"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {availableTokens.map((t) => (
                <SelectItem key={t.symbol} value={t.symbol}>
                  {t.symbol} {isWithdraw && `(${positions[t.symbol] || 0})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isWithdraw && !availableTokens.length && (
            <span className="text-gray-500 text-sm mt-1">
              Deposit tokens first to withdraw them
            </span>
          )}
        </div>
        <div className="flex flex-col w-full">
          <h2 className="font-bold">Amount</h2>
          <div className="flex items-center gap-2 w-full">
            <Input
              type="number"
              step="any"
              placeholder="0.00"
              disabled={!selectedToken || disabled}
              {...register("amount")}
            />
            <Button
              variant="outline"
              size="sm"
              className="w-[55px] h-9"
              type="button"
              disabled={!selectedToken || disabled}
              onClick={handleMax}
            >
              Max
            </Button>
          </div>
          {insufficient && (
            <span className="text-red-500 text-sm mt-1">
              Insufficient {isWithdraw ? "position" : "balance"}
            </span>
          )}
        </div>
        {isWithdraw && (
          <div className="text-sm text-gray-500">
            Available: {maxBalance} {selectedToken}
          </div>
        )}
        <Button
          className="flex gap-1 items-center w-full"
          type="submit"
          disabled={isDisabled}
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {step === "approve" ? "Approve" : isWithdraw ? "Withdraw" : "Deposit"}
        </Button>
      </form>
    </div>
  );
};

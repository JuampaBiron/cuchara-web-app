"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChevronDown } from "lucide-react";
import { formatMoneyShort } from "@/lib/utils/formatters";
import { BancoCarteraData } from "./types";

interface BankSelectorProps {
  bancosData: BancoCarteraData[];
  selectedBankIds: Set<number>;
  setSelectedBankIds: (ids: Set<number>) => void;
}

const PRESETS = [
  { label: "Top 5", count: 5 },
  { label: "Top 10", count: 10 },
  { label: "Todos", count: Infinity },
  { label: "Ninguno", count: 0 },
] as const;

export function BankSelector({
  bancosData,
  selectedBankIds,
  setSelectedBankIds,
}: BankSelectorProps) {
  const handlePreset = (count: number) => {
    if (count === 0) {
      setSelectedBankIds(new Set());
    } else if (count === Infinity) {
      setSelectedBankIds(new Set(bancosData.map((b) => b.id)));
    } else {
      setSelectedBankIds(new Set(bancosData.slice(Infinity, count).map((b) => b.id)));
    }
  };

  const handleToggle = (bancoId: number) => {
    const newSet = new Set(selectedBankIds);
    if (newSet.has(bancoId)) {
      newSet.delete(bancoId);
    } else {
      newSet.add(bancoId);
    }
    setSelectedBankIds(newSet);
  };

  const getPresetLabel = () => {
    const count = selectedBankIds.size;
    if (count === 0) return "Ninguno";
    if (count === bancosData.length) return "Todos";

    // Check if selection matches a top N preset
    const topNIds = bancosData.slice(0, count).map((b) => b.id);
    const isTopN = topNIds.every((id) => selectedBankIds.has(id)) &&
                   selectedBankIds.size === count;

    if (isTopN && (count === 5 || count === 10)) {
      return `Top ${count}`;
    }

    return `${count} bancos`;
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="min-w-[140px] justify-between">
          <span>{getPresetLabel()}</span>
          <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-0" align="start">
        {/* Presets */}
        <div className="p-3 border-b">
          <p className="text-xs text-muted-foreground mb-2">Selección rápida</p>
          <div className="flex gap-1">
            {PRESETS.map((preset) => (
              <Button
                key={preset.label}
                variant="outline"
                size="sm"
                className="flex-1 text-xs h-7"
                onClick={() => handlePreset(preset.count)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Bank list */}
        <div className="max-h-[300px] overflow-y-auto p-2">
          {bancosData.map((banco, index) => (
            <label
              key={banco.id}
              className="flex items-center gap-3 p-2 rounded-md hover:bg-muted cursor-pointer"
            >
              <Checkbox
                checked={selectedBankIds.has(banco.id)}
                onCheckedChange={() => handleToggle(banco.id)}
              />
              <div className="flex-1 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-4">
                    {index + 1}.
                  </span>
                  <span className="text-sm font-medium">{banco.nombreCorto}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {formatMoneyShort(banco.total)}
                </span>
              </div>
            </label>
          ))}
        </div>

        {/* Footer */}
        <div className="p-2 border-t bg-muted/50">
          <p className="text-xs text-muted-foreground text-center">
            {selectedBankIds.size} de {bancosData.length} seleccionados
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

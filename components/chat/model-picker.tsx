"use client";
import {
  type ModelID,
  MODELS,
  getDisplayName,
  requiresOwnKey,
} from "@/ai/models";
import { Lock } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

interface ModelPickerProps {
  selectedModel: ModelID;
  setSelectedModel: (model: ModelID) => void;
  hasOwnKey: boolean;
}

export const ModelPicker = ({
  selectedModel,
  setSelectedModel,
  hasOwnKey,
}: ModelPickerProps) => {
  return (
    <Select value={selectedModel} onValueChange={setSelectedModel}>
      <SelectTrigger className="">
        <SelectValue placeholder="Select a model" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {MODELS.map((modelId) => {
            const locked = requiresOwnKey(modelId) && !hasOwnKey;
            return (
              <SelectItem key={modelId} value={modelId} disabled={locked}>
                <span className="flex items-center gap-2">
                  {getDisplayName(modelId)}
                  {locked && <Lock size={12} className="text-[#6e6e6e]" />}
                </span>
              </SelectItem>
            );
          })}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};
